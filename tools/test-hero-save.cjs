// Run with node tools/test-hero-save.cjs. No persistent storage is accessed.
const {readFileSync}=require('node:fs');
const assert=require('node:assert/strict');
const test=require('node:test');
const html=readFileSync(require('node:path').join(__dirname,'../play/index.html'),'utf8');
const source=html.slice(html.indexOf('function heroGrowthCore()'),html.indexOf('function effectiveHeroStats('));
const session=new Function('localStorage','navigator','$','document',source+
  ';return {growthFor,heroRoster,saveHeroProgress,heroSaveMessage}');
const ids=['loki','midas','chronos','pandora','anansi'];
const seed={version:1,owned:[...ids,'ice'],active:'loki',profiles:{ice:{custom:'sentinel'},loki:{xp:60}}};
function storage(raw=JSON.stringify(seed),fault='normal'){
  return {
    raw,writes:0,
    getItem(){
      if(fault==='read'&&this.writes===1){fault='normal';throw Error('read failed')}
      return this.raw;
    },
    setItem(key,value){
      assert.equal(key,'nyamnyam.play.heroes.v1');
      this.writes++;
      if(this.writes===1){
        if(fault==='before')throw Error('write failed');
        if(fault==='silent')return;
        if(fault==='foreign'){this.raw='external';return}
      }
      this.raw=value;
      if(fault==='after'&&this.writes===1)throw Error('write response failed');
    }
  };
}
function open(db,locks={request(key,opts,fn){assert.equal(opts.mode,'exclusive');return Promise.resolve().then(fn)}}){
  return session(db,{locks},()=>({value:'loki'}),{querySelectorAll:()=>[]});
}
test('verify writes, recover on queued retry and preserve foreign changes',async()=>{
  for(const id of ids)for(const fault of ['normal','before','after','read','silent','foreign']){
    const db=storage(undefined,fault),hero=open(db),state=hero.growthFor(id).st;
    state.xp+=30;
    const first=hero.saveHeroProgress();
    state.xp+=30;
    const second=hero.saveHeroProgress();
    assert.equal(await first,['normal','after'].includes(fault),fault);
    assert.equal(await second,fault!=='foreign',fault);
    if(fault==='foreign'){assert.equal(db.raw,'external');assert.equal(db.writes,1);continue}
    assert.deepEqual(JSON.parse(db.raw).profiles.ice,seed.profiles.ice);
    assert.deepEqual(open(db).growthFor(id).st,state);
  }
});
test('silent and inconclusive writes never show success or clobber another writer',async()=>{
  for(const fault of ['silent','read','before']){
    const db=storage(undefined,fault),hero=open(db);
    hero.growthFor('loki').st.xp+=30;
    assert.equal(await hero.saveHeroProgress(),false);
    assert.match(hero.heroSaveMessage(),/저장 불가/);
    db.raw='external';
    assert.equal(await hero.saveHeroProgress(),false);
    assert.equal(db.raw,'external');
  }
});
test('invalid v1 or unknown records remain byte-identical',async()=>{
  for(const record of [{...seed,version:2},{...seed,active:'ice'},{...seed,extra:1},
    {...seed,owned:['loki','loki']},{...seed,owned:['future']},{...seed,profiles:{demeter:{}}},
    ...[{xp:'90'},{xp:541},{enabled:1},{future:1},{invest:{power:1}},{equipped:{weapon:'staff'}},
        {equipped:{weapon:'hat'}},[]].map(loki=>({...seed,profiles:{loki}}))]){
    const raw=JSON.stringify(record),db=storage(raw),hero=open(db);
    hero.growthFor('loki').st.xp+=30;
    assert.equal(await hero.saveHeroProgress(),false);
    assert.equal(db.writes,0);assert.equal(db.raw,raw);
  }
});
test('fresh recruits, training and equipment survive reload',async()=>{
  for(const id of ids)for(const xp of [0,60,120,180,240,300,540]){
    const db=storage(null),hero=open(db);
    hero.heroRoster.recruit(id);
    const core=hero.growthFor(id);
    core.st.xp=xp;
    core.autoEquip();
    for(const stat of Object.keys(core.st.invest))while(core.train(stat)){}
    assert.equal(await hero.saveHeroProgress(),true);
    const restored=open(db);
    assert.deepEqual(restored.growthFor(id).st,core.st);
    assert.equal(await restored.saveHeroProgress(),true);
  }
});
test('stale tabs and clients without exclusive locks cannot overwrite progress',async()=>{
  const db=storage(),a=open(db),b=open(db);
  a.growthFor('loki').st.xp+=30;
  assert.equal(await a.saveHeroProgress(),true);
  assert.equal(await b.saveHeroProgress(),false);
  assert.equal(await open(db,null).saveHeroProgress(),false);
  assert.equal(db.writes,1);
});
