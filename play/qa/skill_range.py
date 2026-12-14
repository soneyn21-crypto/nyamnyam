"""python3 play/qa/skill_range.py http://127.0.0.1:8874/play/ [output folder]"""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright
from PIL import Image

dest = Path(sys.argv[2]) if len(sys.argv)>2 else Path(__file__).parents[1]/'docs/skill-range-1214'
dest.mkdir(parents=True, exist_ok=True)
cases = [('strike','ex01'), ('ring','goldCrab'), ('blast','ex03'), ('line','ex05'),
         ('cross','gTiger'), ('fan','gDragon'), ('zone','ex07'), ('zone','fruitSmoothie'), ('zone','ex18'), ('world','gDragon'),
         ('world','azureDragon'), ('world','gJelly')]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page(viewport={'width':844,'height':390})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script("""window.stdTurnInTest=window.stdBattleFxInTest=true;
      for(const [k,v] of Object.entries({tutorial:'done',helper:'off',autoMerge:'off',power:'low'}))
        localStorage.setItem('nyamnyam.play.'+k+'.v1',v);
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:
        f.name==='paint'&&String(f).includes('casts')?(window.nextFrame=f,1):raf(f);
    """)
    page.goto(sys.argv[1])
    page.wait_for_selector('#boot',state='detached')
    catalog=page.evaluate("""async()=>{
      beginGame('solo');if(modal)close();paused=modal=ended=false;
      document.querySelectorAll('dialog[open]').forEach(d=>d.close());
      const s=player;s.board.fill(null);s.enemies=[];s.cooks=1;s.chef=null;
      s.stageNo=1;s.levelNo=1;s.nextSpawn=Infinity;playing=true;stdTurn.start();
      for(let i=0;i<32;i++){
        spawn(s,'normal');const e=s.enemies.at(-1);
        e.d=.015+i/32;e.max=e.hp=1000000;
      }
      if(!stdPower.low)throw Error('expected low power');
      await motionBank.curvesReady;
      // Required FX must decode. Optional Arena stages may be absent.
      await stdBattleFx.skillSheetsReady;
      await Promise.all(performance.getEntriesByType('resource').filter(r=>
        r.name.includes('/art/fx/')&&!r.name.includes('/vfx-')&&
        (!r.name.includes('/fx/skill/')||r.name.endsWith('.webp')&&r.responseStatus===200))
        .map(r=>{const img=new Image();img.src=r.name;return img.decode()}));
      dish('gDragon');
      return [...dishIndex.values()].map(r=>[r.id,r.name,...[1,3,6].map(grade=>{
        const a=skillRange.describe(r,grade);
        return [unitRange({id:r.id,grade}),a.label,Number.isFinite(a.reach)?a.reach:0,a.cooldown,a.element];
      })]);
    }""")
    assert len(catalog)==286
    docs=['# 요리몬 스킬 사거리와 범위','',
          '기준은 main `bfd161c`다. 같은 요리몬의 일반 공격과 스킬은 각각 표적을 고른다. 일반 공격으로 실제 깎은 주 대상 체력의 8%를 모아 스킬 한 번에 나누어 쓴다. 첫 평타부터 재사용 시간만큼 준비한다(첫 대기는 최대 6.4초). 일반 사거리 안에 적이 있으면 다음 타격에 맞추고 밖이면 독립 발동한다. 재사용 중에도 충전한다. 사거리 안에 적이 없으면 충전량을 유지한다. 기존 레시피 고유 효과와 속성 명중 시트는 별도로 작동한다.','',
          '표의 일반 사거리는 G1–2 / G3–5 / G6–9 순이다. 스킬 칸은 범위 · 표적 탐색 거리(칸) · 재사용 시간(초) · 속성 순이다. 탐색은 보드 한 칸을 한 단위로 보며, 범위 안에서 가장 전진한 적을 조준한다.','',
          '|범위|피해 판정|','|---|---|',
          '|단일|표적 1마리|','|1칸 / 2칸|표적 중심 반경 1칸 / 2칸|',
          '|일직선|표적을 지나는 가로 한 줄, 폭 1칸|','|십자|가로와 세로 한 줄씩, 교차점 중복 피해 없음|',
          '|부채꼴|시전자부터 4칸, 표적 방향 60도|','|장판|표적 경로 앞뒤 2칸씩, 0.4초 간격 5회, 매회 대상 재판정|',
          '|전체|G6 이상 지정 요리몬의 전장 내 모든 생존 적, 16초 재사용|','',
          '|ID|요리몬|일반|G1–5 스킬|G6–9 스킬|','|---|---|---|---|---|']
    for uid,name,a,b,c in catalog:
        def skill(p):
            element = dict(water='물', ice='얼음', nature='자연', fire='불', holy='빛', magic='마법', earth='대지')[p[4]]
            return f"{p[1]} · {p[2] or '전장'} · {p[3]} · {element}"

        assert skill(a)==skill(b)
        docs.append(f'|{uid}|{name}|{a[0]}/{b[0]}/{c[0]}|{skill(b)}|{skill(c)}|')
    (dest/'catalog.md').write_text('\n'.join(docs)+'\n')
    for kind,uid in cases:
        page.evaluate("""([kind,id])=>{
          stdBattleFx.clear();clearContacts();const s=player;s.board.fill(null);s.shots.length=0;
          const u=s.board[10]=makeUnit(dish(id),kind==='world'?7:4,0);
          s.time+=3;
          const a=skillRange.describe(dish(id),u.grade);
          if(kind!==a.kind)throw Error(id+' '+a.kind);
          for(const [j,e] of s.enemies.entries()){e.hp=e.max;e.d=.015+j/32}
          render();syncEnemies(s.enemies);paintEnemyMotion(s,1);
        }""",[kind,uid])
        page.wait_for_timeout(280)
        stats=page.evaluate("""kind=>{
          const s=player,u=s.board[10],spec=skillRange.describe(dish(u.id),u.grade);
          const a=skillRange.locate(10,spec,s.enemies);
          if(!a)throw Error('no target');
          const expected=s.enemies.filter(e=>skillRange.covers(a,e));
          u.rangeEnergy=500;
          document.querySelectorAll(".stdToast").forEach(el=>el.remove());
          skillRange.tick(s,.1,false);
          const actual=s.enemies.filter(e=>e.hp<e.max);
          if(!actual.length||actual.length!==expected.length||!actual.every(e=>expected.includes(e)))throw Error('geometry');
          if(s.shots.length!==actual.length||s.shots.some(q=>q.rangeKind!==kind))throw Error('contact coverage');
          if(kind==='world'&&actual.length!==32)throw Error('all targets');
          if(kind==='zone')s.time+=.5;
          if(kind==='strike'&&actual.length!==1)throw Error('single target');
          nextFrame(performance.now()+(kind==='world'?200:104));
          for(const anim of document.querySelectorAll('.rangeCutin')){
            for(const a of anim.getAnimations()){a.pause();a.currentTime=190}
          }
          if(!document.querySelector('.skillRangeArt'))throw Error('no render');
          return [actual.length,u.rangeWait];
        }""",kind)
        print(kind,uid,stats,flush=True)
        path=dest/f'{kind}-{uid}.png'
        page.screenshot(path=path)
        assert Image.open(path).size==(844,390)
    assert not errors,errors
    browser.close()
