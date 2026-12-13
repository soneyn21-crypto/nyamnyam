// Run in an isolated, paused play page (no tutorial or saved progression).
([start,count])=>{
 mode='ai';
 const out={};
 for(let i=Number(start);i<Number(start)+Number(count);i++){
  for(const kind of ['kill','fixed']){
   economy=kind;
   const seed=20261213+i;
   const base=ai=state(seed);
   base.claimed=['first','full','wave4'];
   while(base.status==='live'&&base.wave<4)step(base,.25,true);
   if(base.status!=='live')throw Error('early loss '+seed);
   if(!base.hand)roll(base);
   const cards=JOKERS.filter(j=>(j.economy==='fixed'||j.id==='basketAid')===(kind==='fixed'));
   while(!cards.every(j=>eligible(base).includes(j))){
    step(base,.25,true);
    if(base.wave>4)throw Error("miss "+seed+" "+cards.filter(j=>!eligible(base).includes(j)).map(j=>j.id));
   }
   if(i%2)cards.reverse();
   const checkpoint=seq;
   for(const j of [null,...cards]){
    seq=checkpoint;
    player=state(seed);
    const s=ai=structuredClone(base);
    if(j){
     s.offer={choices:[j]};
     if(!applyJoker(s,j.id))throw Error(j.id);
    }
    while(s.status==='live')step(s,.25,true);
    const key=j?.id||kind;
    const row=out[key]??=[0,0,0,0,0];
    row[0]++;row[1]+=Number(s.status==='won');row[2]+=s.wave;row[3]+=s.coins;row[4]+=s.time;
   }
  }
 }
 return out;
}
