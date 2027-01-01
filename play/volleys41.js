// One painted, transparent tile per unit. No per-frame paths or particle emitters.
window.nyamVolley=(()=>{
 const styles={
  twin:['M4 44 Q45 9 92 35 Q59 21 4 44 M14 63 Q53 30 96 48 Q58 43 14 63',.15],
  moon:['M12 16 Q108 17 84 57 Q67 87 8 79 Q74 69 68 44 Q60 24 12 16',-.24],
  star:['M47 3 Q50 36 88 19 L62 47 Q66 58 94 68 L57 63 L40 94 Q42 62 8 75 L33 45 L6 25 L40 30Z M38 48 A10 10 0 1 1 58 48 A10 10 0 1 1 38 48',0,5],
  blade:['M1 70 Q56 52 94 15 Q65 69 1 70 M13 53 Q53 45 73 34 L33 51Z',.07],
  lance:['M0 49 L57 44 L47 33 L96 48 L47 63 L57 52 Z M38 37 L9 45 L31 44Z',0],
  fork:['M0 48 L30 43 Q40 27 51 28 L94 33 L52 36 L46 44 L95 48 L46 52 L52 60 L94 63 L51 68 Q40 68 30 53Z',-.06],
  gold:['M2 52 Q35 37 51 33 Q88 24 89 48 Q88 74 50 61Z M23 36 L52 23 L35 35Z M22 62 L51 70 L43 64Z',.23],
  spark:['M4 49 L49 42 L61 17 L67 41 L96 48 L68 55 L61 79 L51 56 Z M23 39 L32 21 L37 37Z',-.16],
  flame:['M1 61 Q24 60 41 45 L15 51 Q28 36 62 34 L34 28 Q64 18 87 43 Q99 62 71 67 Q49 74 29 66 L53 60 Q33 58 1 61',.09],
  leaf:['M8 69 Q43 16 92 27 Q88 63 35 64 Q48 57 68 38 Q40 58 8 69 M44 26 L14 45 L27 28Z',.26],
  fan:['M5 49 L41 42 Q45 16 81 23 L93 48 L81 73 Q46 80 41 54Z M53 48 A14 14 0 1 1 81 48 A14 14 0 1 1 53 48',.14,3],
  claw:['M4 36 Q42 7 81 25 Q46 18 4 36 M1 60 Q60 17 95 42 Q61 32 1 60 M19 78 Q50 48 86 57 Q51 59 19 78',-.14],
  hammer:['M5 66 L53 41 L44 23 L74 13 L94 59 L65 70 L57 52Z M42 53 L3 78 L21 61Z',.24],
  tide:['M2 69 Q24 11 70 23 Q103 31 83 55 Q65 67 64 44 Q78 54 80 41 Q77 19 37 57 L55 51 Q37 71 4 76Z',.19],
  ring:['M3 50 Q52 8 86 34 Q111 74 28 64 Q98 60 74 40 Q57 27 3 50 M17 56 Q48 32 66 43 L35 51Z',-.19],
  fang:['M1 58 L39 38 L24 31 Q68 20 94 48 L62 72 L65 53 L34 61 L52 45Z',.03],
  bolt:['M0 57 L56 21 L46 42 L96 31 L30 77 L44 52Z',0],
  feather:['M0 67 Q23 54 32 30 L32 44 Q53 12 87 22 Q86 42 65 50 L78 49 Q63 66 32 62 L64 38 Q32 59 0 67 M7 48 L19 29 L18 43Z',.18],
  thorn:['M1 47 Q31 45 56 24 L52 38 L94 48 L52 58 L56 72 Q31 51 1 47 M17 44 L23 29 L33 39Z',-.095],
  rose:['M9 70 Q18 24 57 26 L45 18 Q88 12 91 44 L80 41 Q84 72 45 75 L59 61 Q34 65 9 70 M32 53 Q70 23 70 49 Q56 38 32 53',.19,1.2]
 }
 // 001–100 in roster order. The tint follows the weapon, ingredient or element.
 const rows=`
 twin:ff671b moon:ffb642 star:5beaad blade:ff6560 lance:ffab16 fork:ffa924 gold:ffca22 spark:ffd647 star:f82526 leaf:c9783f
 lance:e8ce81 fan:ff9422 claw:ff9c16 flame:ff4e1a hammer:c76422 ring:b677ff fang:f74e29 tide:ff7557 ring:8340ff tide:28baff
 fang:ffbd75 lance:ffda79 blade:ff9b22 blade:ff4b33 ring:394fff flame:ff2106 spark:ff498e spark:ffb400 fang:fa2f19 claw:7ee9ff
 claw:ffaa3c ring:ffb21c claw:ff6311 claw:10cbff gold:ffa21c lance:ffc31c thorn:ffac24 feather:ff5212 twin:e55822 ring:9738ff
 claw:ff7141 lance:18e4fd tide:26cde4 claw:ffbd7a fang:df4d18 thorn:ff7229 feather:ffa3dd fan:ffb536 gold:ff8421 thorn:ff3512
 moon:b83aff flame:ff1515 feather:ffb04b ring:ff4bb3 fan:e99943 star:ff8521 bolt:3be5ff fang:d58151 claw:ff3913 tide:ff9d89
 gold:ff9911 gold:7655ff claw:ff8d3e leaf:bc70ed leaf:74ec37 tide:ffd64d feather:ffcc37 moon:e584ff gold:e93521 fan:ffbc0e
 fang:ffa032 bolt:ffe13d spark:ffb841 blade:ff7318 gold:ff2815 tide:00c5f1 twin:ff6d65 fan:f47724 hammer:f39410 ring:9035ff
 claw:ed2c0e feather:ff3028 fang:ef3113 lance:29cafa star:ffb30e lance:ff9e18 flame:ff5516 hammer:ffb533 ring:6571ff leaf:38ee93
 hammer:ffb915 feather:ff3600 tide:814bff rose:f41246 lance:ffce33 bolt:58edbb gold:ff461f flame:ff1d04 claw:10d7b2 bolt:18cbff`.trim().split(/\s+/).map(s=>s.split(':'))
 // Every yorimon has its own painted blow: art/fx/shots.webp, 128 px each, 12 to a row, head to the right.
 const T=128,sheet=new Image();sheet.decoding='async';sheet.src='art/fx/shots.webp?v=8'
 let ready=false,bits=null
 // 첫 공격 때 큰 그림을 풀다가 화면이 멎었다(느린 폰에서 0.3초). 뒤에서 미리 풀어 둔다
 sheet.decode().then(()=>window.createImageBitmap?createImageBitmap(sheet):null).then(b=>{bits=b;ready=true;cache.clear()}).catch(()=>{ready=sheet.naturalWidth>0;cache.clear()})
 // Which picture a guest without a row of its own throws.
 const kin={sword:22,twin:77,claw:44,spear:1,bow:14,cannon:69,dart:47,spirit:80,magic:80,breath:26,fist:21,charge:58,blunt:15,gust:43,frost:101,food:6}
 // The colour of its skill follows the figure on the board, not the recipe it was cooked from.
 const kinds={f:'fire',w:'water',i:'ice',n:'nature',e:'earth',h:'holy',m:'magic',l:'lightning'}
 const tones='fmnwefhhff fhhfewffmw ehlwmfmefh nhfwenhffm wwweffmelf mfhmeflefw fmemnwhmfh elhffwweem fffwhfflmn ffwfhnffhl inmlie nhwmlfew enwifhm ilf'.replace(/ /g,'')
 const element=id=>kinds[tones[(window.yoriSkin?yoriSkin.shot(id):id)-1]]
 const cache=new Map()
 const canvas=()=>{const k=document.createElement('canvas');k.width=k.height=T;return k}
 function painted(n){
  const x=(n-1)%12*T,y=Math.floor((n-1)/12)*T,tile=canvas(),back=canvas()
  if(y>=sheet.naturalHeight)return
  tile.getContext('2d').drawImage(bits||sheet,x,y,T,T,0,0,T,T)
  const c=back.getContext('2d');c.translate(0,T);c.scale(1,-1);c.drawImage(tile,0,0)
  return {tile,back}
 }
 function get(id,kind,edge){
  if(window.yoriSkin)id=yoriSkin.shot(id)
  const key=tones[id-1]?id:kind||'spark'
  if(cache.has(key))return cache.get(key)
  const row=rows[id-1]||[({sword:'blade',spear:'lance',charge:'fang',bow:'lance',cannon:'gold',spirit:'ring',food:'leaf',frost:'thorn',breath:'flame',fist:'fang',magic:'spark',gust:'tide',blunt:'hammer',dart:'thorn'})[kind]||'spark',(edge||'#ffb831').slice(1)]
  const [shape,tone]=row,[path,arc]=styles[shape]||styles.spark
  const art=ready&&painted(tones[id-1]?id:kin[kind]||8)
  if(art){
   // Only a star or a blade wheel without a tail may turn on itself.
   const v={shape,tone,...art,arc:arc*.55,spin:id===3?7:id===51?6:0,scale:1.62}
   cache.set(key,v);return v
  }
  const tile=document.createElement('canvas');tile.width=tile.height=96
  const c=tile.getContext('2d'),outline=new Path2D(path)
  c.lineJoin='round';c.lineWidth=2.4;c.strokeStyle='#'+tone;c.stroke(outline);c.fillStyle='#'+tone;c.fill(outline,'evenodd')
  return {shape,tone,tile,back:tile,arc,spin:0,scale:1}
 }
 return {get,rows,element}
})()
