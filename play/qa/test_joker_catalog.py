"""Verify all live card summaries at the actual button sizes, including Loki."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    p=browser.new_page(viewport=dict(width=568,height=320),has_touch=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    p.goto(sys.argv[1])
    p.wait_for_selector('#boot',state='detached')
    run=p.evaluate
    run("beginGame('solo');if(modal)close();setImpactOption('jokerReveal',false)")
    p.reload()
    p.wait_for_selector('#boot',state='detached')
    run("beginGame('solo',false,false,1);if(modal)close();player.coins=997;player.wave=4;player.time=108;playing=false")
    assert not run('impactPrefs.jokerReveal')
    for w,h in [(568,320),(667,375),(844,390),(915,412),(1280,720)]:
        p.set_viewport_size(dict(width=w,height=h))
        issues=run("""()=>{
          const issues=[],original=nextOffer;nextOffer=s=>s.offer;
          for(const n of [3,4]){
            player.chef=makeChef(n===4?'loki':'none');
            for(let a=0;a<JOKERS.length;a+=n){
              if(modal)close();
              const choices=JOKERS.slice(a,a+n);
              player.offer={event:{id:'wave4',label:'4웨이브 도달'},choices};
              maybeJoker();
              const cards=[...document.querySelectorAll('#dialog [data-joker-id]')];
              const box=$('dialog').getBoundingClientRect();
              const title=$('battleDialogTitle').getBoundingClientRect();
              const intro=$('dialog').querySelector('.jokerIntro').getBoundingClientRect();
              const tools=[...$('dialog').querySelectorAll('.jokerUtilityR07')];
              if(tools.length!==(n===4?2:1))throw Error('missing joker control');
              for(const b of tools){
                const r=b.getBoundingClientRect();
                const gap=Math.max(title.left-r.right,r.left-title.right);
                if(gap<6||r.left<box.left+6||r.right>box.right-6||r.bottom>intro.top||
                   r.height<30||b.scrollWidth>b.clientWidth+1||
                   Math.abs(r.top+r.height/2-title.top-title.height/2)>1)
                  issues.push(['ribbon',b.textContent,gap,r.top,r.bottom,intro.top]);
              }
              if(cards.length!==n)throw Error('count');
              cards.forEach((card,i)=>{
                const r=card.getBoundingClientRect(),k=card.querySelector('.jokerKeyword'),t=k.getBoundingClientRect();
                if(card.disabled||card.dataset.jokerId!==choices[i].id||Math.abs(cards[0].getBoundingClientRect().top-r.top)>1||
                   t.bottom>r.bottom+1||r.bottom>box.bottom+1||r.top<0||r.right>innerWidth+1||
                   k.scrollWidth>k.clientWidth+1||card.scrollHeight>card.clientHeight+2||
                   !card.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
                  issues.push([n,choices[i].id,card.scrollHeight-card.clientHeight,Math.round(t.bottom-r.bottom),card.dataset.jokerId,k.scrollWidth-k.clientWidth,r.top,r.bottom-box.bottom]);
              });
            }
          }
          nextOffer=original;return issues;
        }""")
        print(w,h,issues,flush=True)
        if len(sys.argv)>2:p.screenshot(path=Path(sys.argv[2])/f'tarot-{w}.png')
        assert not issues
    # 조커가 늘어도 마지막 묶음에 기대지 않게, 왕의 만찬이 든 묶음을 직접 띄운다.
    run("if(modal)close();player.chef=makeChef('loki');nextOffer=s=>s.offer;player.offer={event:{id:'wave4',label:'4웨이브 도달'},choices:['deepFrost','forgeOverture','royalFeast','goldenTable'].map(i=>JOKERS.find(j=>j.id===i))};maybeJoker()")
    assert '+200G' in p.inner_text('[data-joker-id=royalFeast] .jokerKeyword')
    p.tap('[data-joker-id=royalFeast]')
    assert run("!modal&&player.coins===999&&player.frostEnd===5&&player.powerEnd===5&&player.boostFactor===1.3&&!player.freeRoll&&!player.joker")
    assert not run("eligible(player).some(j=>j.id==='riskCoin')")
    assert not errors,errors
    print('PASS all IDs x 3/4, skip stored, one selection, wallet and risk cap')
    run("""()=>{
      const check=(ok,label)=>{if(!ok)throw Error(label)};
      function pick(id,time=108,kind='kill'){
        economy=kind;
        const s=player=state(123);
        Object.assign(s,{time,wave:Math.floor(time/36)+1,nextSpawn:999,aiDelay:999});
        s.offer={choices:JOKERS.filter(j=>j.id===id)};
        check(applyJoker(s,id),id);
        return s;
      }
      let s=pick('steadyFire',97);
      check(s.powerEnd===4,'late extension');
      jokerStrike(s,{bonus:0},{hp:110},124);  // 100 base + 24% steadyFire, 14 overkill
      check(Math.abs(s.jokerDamage-10)<1e-5,'exclude overkill');
      s.time=107.99;step(s,.02,true);
      check(s.jokerReport.includes('+100')&&s.powerEnd===4,'report and carry');
      s.time=143.99;step(s,.02,true);
      check(!s.powerEnd&&!s.boostUntil,'expiry');
      s=pick('reserve',108,'fixed');
      check(s.coins===38,'deposit');s.time=143.99;step(s,.02,true);
      check(s.coins===83&&s.extraDraw===1&&!s.reserve,'payout');
      s=pick('hunterNote');s.coins=40;settleJokers(s,4,true);
      check(s.coins===48&&s.interestEnd===5,'interest cap');
      settleJokers(s,5,true);check(s.coins===56&&!s.interestEnd,'last interest');
      s=pick('bounty');
      s.enemies=Array.from({length:14},(_,i)=>({type:'normal',hp:0,sent:i===0}));
      step(s,.02,true);
      check(s.coins===41&&s.killGold===12,'sent exclusion and cap');
      s=pick('reroll');const cheap=rerollCost(s);
      check(exchangeCost(s)===1,'exchange sale');settleJokers(s,4,true);
      check(cheap===Math.floor(rerollCost(s)/2)&&exchangeCost(s)===3,'sale expiry');
      window.stdTurnInTest=true;
      s=pick('royalFeast');s.time=143.99;
      check(stdTurn.preStep(s,.02)&&s.powerEnd===8&&s.turnExtra===1,'rewind');
      s.time=143.99;stdTurn.preStep(s,.02);
      check(s.powerEnd===8&&s.freezeTime>0,'turn contracts continue through boss');
      settleJokers(s,8,true);
      check(!s.powerEnd&&!s.freezeTime,'boss round expiry');
      const icons=new Set(JOKERS.map(j=>{
        const tmp=document.createElement('div');tmp.innerHTML=jokerChoiceArt(j.id);
        return tmp.querySelector('.actionArt').style.cssText;
      }));
      check(icons.size===JOKERS.length,'distinct illustrations');
    }""")
    assert not errors,errors
    print('PASS late pick, damage, expiry, economy, rewind, icons')
