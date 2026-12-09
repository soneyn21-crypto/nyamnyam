// 냠냠 디펜스 전투 엔진
const W=400;let H=760,EX=0;
const cv=document.getElementById('cv');let cx=cv.getContext('2d');
let S=1,OX=0,OY=0,DPR=1,DPRMAX=3,idlePainted=false;const QCAP={hi:3,mid:2,lo:1.4};
cv.addEventListener('contextrestored',()=>{idlePainted=false});
const PT=432,JL=20,JR=380,JT=470,DY=480,DANGER=500;let JB=676;
const BAR=[{id:'sum',x:8,y:715,w:178,h:41},{id:'auto',x:190,y:715,w:56,h:41},{id:'myth',x:250,y:715,w:70,h:41},{id:'syn',x:326,y:715,w:68,h:41}];
const TOPB=[{id:'spd',x:306,y:12,w:40,h:36},{id:'pau',x:350,y:12,w:40,h:36}];
function fit(){const sa=document.getElementById('sa'),cs=sa?getComputedStyle(sa):null,st=cs?parseFloat(cs.paddingTop)||0:0,sb=cs?parseFloat(cs.paddingBottom)||0:0;
 const w=innerWidth,h=innerHeight-st-sb;DPR=Math.min(devicePixelRatio||1,QCAP[(typeof M!=='undefined'&&M&&M.gq)||'hi']||3,(typeof M!=='undefined'&&M&&M.autoq===false)?9:DPRMAX);H=Math.round(Math.max(760,Math.min(900,W*h/w)));EX=H-760;JB=676+EX;BAR.forEach(b=>b.y=715+EX);
 S=Math.min(w/W,h/H);cv.width=Math.round(w*DPR);cv.height=Math.round(innerHeight*DPR);cv.style.width=w+'px';cv.style.height=innerHeight+'px';OX=(w-W*S)/2;OY=st+(h-H*S)/2;cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';idlePainted=false}

/* ---------- 그림 ---------- */
const UART=new Set(UD.map(u=>u.id).filter(k=>!['L12','L16','L18','A70'].includes(k)));
const NOART=new Set();
const UNOP=new Set(UD.map(u=>u.id).filter(k=>!NOART.has(k)&&!NOPROJ_IDS.includes(k)));
const rngN=(p,n)=>Array.from({length:n},(_,i)=>p+String(i).padStart(2,'0'));
const GEAR_ART=[];// 그림이 오면 'mt_mt8','wg_wg5' 처럼 추가
const UC_ART=['u53','u44','u54','u55','u56','u57','u58','u59','u60','u61','u62','u63','u64','u65','u42','u43','u41','u45','u51','u23'];
const EXTRA_IMG=['sk_matcha','ui_pause','ui_ff','sk_n11','sk_n11c','sk_n10','sk_n09','sk_n08','sk_n07','sk_n06','mt_mt1','mt_mt2','mt_mt3','mt_mt4','fxw_flash','fxw_star','fxw_twinkle','fxw_orb','fxw_streak','fxw_shock','fxw_arc','fxw_slash','fxw_xslash','fxw_smoke','fxw_puff','fxw_shard_s','fxw_shard_m','fxw_drop','fxw_feather','fxw_shard_l','sk_n05','sk_n04','sk_n03','sk_n02','sk_n01b','sk_n01','sk_chili','us_u23L','sk_crystal','sk_kraken','sk_kumiho','sk_kumiho_orb','sk_obsidian','sk_haetae','sk_haetae_ball','sk_haetae_boom',...UC_ART.map(k=>'uc_'+k),'sk_beam','sk_wave','sk_breath','sk_meteor','sk_claw','sk_vortex','sk_tornado','sk_tent','sk_wish','sk_orbs','sk_aurora',...GEAR_ART,'sk_disco','sk_roar','sk_quake','sk_cross','sk_flood','sk_buff','sk_stop','sk_dome','hero_m','hero_f','hero_m_dragon','hero_m_pat','hero_f_pat','hero_m_boba','hero_f_boba','hero_m_cotton','hero_f_cotton','hero_m_jelly','ps_zap','ps_frz','home_bg','ic_m_mail','ic_tag_fruit','ic_tag_magic','ic_tag_mecha','ic_tag_wild','ic_tag_sky',...Array.from({length:25},(_,i)=>'hp_'+String(i).padStart(2,'0'))];
// 유닛마다 고유 색(헷갈리지 않게): 황금각으로 퍼뜨림
UD.forEach((u,i)=>{u.hue=Math.round((i*137.508)%360)});

const MART=new Set(Object.keys(MT));
const BASE_IMG=['f0','f1','f2','f3','f4','f5','f6','f7','f8','f9','f10','m_cat','m_cat_h','web','u_rw_coin','u_rw_crown','u_rw_gift','u_ustar0','u_ustar3','u_utrophy','u_ulock','u_ic2_gear','u_foam1','u_foam2','u_st_drop','u_ic2_heart','u_ic2_star','u_ic2_drop','u_ic2_coin','u_jd_bear','u_jbc0','u_ws3',
 'fx_splash','fx_drop','fx_puff','fx_bubble','fx_spark','fx_star','fx_fire','fx_heart','fx_firework','d_sd_coral1','d_sd_kelp','d_sd_reef','d_sd_shell','d_sd_grass','d_sd_rock2','d_sea_starfish','sk_u51','sk_u51b','sk_u52','sk_u52b'];
// 이미지 메모리 관리: 필요할 때 불러오기(지연 로딩). 전투 칸에 작게 그리는 유닛·몬스터 시트는 b/ 전투용(표시 크기 이상 해상도), 도감·카드는 a/ 원본
const IMRAW={},LAZY=/^(us|ms|uc|sk|hero|mt|ps|ua)_/,BSET=/^(us|ms|ua)_/;
function imgSrc(nm){const n=skinNm(nm);if(BSET.test(n)&&window.AV&&AV['b/'+n+'.webp'])return av('b/'+n+'.webp');return src(n)}
function lazyLoad(nm){const i=new Image();i.onload=()=>{(i.decode?i.decode():Promise.resolve()).catch(()=>{}).then(()=>warm(i))};i.src=imgSrc(nm);IMRAW[nm]=i;return i}
const IM=new Proxy(IMRAW,{get(t,k){let v=t[k];if(v===undefined&&typeof k==='string'&&LAZY.test(k)&&(!window.AV||AV['a/'+skinNm(k)+'.webp']||AV['b/'+skinNm(k)+'.webp']))v=lazyLoad(k);return v}});
const SKPRE={"u23":["sk_chili"],"u23L":["sk_chili"],"u51":["sk_crystal","sk_u51","sk_u51b"],"u54":["sk_tornado"],"u55":["sk_matcha","sk_n02"],"u56":["sk_u51","sk_u51b"],"u57":["sk_n03"],"u58":["sk_n04"],"u59":["sk_n05"],"u60":["sk_n06"],"u61":["sk_n07"],"u62":["sk_n08"],"u63":["sk_n09"],"u64":["sk_n10"],"u65":["sk_n11","sk_n11c"],"u53":["sk_n01","sk_n01b"],"u52":["sk_u52","sk_u52b"],"u41":["sk_kumiho"],"u42":["sk_haetae"],"u45":["sk_kraken","sk_tent"],"u49":["sk_buff","sk_disco","sk_dome","sk_u51","sk_u51b","sk_u52"]};
function prefetchUnit(k){BattleArt.touch(k);const a=IM['uc_'+k];(SKPRE[k]||[]).forEach(n=>IM[n])}
function evictBig(){for(const k of Object.keys(IMRAW))if(/^(sk|uc|ps|ua)_/.test(k))delete IMRAW[k];if(typeof GLOW!=='undefined')for(const k in GLOW)delete GLOW[k];if(typeof UA_USE!=='undefined')UA_USE.clear();if(typeof _lbClear!=='undefined')_lbClear()}
function loadAll(onp){let homeU=['u52','u51','u01','u03','u06'];try{homeU=[...new Set(homeU.concat(idleTeam()))]}catch(e){}const homeM=['cat','sdragon','ladybug','axolotl','flame','bean','cryhedge','mossbot'];
 const hj=(()=>{try{return 'hero_'+(M.heroSex==='f'?'f':'m')+'_'+myJob().id}catch(e){return 'hero_m_pat'}})();const core=BASE_IMG.concat(EXTRA_IMG.filter(n=>!/^(sk|uc|hero|ps)_/.test(n)),[hj,'hero_m','hero_f'],homeU.map(k=>'us_'+k),homeM.map(k=>'ms_'+k));
 const rest=((typeof M!=='undefined'&&M.un)||[]).filter(k=>UART.has(k)&&!homeU.includes(k)).map(k=>'us_'+k);let n=0;
 const load=nm=>new Promise(r=>{const i=new Image();i.onload=()=>{(i.decode?i.decode():Promise.resolve()).catch(()=>{}).then(()=>{warm(i);r()})};i.onerror=()=>r();i.src=imgSrc(nm);IMRAW[nm]=i});
 return new Promise(res=>{core.forEach(nm=>load(nm).then(()=>{n++;onp&&onp(n/core.length);if(n===core.length){res();let j=0;const next=()=>{if(j<rest.length)load(rest[j++]).then(next)};for(let k=0;k<3;k++)next()}}))})}
const WC=document.createElement('canvas');WC.width=WC.height=8;const WX=WC.getContext('2d');function warm(i){try{if(i&&i.width)WX.drawImage(i,0,0,8,8)}catch(e){}}
function warmTower(){(M.deck||[]).flat().forEach(k=>warm(IM['us_'+k]));BOSS_ORDER.slice(0,6).forEach(k=>BOSS[k]&&warm(IM['ms_'+BOSS[k].img]))}
// 실험판 전용 에셋 덮어쓰기(AOVR): 승인된 교체 파일만 실험판 폴더에서 읽음. 공개판은 AOVR이 없어 그대로 (v105)
const av=p=>window.AOVR&&AOVR[p]?AOVR[p]:(window.ASSET_BASE||'')+p+(window.AV&&AV[p]?'?'+AV[p]:'');
const skinOf=k=>(typeof M!=='undefined'&&M.skin&&M.skin[k])||null;
const skinNm=nm=>{const m=/^(us|uc)_(u\d+)$/.exec(nm);const id=m&&skinOf(m[2]);return id?m[1]+'_'+id:nm};
const thArt=(id,t)=>{const T0=THEMES[id]||THEMES.fruit;return (T0.art&&T0.art[t])||('a/th_'+id+'_'+t+'.webp')}; // 테마 그림 경로: THEMES[id].art[단계]가 있으면 그 파일(새 원화 교체용), 없으면 기존 파일
const src=n=>{if(/^f\d+$/.test(n))return av(thArt((typeof M!=='undefined'&&M.theme)||'fruit',+n.slice(1)));return av('a/'+n+'.webp')};
function applyTheme(id){if(!THEMES[id])id='fruit';M.theme=id;for(let t=0;t<11;t++){const i=new Image();i.src=av(thArt(id,t));IM['f'+t]=i;FD[t].n=THEMES[id].names[t]}}
// 테마 보유 보너스(v105e): 능력치별 상한 → 테마가 계속 늘어도 무한 상승·필수 구매 없음. 지금 테마 3종 합은 모두 상한 아래라 기존 보너스 그대로
const themeV=k=>{const s=Object.keys(THEMES).filter(t=>(M.themes||['fruit']).includes(t)).reduce((s,t)=>s+(THEMES[t].bv[k]||0),0);const c=THEME_CAP[k];return c==null?s:Math.min(c,s)};

/* ---------- 저장 ---------- */
// 저장 창구: 메타는 save.js 안전망을 거치고, 잠김·다른 창·측정 중에는 아무것도 쓰지 않음
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},
 set(k,v){if(!r02CanWrite()||(k!==KP&&(SAVE.locked||SAVE.ro||SAVE.suspend)))return false;if(typeof KM==='function'&&k===KM()&&v&&typeof v==='object')return writeMetaSafe(k,v);
  try{localStorage.setItem(k,JSON.stringify(v));if(SAVE.fails&&!SAVE.metaFail){SAVE.fails=0;saveNote('저장이 다시 정상으로 돌아왔어요',1);saveWarnSync()}return true}catch(e){saveFail('저장 공간이 부족해서 진행 중인 판을 저장하지 못했어요');return false}},
 del(k){if(SAVE.locked||SAVE.ro||SAVE.suspend||!r02CanWrite())return;try{localStorage.removeItem(k)}catch(e){}}};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
// 프로필(같은 폰에서 각자 저장): 주형·다영. 예전 저장분은 주형으로 옮김
const PROFS=BUILD_CFG.kind==='family'?['주형','다영']:['나'];let PROF=store.get(KP)||PROFS[0];if(!PROFS.includes(PROF))PROF=PROFS[0];/* W-03: 가족 빌드만 가족 프로필 */tabLock(PROF);
if(!NSX&&store.get('fd2_meta')&&!store.get('fd2_meta_주형')){store.set('fd2_meta_주형',store.get('fd2_meta'));if(store.get('fd2_run'))store.set('fd2_run_주형',store.get('fd2_run'))}
const KM=()=>'fd'+NSX+'2_meta_'+PROF,KR=()=>'fd'+NSX+'2_run_'+PROF;
// 실험판(NSX 있음): 처음 열면 원래 저장을 '읽기만' 해서 복사해 시작 → 원래 저장(fd2_…)은 절대 쓰지 않음
if(NSX&&r02MayCopy(KM())){ /* W-02 P2-3: 실험판 백업이 있으면 그걸로 복구(공개판 복사 안 함) */try{const src=localStorage.getItem('fd2_meta_'+PROF);if(src&&_parse(src)&&!validMeta(_parse(src))){r02Put(KM(),src);SAVE.betaCopied=1}}catch(e){}}
let M=loadMetaSafe(KM());
function defMeta(){return{pearl:0,gem:5,shell:0,un:START_UNLOCK.slice(),lv:{},deck:[['u01','u02','u03'],['u11','u12','u13'],['A39','A41'],['u21','u22'],['u32','u33']],tk:{n:10,g:1},sh:{},best:0,maps:0,found:[],deco:[],q:{day:'',p:{},c:{}},ach:[],mini:{day:'',n:0},runs:0,seenMon:{},mute:false}}
if(!M)M=defMeta();else M=Object.assign(defMeta(),M);delete M._eqBusy; // W-02 P1-7: 예전 버전이 저장해 버린 정리 중 표시 복구
// 예전 설정창이 화질을 퀘스트 저장칸(M.q)에 덮어쓰던 문제 정리 → 화질은 M.gq로
// 조개 → 진주 통합(v105e): 한 번만 전환. 남은 조개 × 비율만큼 진주 지급, 꾸미기는 진주로 같은 비율 가격. 산 꾸미기·보너스는 그대로. 기록은 M.shellMig
function shellMerge(){if(!SHELL_CFG.merge||M.shellMig)return false;const s=Math.max(0,Math.floor(+M.shell||0));M.shellMig={t:Date.now(),shell:s,pearl:s*SHELL_CFG.rate,rate:SHELL_CFG.rate};M.pearl=(+M.pearl||0)+s*SHELL_CFG.rate;M.shell=0;return true}
const decoCost=dc=>SHELL_CFG.merge?dc.c*SHELL_CFG.rate:dc.c;
if(shellMerge()){try{saveMeta&&setTimeout(()=>saveMeta(),0)}catch(e){}}
if(typeof M.q==='string'){M.gq=M.q;M.q={day:'',p:{},c:{}}}if(!M.q||typeof M.q!=='object')M.q={day:'',p:{},c:{}};
// 그래픽 설정: auto/lo/mid/hi — 그림만 바뀌고 게임 수치(피해·코인·속도)는 그대로
const GFX={lo:{gq:'lo',lowfx:true,autoq:false},mid:{gq:'mid',lowfx:false,autoq:false},hi:{gq:'hi',lowfx:false,autoq:false},auto:{lowfx:false,autoq:true}};
function devGq(){const m=navigator.deviceMemory||8,c=navigator.hardwareConcurrency||8;return m<=3||c<=4?'mid':'hi'}
function applyGfx(p){if(p)M.gfx=p;const g=GFX[M.gfx]||GFX.auto;M.lowfx=g.lowfx;M.autoq=g.autoq;M.gq=g.gq||devGq();M.autoLite=false;if(typeof DPRMAX!=='undefined')DPRMAX=3;try{document.body.classList.toggle('lite',!!M.lowfx);document.body.classList.toggle('watch',!!M.watch)}catch(e){}}
try{if(M.uiMode==='pro')document.body.classList.add('pro')}catch(e){}try{if(wldMerge())setTimeout(()=>saveMeta(),0)}catch(e){} // 화면 안내 간결 모드
if(!M.gfx)M.gfx=M.lowfx?'lo':M.autoq===false?(M.gq==='mid'?'mid':M.gq==='lo'?'lo':'hi'):'auto';applyGfx();
if(M.deck.length===4)M.deck=[M.deck[0],M.deck[1],['A39','A41'],M.deck[2],M.deck[3]];['A39','A41'].forEach(k=>{if(!M.un.includes(k))M.un.push(k)});if(!M.tk)M.tk={n:10,g:1};if(!M.bonus1){M.bonus1=1;M.tk.n+=10;M.tk.g+=1;M.gem+=10}if(!M.sh)M.sh={};if(!M.themes)M.themes=['fruit'];
START_UNLOCK.forEach(k=>{if(!M.un.includes(k))M.un.push(k)});M.un=M.un.filter(k=>U[k]);M.deck=M.deck.map((d,g)=>{const f=d.filter(k=>U[k]&&U[k].g===g);return f.length?f:UD.filter(u=>u.g===g&&M.un.includes(u.id)).slice(0,DECK_SLOTS[g]).map(u=>u.id)});
function saveMeta(){return store.set(KM(),M)}
// 저장 형식 버전: 버전마다 변환을 순서대로 (v0→v1: 예전 즉석 변환은 위 시작 코드가 이미 처리, 표시만 올림)
// 비용을 낮춘 만큼 이미 투자한 몫의 절반을 한 번 돌려줌 (캐릭터 능력치·무기·장비 강화)
// 비용 인하 환급 (v105): 이미 투자한 차액의 50%를 주되, "남은 성장 비용의 50%"를 넘지 않게 상한 → 한 번에 성장 끝까지 가 버리는 일(콘텐츠 소진) 방지.
// 상한을 넘는 몫은 진주 대신 '개척자 기록'으로 남김(능력치 없음, 보유 기록 표시용)
function costRemainNew(){let r=0;const H=M.hero||{};HERO_ST.forEach(s=>{for(let L=(H[s.id]||0);L<s.max;L++)r+=hcostL(s,L)});
 JOBS.forEach(j=>{const gr=(M.wpn||{})[j.id]||0;for(let i=gr;i<WCOST.length;i++)r+=WCOST[i][0]});return r}
function costRefund(){if(M.refund1)return 0;let d=0;const H=M.hero||{};HERO_ST.forEach(s=>{for(let L=0;L<(H[s.id]||0);L++)d+=hcostOld(s,L)-hcostL(s,L)});
 Object.values(M.wpn||{}).forEach(gr=>{for(let i=0;i<gr&&i<WCOST.length;i++)d+=WCOST_OLD[i]-WCOST[i][0]});
 (M.inv||[]).forEach(it=>{for(let l=0;l<(it.lv||0);l++)d+=eqCostOld(it.g,l)-eqCostL(it.g,l)});
 const half=Math.max(0,Math.round(d*.5)),cap=Math.round(costRemainNew()*.5),v=Math.min(half,cap);
 M.refund1={v,diff:Math.round(d),cap,pioneer:half-v,ts:Date.now()};M.pearl=(M.pearl||0)+v;return v}
const SAVE_MIG=[m=>{}];for(let v=M.sv||0;v<SAVE_VER;v++){try{SAVE_MIG[v](M)}catch(e){console.error(e)}}
addEventListener('pagehide',()=>{try{if(state==='play')saveRun();saveMeta()}catch(e){}});
setTimeout(saveBoot,400);
setTimeout(()=>{if(SAVE.locked||SAVE.ro)return;const v=costRefund();if(v>0){saveMeta();const msg='성장 비용이 내려갔어요. 먼저 투자한 몫으로 진주 '+fmt(v)+'을(를) 돌려드렸어요'+(M.refund1.pioneer>0?' · 나머지는 개척자 기록으로 남았어요':'');
  // 복구·실험판 안내를 덮지 않게, 그 안내가 사라진 뒤에 보여 줌 (v105)
  setTimeout(()=>{const sb=document.getElementById('savebar');if(SAVE.recovered&&sb&&sb.isConnected&&sb.firstChild){sb.firstChild.textContent+=' · '+msg;return}saveNote(msg,1)},SAVE.betaCopied?4600:0)}},900);
function saveBoot(){if(SAVE.r02Frozen){saveNote(SAVE.lockWhy+' · 기존 기록을 덮어쓰지 않아요.',0,[['다시 열기',()=>location.reload()]],1);return}if(SAVE.r02BadRun||SAVE.r02NoReset){saveNote(SAVE.lockWhy+' · 원본은 그대로예요. 저장 코드로 복구할 수 있어요.',0,[['저장 코드로 복구',()=>{if(typeof savePanel==='function')savePanel(()=>home(),'import')}]],1);return}if(SAVE.ro&&!SAVE.locked){saveNote('다른 창의 기록을 보호하고 있어요. 이 창에서는 플레이할 수 있지만 저장되지 않아요.',0,[['다시 열기',()=>location.reload()]],1);return}if(SAVE.locked){saveNote('저장 데이터가 손상됐고 백업도 없어 자동 저장을 멈췄어요. 저장 코드가 있으면 붙여넣어 복구하세요.',0,[['저장 코드로 복구',()=>{if(typeof savePanel==='function')savePanel(()=>home(),'import')}],['새로 시작',()=>{if(confirm('손상된 저장은 따로 보관하고 새로 시작할까요?')){SAVE.locked=false;document.getElementById('savebar').remove();saveMeta()}}]]);return}
 if(SAVE.betaCopied)saveNote('실험판이에요. 원래 저장을 복사해서 시작했고, 여기서 한 플레이는 원래 게임에 영향을 주지 않아요',1);
 if(SAVE.recovered){const r=SAVE.recovered,d=new Date(r.ts);saveNote(r.why+' → '+(d.getMonth()+1)+'/'+d.getDate()+' '+d.getHours()+':'+String(d.getMinutes()).padStart(2,'0')+' 백업으로 자동 복구했어요 (닫기를 누를 때까지 보여요)',1,null,1);saveMeta()}}
function questDay(){if(M.q.day!==today())M.q={day:today(),p:{},c:{}};if(M.mini.day!==today())M.mini={day:today(),n:0}}
function qadd(k,v,max){questDay();if(max)M.q.p[k]=Math.max(M.q.p[k]||0,v);else M.q.p[k]=(M.q.p[k]||0)+v}
const decoV=b=>M.deco.reduce((a,id)=>{const d=DECO.find(x=>x.id===id);return a+(d&&d.b===b?d.v:0)},0);
const ulv=id=>M.lv[id]||1;
const lvMul=id=>1+.12*(ulv(id)-1);
// ---------- 캐릭터: 홈에서 진주로 영구 강화 (판 안 코인은 소환에만) ----------
const HERO_ST=[
 {id:'atk',n:'친구 공격력',ic:'sword',per:.05,unit:'%',max:60,base:150,d:'모든 친구 공격력'},
 {id:'spd',n:'친구 공격속도',ic:'wind',per:.02,unit:'%',max:30,base:260,d:'모든 친구 공격속도'},
 {id:'crit',n:'치명타',ic:'burst',per:.01,unit:'%',max:25,base:320,d:'치명타 확률 (피해 2배)'},
 {id:'hatk',n:'캐릭터 공격',ic:'bow',per:.15,unit:'%',max:50,base:120,d:'캐릭터 피해'},
 {id:'coin',n:'시작 코인',ic:'coin',per:15,unit:'',max:20,base:200,d:'판 시작 코인'},
 {id:'en',n:'기력 충전',ic:'bolt',per:.06,unit:'%',max:20,base:260,d:'기력 차는 속도'}];
const hlv=id=>((M.hero&&M.hero[id])||0);
const hval=id=>{const s=HERO_ST.find(x=>x.id===id);return hlv(id)*s.per};
// v104 성장 비용: 예전(1.13배 복리)과 새 곡선 중 항상 싼 쪽 → 어떤 레벨도 예전보다 비싸지지 않음
const hcostOld=(s,L)=>Math.round(s.base*Math.pow(1.13,L)),hcostL=(s,L)=>Math.min(hcostOld(s,L),Math.round(s.base*(1+.22*L+.006*L*L)));
const hcost=id=>{const s=HERO_ST.find(x=>x.id===id);return hcostL(s,hlv(id))};
const heroLv=()=>HERO_ST.reduce((a,s)=>a+hlv(s.id),0)+1;
const heroK=()=>M.heroSex==='f'?'u51':'u42';
const JOBS=[
 {id:'dragon',n:'용기사',ic:'flame',tag:'근접 · 돌파 · 화상',c:'#ff5a2a',wpn:'홍사탕 결정 장창',rate:1.0,mul:1.55,shot:'#ffb04a',
  d:'캐러멜 불꽃을 두른 장창으로 적진을 꿰뚫는 돌격형. 공격마다 화상이 남아요',
  sk:[{n:'용린 돌파',cd:10,d:'앞줄 6마리 관통 ×2.8 + 캐러멜 화상'},{n:'승천창',cd:13,d:'몰린 곳을 올려베어 ×2.2 + 2초 꼼짝'},{n:'홍염 진룡',cd:24,d:'불꽃 화룡이 모든 적을 휩쓸어 ×1.6 + 화상'}]},
 {id:'pat',n:'파티시에 기사',ic:'whisk',tag:'근접 · 관통',c:'#ffa66b',wpn:'거대한 거품기 창',rate:1.1,mul:1.35,shot:'#fff3c4',
  d:'앞줄을 꿰뚫고 휩쓰는 돌격형. 몬스터가 몰려오는 길목을 막아요',
  sk:[{n:'생크림 찌르기',cd:12,d:'앞줄 5마리 관통 피해 ×2.5'},{n:'롤링핀 회오리',cd:10,d:'가장 앞 몬스터 주변 광역 ×1.8'},{n:'마카롱 방패',cd:22,d:'10초간 모든 몬스터 이동속도 -25%'}]},
 {id:'boba',n:'버블티 사수',ic:'cup',tag:'원거리 · 보스킬러',c:'#b88a5a',wpn:'버블티 펄 대포',rate:.55,mul:.6,shot:'#5a3a2a',
  d:'타피오카 펄을 빠르게 쏘는 연사형. 보스에게 특히 강해요',
  sk:[{n:'펄 3연발',cd:8,d:'가장 앞 몬스터에게 3연발 ×1.2'},{n:'빨대 저격',cd:14,d:'체력 가장 많은 적(보스 우선)에게 ×6'},{n:'얼음컵 폭탄',cd:16,d:'몰린 곳에 ×1.5 + 3초 둔화'}]},
 {id:'cotton',n:'솜사탕 마법사',ic:'wand',tag:'광역 · 둔화',c:'#c79bff',wpn:'솜사탕 구름 지팡이',rate:1.0,mul:.7,shot:'#fee3c5',splash:44,
  d:'맞으면 주변까지 퍼지는 광역형. 떼로 몰릴수록 세져요',
  sk:[{n:'솜사탕 구름',cd:11,d:'몰린 곳에 ×2 + 2초 둔화'},{n:'달콤 번개',cd:9,d:'4마리에게 번져 가며 ×1.8'},{n:'설탕 비',cd:20,d:'6초 동안 모든 몬스터에게 매초 ×0.6'}]},
 {id:'jelly',n:'젤리 조련사',ic:'jelly',tag:'지원 · 코인',c:'#5fd38a',wpn:'젤리 펫 채찍',rate:.9,mul:.8,shot:'#7be0a0',
  d:'젤리 펫과 함께 친구들을 돕는 지원형. 코인과 버프를 챙겨요',
  sk:[{n:'응원 젤리',cd:18,d:'6초간 친구 공격력 +20%'},{n:'젤리 동전',cd:15,d:'코인 +(10 + 라운드×1.5)'},{n:'끈적 젤리',cd:20,d:'앞쪽 8마리 3초 꼼짝 (보스 1초)'}]}];
// ---------- 탈것 · 날개: 목표를 달성하면 얻고, 가지고만 있어도 능력치가 올라요 ----------
const LIFE=()=>{M.life=M.life||{kills:0,merges:0,basket:0,combo:0,basketRun:0};return M.life};
const MOUNTS=[
 {id:'mt1',n:'말랑 젤리 슬라임',g:0,ic:'🟢',b:{gd:.02},h:'한 판에 40라운드 도달',p:()=>[M.best,40]},
 {id:'mt2',n:'솜사탕 구름 양',g:1,ic:'🐑',b:{gs:.02},h:'최고 80라운드 도달',p:()=>[M.best,80]},
 {id:'mt3',n:'딸기 유니콘',g:2,ic:'🦄',b:{gd:.03},h:'카드 45종 모으기',p:()=>[M.un.length,45]},
 {id:'mt4',n:'버블티 등껍질 거북',g:3,ic:'🐢',b:{boss:.05},h:'보스 탑 25층',p:()=>[M.towerBest||0,25]},
 {id:'mt5',n:'슈거스노우 백호',g:4,ic:'🐯',b:{gd:.05},h:'맵 2개 정복',p:()=>[M.maps||0,2]},
 {id:'mt6',n:'말차떡 현무 요새',g:5,ic:'🐢',b:{gs:.04,crit:.02},h:'메인화면 사냥터 150단계',p:()=>[(M.idle&&M.idle.max)||1,150]},
 {id:'mt7',n:'소다 청룡',g:6,ic:'🐉',b:{gd:.08},h:'히든 조합 10개 발견',p:()=>[Object.keys(M.cbFound||{}).length,10]},
 {id:'mt8',n:'흑요석 흑룡',g:7,ic:'🐲',b:{gd:.1,boss:.1},h:'맵 4개 정복 + 한 판에 가장 큰 간식 5번',p:()=>[Math.min(M.maps||0,4)+Math.min(LIFE().basketRun,5),9]},
 {id:'mt9',n:'오색경단 황룡',g:8,ic:'🐲',b:{gd:.15,gs:.08,crit:.05},h:'맵 6개 정복 + 태극 친구 + 탈것 8개',p:()=>[Math.min(M.maps||0,6)+(M.un.some(k=>U[k]&&U[k].g===HID)?1:0)+(MOUNTS.slice(0,8).every(m=>(M.gear||{})[m.id])?1:0),8]}];
const WINGS=[
 {id:'wg1',n:'나비 리본 날개',g:0,ic:'🦋',b:{gs:.01},h:'누적 합성 3,000번',p:()=>[LIFE().merges,3000]},
 {id:'wg2',n:'사탕 요정 날개',g:1,ic:'🍬',b:{gd:.02},h:'누적 처치 50,000마리',p:()=>[LIFE().kills,50000]},
 {id:'wg3',n:'깃털 천사 날개',g:2,ic:'🪶',b:{crit:.02},h:'간식 15 콤보',p:()=>[LIFE().combo,15]},
 {id:'wg4',n:'박쥐 마카롱 날개',g:3,ic:'🦇',b:{gd:.03},h:'200판 플레이',p:()=>[M.runs||0,200]},
 {id:'wg5',n:'불꽃 피닉스 날개',g:4,ic:'🔥',b:{gd:.05},h:'최고 300라운드 도달',p:()=>[M.best,300]},
 {id:'wg6',n:'수정 용 날개',g:5,ic:'💎',b:{gd:.06,crit:.02},h:'무기 신수 등급 승급',p:()=>[Math.max(0,...Object.values(M.wpn||{0:0})),5]},
 {id:'wg7',n:'은하수 날개',g:6,ic:'🌌',b:{gs:.05},h:'캐릭터 레벨 300',p:()=>[heroLv(),300]},
 {id:'wg8',n:'태극의 빛 날개',g:8,ic:'✨',b:{gd:.12},h:'탈것 9개 + 날개 7개 모으기',p:()=>[MOUNTS.filter(m=>(M.gear||{})[m.id]).length+WINGS.slice(0,7).filter(m=>(M.gear||{})[m.id]).length,16]}];
const GEAR=()=>[...MOUNTS,...WINGS];
function gearCheck(){M.gear=M.gear||{};const got=[];GEAR().forEach(x=>{if(M.gear[x.id])return;const[v,t]=x.p();if(v>=t){M.gear[x.id]=1;got.push(x);const mt=MOUNTS.includes(x),cur=(mt?MOUNTS:WINGS).find(y=>y.id===(mt?M.eqMt:M.eqWg));if(!cur||cur.g<=x.g){if(mt)M.eqMt=x.id;else M.eqWg=x.id}}});if(got.length)saveMeta();return got}

// ---------- 탈것·날개 실제 모습 (그림 mt_<id>/wg_<id>가 오면 그림으로, 없으면 임시 그림) ----------
const eqMt=()=>MOUNTS.find(x=>x.id===M.eqMt&&(M.gear||{})[x.id]),eqWg=()=>WINGS.find(x=>x.id===M.eqWg&&(M.gear||{})[x.id]);
const MT_SAD={mt1:.3,mt2:.34,mt3:.36,mt4:.3,mt5:.36,mt6:.34,mt7:.38,mt8:.38,mt9:.4};
function gearRig(c,x,y,w,t,heroFn,pdx){const mt=eqMt(),wg=eqWg(),bob=mt?Math.abs(Math.sin(t*3))*w*.03:0,lift=mt?w*1.3*(MT_SAD[mt.id]||.4)+bob:0,fl=mt&&mt.g>=4?Math.sin(t*2.2)*w*.04:0,hy=y-lift+fl;
 if(mt&&mt.g>=3){c.save();c.globalAlpha=.25+.1*Math.sin(t*3);const gr=c.createRadialGradient(x,y-w*.2,2,x,y-w*.2,w*.9);gr.addColorStop(0,mt.g===HID?'#fff3b0':GC[mt.g]);gr.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gr;c.beginPath();c.ellipse(x,y-w*.2,w*.95,w*.6,0,0,7);c.fill();c.restore()}
 if(wg)drawWing(c,wg,x-w*.08,hy-w*.62,w,t);
 if(mt)drawMount(c,mt,x,y+fl,w,t,'back');
 heroFn(lift-fl);
 if(mt){drawMountCover(c,mt,x,y+fl,w,t,hy-w*.3);drawMount(c,mt,x,y+fl,w,t,'front')}
 if(pdx!==0)drawPet(c,x+w*(pdx||-.42),y,w*.42,t);
 if((mt&&mt.g>=6)||(wg&&wg.g>=6)){for(let i=0;i<5;i++){const a=t*1.6+i*1.257,r=w*.62;c.globalAlpha=.5+.5*Math.sin(t*5+i);c.fillStyle=i%2?'#fff6c8':'#ffd23f';c.beginPath();c.arc(x+Math.cos(a)*r,hy-w*.5+Math.sin(a)*r*.45,w*.025,0,7);c.fill()}c.globalAlpha=1}}
const MT_ART={mt1:['mt_mt1',1,1],mt2:['mt_mt2',1,1],mt3:['mt_mt3',1,1],mt4:['mt_mt4',1,1],mt5:['uc_u53',1,1],mt6:['uc_u55',1,1],mt7:['uc_u59',1,1],mt8:['uc_u43',1,1],mt9:['uc_u63',1,1]};
const _tint={};
function mtCell(id){const a=MT_ART[id];if(!a)return null;const im=IM[a[0]];if(!im||!im.width)return null;const key=id;if(_tint[key])return _tint[key];
 const cw=Math.floor(im.width/a[1]),ch=Math.floor(im.height/a[2]),cv=document.createElement('canvas');cv.width=cw;cv.height=ch;const q=cv.getContext('2d');q.drawImage(im,0,0,cw,ch,0,0,cw,ch);
 if(a[3]){try{const d=q.getImageData(0,0,cw,ch),p=d.data;for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const L=(p[i]*.3+p[i+1]*.55+p[i+2]*.15)/255;
  if(a[3]==='dark'){p[i]=18+235*Math.pow(L,1.5);p[i+1]=10+90*Math.pow(L,2.4);p[i+2]=22+60*Math.pow(L,2.2)}else{p[i]=130+125*L;p[i+1]=85+160*Math.pow(L,1.1);p[i+2]=20+150*Math.pow(L,2)}}q.putImageData(d,0,0)}catch(e){}}
 return _tint[key]=cv}
// 탑승감: 주인공 다리 부분을 탈것 몸이 다시 덮어서 '올라탄' 것처럼 보이게
function drawMountCover(c,mt,x,y,w,t,cutY){const s=w*1.3,b=Math.abs(Math.sin(t*3))*w*.03;const img=IM['mt_'+mt.id];let src=null,dy,dh;
 if(img&&img.width){src=img;dy=y-s*.9-b;dh=s}else{const cv=mtCell(mt.id);if(cv){src=cv;dy=y-s-b;dh=s*cv.height/cv.width}}
 if(!src)return;c.save();c.beginPath();c.rect(x-s*.32,cutY,s*.64,s);c.clip();c.drawImage(src,x-s/2,dy,s,dh);c.restore();
 c.save();c.globalAlpha=.22;const sh=c.createLinearGradient(0,cutY-w*.04,0,cutY+w*.06);sh.addColorStop(0,'rgba(60,30,10,0)');sh.addColorStop(.5,'rgba(60,30,10,.9)');sh.addColorStop(1,'rgba(60,30,10,0)');c.fillStyle=sh;c.fillRect(x-s*.22,cutY-w*.04,s*.44,w*.1);c.restore()}
function drawMount(c,mt,x,y,w,t,part){const s=w*1.3,b=Math.abs(Math.sin(t*3))*w*.03;
 const img=IM['mt_'+mt.id];
 if(part==='back'){
  if(mt.id==='mt9'){c.save();c.translate(x,y-s*.45);c.rotate(t*.4);for(let i=0;i<12;i++){c.rotate(Math.PI/6);c.globalAlpha=.18+.1*Math.sin(t*3+i);c.fillStyle=i%2?'#fff3b0':'#ffd23f';c.beginPath();c.moveTo(0,0);c.lineTo(s*.95,-s*.07);c.lineTo(s*.95,s*.07);c.fill()}c.restore();c.globalAlpha=1}
  if(img&&img.width){c.drawImage(img,x-s/2,y-s*.9-b,s,s)}
  else{const cv=mtCell(mt.id);if(cv){c.drawImage(cv,x-s/2,y-s-b,s,s*cv.height/cv.width)}else{c.save();c.translate(x,y-b);c.scale(-1,1);c.font=Math.round(s*.7)+'px sans-serif';c.textAlign='center';c.textBaseline='bottom';c.fillText(mt.ic,0,0);c.restore()}}}
 else if(mt.id==='mt8'||mt.id==='mt5'||mt.id==='mt9'){for(let i=0;i<6;i++){const k=(t*.9+i/6)%1,px=x-s*.3+Math.sin(i*2.3+t)*s*.25,py=y-s*.1-k*s*.7;c.globalAlpha=(1-k)*.85;c.fillStyle=mt.id==='mt8'?(i%2?'#ff4a1c':'#ffb02e'):mt.id==='mt9'?'#fff3b0':'#bfe9ff';c.beginPath();c.arc(px,py,w*(.03+.03*(1-k)),0,7);c.fill()}c.globalAlpha=1}}
// 임시 날개: 등급마다 다른 모양을 그려요 (그림 wg_<id> 오면 교체)
const WG_STY={wg1:{t:'lobe',a:'#fddbb5',b:'#9fd8ff',dot:'#fff'},wg2:{t:'lobe',a:'#ffa66b',b:'#fdf4e2',stripe:1},wg3:{t:'feather',a:'#ffffff',b:'#dfe9ff',n:7},wg4:{t:'bat',a:'#6b3fa0',b:'#c79bff'},wg5:{t:'feather',a:'#ffe27a',b:'#ff5a1f',n:8,fire:1},wg6:{t:'crystal',a:'#e6fbff',b:'#4fd6ff'},wg7:{t:'feather',a:'#2b2a6b',b:'#b18cff',n:9,star:1},wg8:{t:'feather',a:'#fffdf0',b:'#ffd23f',n:10,glow:1}};
function drawWing(c,wg,x,y,w,t){const im=IM['wg_'+wg.id],fl=Math.sin(t*(wg.g>=4?4.5:7));
 if(im&&im.width){const s=w*1.7;c.save();c.translate(x,y);c.scale(1,1+fl*.06);c.drawImage(im,-s/2,-s/2,s,s);c.restore();return}
 const S=WG_STY[wg.id]||WG_STY.wg3,L=w*(.5+wg.g*.04);
 if(S.glow||S.fire){c.save();c.globalAlpha=.35+.15*Math.sin(t*4);const gr=c.createRadialGradient(x,y,2,x,y,L*1.3);gr.addColorStop(0,S.fire?'#ffb02e':'#fff6c8');gr.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gr;c.beginPath();c.arc(x,y,L*1.3,0,7);c.fill();c.restore()}
 for(const sd of [-1,1]){c.save();c.translate(x+sd*w*.04,y);c.scale(sd,1);c.rotate(-.1-fl*.16*sd*sd);
  const gr=c.createLinearGradient(0,0,L,-L*.8);gr.addColorStop(0,S.a);gr.addColorStop(1,S.b);c.lineJoin='round';
  if(S.t==='feather'){const n=S.n;for(let k=n-1;k>=0;k--){const a=-1.45+k*(1.35/(n-1)),len=L*(1-Math.abs(k-n*.35)/n*.55);c.save();c.rotate(a);c.beginPath();c.ellipse(len*.5,0,len*.52,L*.11,0,0,7);c.fillStyle=gr;c.fill();c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=Math.max(1,w*.012);c.stroke();
     if(S.star&&k%2===0){c.fillStyle='#fff';c.globalAlpha=.6+.4*Math.sin(t*6+k);c.beginPath();c.arc(len*.7,0,w*.018,0,7);c.fill();c.globalAlpha=1}c.restore()}
   if(S.fire)for(let i=0;i<4;i++){const k=(t*1.3+i/4)%1;c.globalAlpha=1-k;c.fillStyle=i%2?'#ff5a1f':'#ffd23f';c.beginPath();c.arc(L*(.3+.6*k),-L*(.4+.4*k),w*.035*(1-k)+1,0,7);c.fill()}c.globalAlpha=1}
  else if(S.t==='lobe'){c.fillStyle=gr;c.strokeStyle='#fff';c.lineWidth=Math.max(1.2,w*.02);
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(L*.2,-L*1.05,L*1.15,-L*1.0,L*.95,-L*.35);c.bezierCurveTo(L*.85,-L*.1,L*.3,-L*.05,0,0);c.fill();c.stroke();
   c.beginPath();c.moveTo(0,L*.02);c.bezierCurveTo(L*.6,L*.05,L*.75,L*.5,L*.4,L*.55);c.bezierCurveTo(L*.15,L*.55,L*.05,L*.3,0,L*.02);c.fill();c.stroke();
   if(S.dot){c.fillStyle=S.dot;[[.55,-.6,.09],[.75,-.45,.06],[.35,.3,.07]].forEach(([a,b2,r])=>{c.beginPath();c.arc(L*a,L*b2,L*r,0,7);c.fill()})}
   if(S.stripe){c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=Math.max(1,w*.025);for(let i=1;i<4;i++){c.beginPath();c.moveTo(L*.1*i,-L*.15*i);c.lineTo(L*.25*i,-L*.28*i+L*.2);c.stroke()}}}
  else if(S.t==='bat'){c.fillStyle=gr;c.strokeStyle='#3a1f5e';c.lineWidth=Math.max(1,w*.018);c.beginPath();c.moveTo(0,0);c.lineTo(L*.35,-L*.85);c.lineTo(L*1.05,-L*.6);c.quadraticCurveTo(L*.95,-L*.3,L*1.0,-L*.05);c.quadraticCurveTo(L*.78,-L*.15,L*.66,L*.08);c.quadraticCurveTo(L*.5,-L*.08,L*.36,L*.12);c.quadraticCurveTo(L*.2,-L*.05,0,0);c.fill();c.stroke();
   c.strokeStyle='rgba(255,255,255,.35)';[[1.05,-.6],[1,-.05],[.66,.08],[.36,.12]].forEach(([a,b2])=>{c.beginPath();c.moveTo(L*.35,-L*.85);c.lineTo(L*a,L*b2);c.stroke()})}
  else if(S.t==='crystal'){const P=[[0,0,.35,-.95,.6,-.3],[0,0,.6,-.3,1.05,-.75],[0,0,1.05,-.75,.9,-.1],[0,0,.9,-.1,.55,.25]];P.forEach((q,i)=>{c.beginPath();c.moveTo(L*q[0],L*q[1]);c.lineTo(L*q[2],L*q[3]);c.lineTo(L*q[4],L*q[5]);c.closePath();c.globalAlpha=.7+.2*Math.sin(t*3+i);c.fillStyle=i%2?S.b:gr;c.fill();c.strokeStyle='#fff';c.lineWidth=Math.max(1,w*.015);c.stroke()});c.globalAlpha=1;
   c.fillStyle='#fff';c.globalAlpha=.5+.5*Math.sin(t*5);c.beginPath();c.arc(L*.7,-L*.55,w*.025,0,7);c.fill();c.globalAlpha=1}
  c.restore()}}
function gearBonus(){const B={};GEAR().forEach(x=>{if((M.gear||{})[x.id])for(const k in x.b)B[k]=(B[k]||0)+x.b[k]});return B}
const MONLY=[];const myJob=()=>JOBS.find(j=>j.id===M.heroJob)||JOBS[1];/* HERO-01: 직업(능력치·기술)은 성별과 무관. 그림이 없는 몸·옷 조합은 look.js가 화면에서만 대체 */
// 직업 무기: 일반 → 태초 9단계 (진주+보석으로 승급)
const WPN={dragon:['견습 장창','홍사탕 장창','캐러멜 비늘창','용아 장창','홍염 용두창','진룡의 장창','천룡 결정창','홍염 진룡창','태극 천룡 성창'],pat:['나무 거품기','은빛 거품기','딸기 거품기 창','생크림 기사창','황금 휘핑 랜스','무지개 마카롱 창','별가루 파티시에 창','고대 제빵왕의 창','태극의 휘핑 성창'],
 boba:['장난감 펄 총','투명 컵 대포','딸기 밀크 블래스터','흑당 펄 캐논','황금 펄 바주카','무지개 버블 캐논','은하 펄 레일건','고대 찻잎 대포','태극의 버블 대포'],
 cotton:['막대 사탕 지팡이','구름 막대','분홍 솜사탕 지팡이','별사탕 스태프','황금 구름 홀','무지개 솜사탕 셉터','은하수 솜사탕 지팡이','고대 설탕 마도서 지팡이','태극의 구름 왕홀'],
 jelly:['고무줄 채찍','젤리곰 채찍','포도 젤리 리본','꿀젤리 채찍','황금 젤리 채찍','무지개 젤리 리본','별젤리 채찍','고대 젤리 왕의 채찍','태극의 젤리 리본']};
const WMUL=[1,1.25,1.6,2.1,2.8,3.8,5.2,7,9.5],WCOST=[[600,0],[1500,5],[3000,12],[5500,25],[9000,50],[14000,100],[21000,180],[30000,300]],WCOST_OLD=[600,1500,3500,8000,18000,40000,90000,200000];
const wgr=(j)=>((M.wpn&&M.wpn[j||myJob().id])||0);
const wname=(j,gr)=>WPN[j||myJob().id][gr==null?wgr(j):gr];
// 영웅 시트 한 칸의 화면 비율(세로/가로) — 원본 400x450 기준. 최적화 시트(320x320 등)도 같은 모양으로 그리도록 해상도와 분리 (v105)
const HERO_FAR=450/400;
const heroSheet=()=>{const i=IM['hero_'+(M.heroSex==='f'?'f':'m')+'_'+myJob().id];return i&&i.width?i:null};
function heroCell(im,f,x,y,w,h){const cw=im.width/4,ch=im.height/2;cx.drawImage(im,(f%4)*cw,Math.floor(f/4)*ch,cw,ch,x,y,w,h)}
const HSK=()=>myJob().sk;

/* ---------- 소리 ---------- */
let AC=null;
function au(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();if(AC&&!BGM.on)bgm(state==='play'?(G&&G.mode==='tower'?'tower':'play'):'home')}

/* ---------- 배경음악: 사운드팩 파일 (반복 재생) ---------- */
const BGM={on:false,mode:'',src:null,gain:null,bufs:{},want:''};
const BGMF={home:()=>{const h=new Date().getHours();return h>=19||h<6?'bgm_02_home_night':'bgm_01_home_day'},play:()=>{const mi=G?mapOf(Math.max(1,G.r)):0;return mi===4?'bgm_08_beach_map':mi===8?'bgm_07_snow_map':'bgm_03_battle_fruit'},boss:()=>'bgm_04_battle_boss',tower:()=>'bgm_04_battle_boss',shop:()=>'bgm_05_shop',gacha:()=>'bgm_06_summon'};
function bgm(mode){if(!AC)return;loadSnd();if(!BGM.gain){BGM.gain=AC.createGain();BGM.gain.connect(AC.destination)}BGM.gain.gain.value=M.mute?0:.28*(M.vb==null?1:M.vb);
 const f=(BGMF[mode]||BGMF.home)();BGM.mode=mode;if(BGM.want===f&&BGM.on)return;BGM.want=f;BGM.on=true;
 const go=buf=>{if(BGM.want!==f)return;if(BGM.src){try{BGM.src.stop()}catch(e){}}const s=AC.createBufferSource();s.buffer=buf;s.loop=true;s.connect(BGM.gain);s.start();BGM.src=s};
 if(BGM.bufs[f])go(BGM.bufs[f]);else fetch(av('s/'+f+'.mp3')).then(r=>r.arrayBuffer()).then(b=>AC.decodeAudioData(b)).then(buf=>{BGM.bufs[f]=buf;go(buf)}).catch(()=>{})}
document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend&&AC.suspend();else AC.resume&&AC.resume()});
addEventListener('pointerdown',()=>au(),true);addEventListener('keydown',()=>au(),true);
function bgmMute(){if(BGM.gain)BGM.gain.gain.value=M.mute?0:.28*(M.vb==null?1:M.vb)}
document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend&&AC.suspend();else AC.resume&&AC.resume()});
function tone(f,d,type,v,slide){if(!AC||M.mute)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);g.gain.setValueAtTime(Math.max(.0012,(v||.12)*(M.vs==null?1:M.vs)),t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d)}
const SND={},SND_T={};const SFXN=['fire_hit','ui_cancel','crystal_shot','merge_fail','boss_warning','jackpot','hammer_hit','mango_hit','error','poison_bubble','wind_slash','summon_open','fruit_throw','shield','summon_mythic','summon_rare','water_splash','victory','honey_pop','heal','ui_confirm','level_up','wave_start','critical','sword_hit','lightning','ice_hit','coin','defeat','boss_stomp','freeze','ui_click','monster_hit','fruit_splat','merge_success','monster_defeat','seed_shot','magic_cast'];
let sndLoaded=false;function loadSnd(){if(sndLoaded||!AC)return;sndLoaded=true;(rmOK()?SFXN.concat(RM_IDS.map(x=>'rm_'+x)):SFXN).forEach(n=>fetch(av('s/'+n+'.mp3')).then(r=>r.arrayBuffer()).then(b=>AC.decodeAudioData(b)).then(buf=>SND[n]=buf).catch(()=>{}))}
// 효과음 종류별 음량(v105d): ui(버튼·코인) / hit(전투 타격·간식) / big(필살기·잭팟·승리·소환). M.vcat[종류] 0~1
function sndCat(n){const c=/^(ui_|coin|error|merge_fail)/.test(n)?'ui':/^(jackpot|victory|level_up|summon_|boss_warning|wave_start|defeat)/.test(n)?'big':'hit';const V=M.vcat||{};return V[c]==null?1:V[c]}
function sp(n,v,rate,gap){if(!AC||M.mute)return false;const b=SND[n];if(!b)return false;const now=AC.currentTime;if(gap&&SND_T[n]&&now-SND_T[n]<gap)return true;SND_T[n]=now;
 const s=AC.createBufferSource();s.buffer=b;s.playbackRate.value=rate||1;const gn=AC.createGain();gn.gain.value=(v==null?.5:v)*(M.vs==null?1:M.vs)*sndCat(n);s.connect(gn).connect(AC.destination);s.start();return true}
// 사운드 리마스터(v105e 실험판): Codex 자체 제작 효과음 30종. 설정 '새 효과음'을 켜고, 듣고 고른 소리(M.sndOk)만 기존 소리 대신 재생
// 기존 재생기(sp: 음량 설정·반복 간격) 그대로 사용, 파일이 없거나 끄면 기존 소리. 전투 판정·타이밍은 바꾸지 않음
const RM_IDS=['fruit_merge','chain_merge','summon','summon_rare','summon_mythic','rank_up','beast_combo','enhance','hit_normal','hit_heavy','hit_critical','monster_defeat','boss_arrival','victory'].concat(['water','fire','lightning','ice','holy','space','earth','nature'].flatMap(f=>['ult_'+f+'_pre','ult_'+f+'_hit']));
const rmOK=()=>!!(window.AOVR&&AOVR['s/rm_fruit_merge.mp3']);
function rm(id,v,rate,gap){if(!M.sndNew||!(M.sndOk||[]).includes(id))return false;return sp('rm_'+id,v==null?.5:v,rate||1,gap||.04)}
let _rmFruitT=-9;function rmFruit(){const n=performance.now()/1000,ch=n-_rmFruitT<.24;_rmFruitT=n;return rm(ch?'chain_merge':'fruit_merge',.5,1,.03)}
const SFX={pop:t=>rmFruit()||sp('honey_pop',.45,.8+t*.06,.03)||tone(320+t*70,.18,'sine',.16,640+t*90),drop:()=>sp('fruit_throw',.35,1,.05)||tone(500,.08,'triangle',.06,300),shot:()=>sp('seed_shot',.12,.9+VR()*.3,.07)||tone(900,.04,'square',.015,600),coin:()=>sp('coin',.4,1,.04)||tone(988,.08,'square',.05),
 sum:g=>rm(g>=4?'summon_mythic':g>=2?'summon_rare':'summon',.5)||sp(g>=4?'summon_mythic':g>=2?'summon_rare':'summon_open',.45)||tone(660,.14,'triangle',.1),merge:()=>sp('merge_success',.5)||tone(400,.25,'sawtooth',.06,1200),fail:()=>sp('merge_fail',.5)||tone(300,.3,'triangle',.08,150),boss:()=>rm('boss_arrival',.6)||sp('boss_warning',.55)||tone(220,.22,'square',.08,180),
 skill:()=>sp('magic_cast',.4,1,.1)||tone(600,.3,'sawtooth',.07,1500),boom:()=>sp('defeat',.55)||tone(160,.35,'sawtooth',.12,50),warn:()=>sp('error',.35,1,.25)||tone(300,.15,'square',.05,260),win:()=>sp('level_up',.5)||tone(784,.2,'triangle',.12),
 hit:()=>sp('monster_hit',.18,.9+VR()*.25,.06),kill:()=>sp('monster_defeat',.25,.9+VR()*.2,.08),up:()=>rm('enhance',.5)||SFX.win(),craftOk:()=>rm('beast_combo',.55)||SFX.win(),crit:()=>rm('hit_critical',.45,1,.06)||sp('critical',.3,1,.12),jack:()=>sp('jackpot',.55),vic:()=>sp('victory',.55),click:()=>sp('ui_click',.35,1,.04),stomp:()=>sp('boss_stomp',.5,1,.3),wave:()=>sp('wave_start',.35),freeze:()=>sp('freeze',.4,1,.2),zap:()=>sp('lightning',.35,1,.2),fire:()=>sp('fire_hit',.3,1,.15)};

/* ---------- 판 ---------- */
const PATH=[[24,74],[376,74],[376,420],[24,420]];
const SEG=PATH.map((p,i)=>{const q=PATH[(i+1)%4];return{x:p[0],y:p[1],dx:q[0]-p[0],dy:q[1]-p[1],l:Math.hypot(q[0]-p[0],q[1]-p[1])}});
const PL=SEG.reduce((a,s)=>a+s.l,0);
function ppos(p){p=((p%PL)+PL)%PL;for(let i=0;i<4;i++){const s=SEG[i];if(p<=s.l){const t=p/s.l;return[s.x+s.dx*t,s.y+s.dy*t,i]}p-=s.l}return[24,74,0]}
// ── 판 칸 (v105c 거대 신수 실험): BOARD_CFG.giant=true면 기본 6×4=24칸, 최고 기록이 expand.v 이상이면 6×5=30칸. 전투판 넓이 296×290 그대로(간식 통 그대로) ──
let GX=52,GY=102,GCOL=5,GROW=4,CW=(348-52)/5,CH=(392-102)/4;
function boardSetup(cols,rows){GCOL=cols;GROW=rows;CW=296/cols;CH=290/rows}
function boardDims(){if(!BOARD_CFG.giant)return[5,4];return[BOARD_CFG.cols,(M.best||0)>=BOARD_CFG.expand.v?BOARD_CFG.rowsMax:BOARD_CFG.rows]}
const NC=()=>GCOL*GROW;
const cellR=i=>[GX+(i%GCOL+.5)*CW,GY+(Math.floor(i/GCOL)+.5)*CH];
const cellC=i=>{const c=G&&G.cells&&G.cells[i];if(c&&((c.w||1)>1||(c.h||1)>1))return[GX+(i%GCOL+c.w/2)*CW,GY+(Math.floor(i/GCOL)+c.h/2)*CH];return cellR(i)};
// 칸 모양: 등급 규격(BOARD_CFG.shape) + 체형(세로형 목록). 가로형이 기본
function shapeOf(k){if(!BOARD_CFG.giant)return[1,1];const u=U[k];if(!u)return[1,1];const s=BOARD_CFG.shape[u.g]||[1,1];if(s[0]===s[1])return s.slice();const a=Math.max(s[0],s[1]),b=Math.min(s[0],s[1]);return(BOARD_CFG.vertical||[]).includes(k)?[b,a]:[a,b]}
function spanCells(i,w,h){if(i<0)return null;const r=Math.floor(i/GCOL),c=i%GCOL;if(c+w>GCOL||r+h>GROW)return null;const o=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)o.push((r+y)*GCOL+c+x);return o}
function occMap(){const m=new Array(NC()).fill(-1);G.cells.forEach((c,i)=>{if(!c)return;(spanCells(i,c.w||1,c.h||1)||[i]).forEach(j=>{if(j<m.length&&m[j]<0)m[j]=i})});return m}
function ownerAt(i){if(i<0||!G)return -1;return occMap()[i]}
function spanFree(i,w,h,ign){const s=spanCells(i,w,h);if(!s)return false;const m=occMap();return s.every(j=>m[j]<0||m[j]===ign)}
function findSpan(w,h,pref,ign){const n=NC(),ord=[...Array(n).keys()];if(pref>=0){const px=pref%GCOL,py=Math.floor(pref/GCOL);ord.sort((a,b)=>(Math.abs(a%GCOL-px)+Math.abs(Math.floor(a/GCOL)-py))-(Math.abs(b%GCOL-px)+Math.abs(Math.floor(b/GCOL)-py))||a-b)}
 for(const[ww,hh] of (w===h?[[w,h]]:[[w,h],[h,w]]))for(const i of ord)if(spanFree(i,ww,hh,ign))return{i,w:ww,h:hh};return null}
// 공간 부족 대기 (유닛이 사라지지 않게): G.wait=[{k,st}] → 자리가 나면 바로 배치. 판 저장에 함께 저장
function waitPush(k,st,quiet){G.wait=G.wait||[];G.wait.push({k,st:st||1});if(!quiet)notify('자리가 부족해 '+U[k].n+' 대기 중 · 자리가 나면 바로 나와요',{p:2,d:2.2,key:'wait'})}
function waitTick(){if(!G.wait||!G.wait.length)return;const w=G.wait[0],[sw,sh]=shapeOf(w.k);let sp=findSpan(sw,sh,-1);if(!sp&&(G.waitArr||0)<=0){G.waitArr=3;arrange(true);sp=findSpan(sw,sh,-1)}
 if(sp){G.wait.shift();const i=putUnit(sp.i,w.k,true);if(i>=0&&G.cells[i])G.cells[i].st=w.st||1}}
const cellC0=cellC;
const adj=i=>{const r=Math.floor(i/GCOL),c=i%GCOL,o=[];for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;const R=r+dr,C=c+dc;if(R>=0&&R<GROW&&C>=0&&C<GCOL)o.push(R*GCOL+C)}return o};

/* ---------- 상태 ---------- */
let G=null,state='home',speed=1,T=0;
const mapOf=r=>Math.min(9,Math.floor((r-1)/100));
function hpBase(r){const sr=G&&G.startR>1&&G.mode!=='tower'?G.startR:1,warm=sr>1?Math.pow(2.5,Math.floor((sr-1)/100)):1;if(sr>1)r=r-sr+1;const early=r<15?.7+.3*r/15:1,mid=1+.75*Math.min(1,Math.max(0,(r-5)/18));return DM('hp')*warm*early*mid*28*Math.pow(1.15,Math.min(r,40))*Math.pow(1.062,Math.max(0,Math.min(r,200)-40))*Math.pow(1.036,Math.max(0,r-200))}
const isBoss=r=>(typeof G!=='undefined'&&G&&G.daily&&G.daily.boss5&&G.mode!=='tower')?r%5===0:r%10===0;
const DAILY=[
 {id:'rich',n:'부자 출발',d:'시작 코인 3배 · 대신 몬스터 체력 2배',hp:2,coin0:3},
 {id:'fast',n:'번개 같은 서리꾼',d:'몬스터가 40% 빨라요 · 처치 코인 1.5배',spd:1.4,kc:1.5},
 {id:'hero',n:'주인공이 주인공',d:'캐릭터 공격력 4배 · 친구들 공격력 절반',hm:4,um:.5},
 {id:'legend',n:'전설과 함께',d:'시작할 때 전설 친구 1명 · 몬스터 체력 3배',hp:3,leg:1},
 {id:'boss',n:'보스 러시',d:'5라운드마다 보스 등장 · 대신 몬스터 체력 1.3배',boss5:1,hp:1.3},
 {id:'glass',n:'유리 대포',d:'친구들 공격력 2배 · 몬스터 체력 2.5배·속도 20%↑',um:2,hp:2.5,spd:1.2},
 {id:'jar',n:'간식 부자',d:'시작 코인 2배 · 처치 코인 절반',coin0:2,kc:.5}];
const dayKey=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
const todayDaily=()=>{const d=new Date(),n=Math.floor((d-new Date(2026,0,1))/864e5);return DAILY[((n%DAILY.length)+DAILY.length)%DAILY.length]};
const DM=k=>(G&&G.daily&&G.daily[k])||1;
function newDaily(){const d=todayDaily();newRun(1);G.daily=d;G.mode='daily';G.coins=Math.round(G.coins*(d.coin0||1));if(d.leg){const c=UD.filter(u=>u.g===LEG&&M.un.includes(u.id));const k=(c.length?c:UD.filter(u=>u.g===LEG))[Math.floor(GR()*(c.length||UD.filter(u=>u.g===LEG).length))].id;putUnit(emptyCell(),k)}banner('오늘의 도전: '+d.n+' · 30라운드까지 버텨요!','#ffa66b')}
function dailyClear(){const first=M.dailyDone!==dayKey();G.dailyFirst=first;if(first){M.dailyDone=dayKey();M.pearl+=300;M.gem+=5;M.tk.n+=2;G.dailyPet=petGain(petRoll(.8));saveMeta()}SFX.win();endRun(false)}
function newRun(startR){FINM=null;PID=null;aiming=false;drag=null;barDown=null;
 const m=Math.floor((startR-1)/100);
 G={r:startR-1,startR,phase:'pre',wt:3,spawnLeft:0,spawnT:0,coins:130+decoV('start')+hval('coin')+(m?Math.round(250*Math.pow(m,1.5)):0),cost:25,nsum:0,upg:[0,0,0],cells:(boardSetup(...boardDims()),Array(NC()).fill(null)),wait:[],mons:[],shots:[],fx:[],txt:[],pools:[],
  fruits:[],fruitT:0,next:rnd5(),next2:rnd5(),aimX:200,dropCd:0,kills:0,boss:null,mid:0,toast:null,warnJar:0,st:{runTag:Date.now().toString(36)+Math.floor(VR()*1e6).toString(36),merges:0,summons:0,bosses:0,gems:0,tk:0,gtk:0},B:null,bt:0,flash:0,banner:null};
 if(m){for(let i=0;i<Math.min(6,2+m);i++){const g=Math.min(3,1+Math.floor(i/2));putUnit(emptyCell(),pickDeck(g))}}
}
// 중간 정산: 25라운드를 깰 때마다 그때까지의 진주를 미리 받고 쉬어 갈 수 있음 (판은 이어하기로 그대로). 끝날 때는 앞서 받은 만큼 빼고 지급 → 중복 없음
function pearlFor(cl){return Math.round((cl*6+Math.pow(cl,1.25))*(1+decoV('pearl')))}
function settleCl(){return G?Math.max(0,G.r-G.startR):0}  // 다 깬 라운드 수(진행 중 라운드 제외)
function canSettle(){if(!(G&&G.mode!=='tower'&&!G.daily&&!G.bench))return false;const S=(M.settle||{})[G.st&&G.st.runTag];return settleCl()-Math.max(G.paidCl||0,S&&S.cl||0)>=25}
// W-02 보상 영수증: 판마다 고유 runTag, 메타 저장(M.rcv·M.settle)에 기록 → 보상과 영수증이 같은 저장에 함께 들어감
// 판 저장이 실패하거나 강제 종료 뒤 예전 판 저장으로 돌아가도 같은 라운드·보스·정산 보상은 다시 나가지 않음(메타 저장이 실패하면 보상과 영수증이 함께 안 남아 손실·중복 없음)
function runTag(){if(!G.st.runTag)G.st.runTag=Date.now().toString(36)+Math.floor(VR()*1e6).toString(36);return G.st.runTag}
function rcvPrune(o){const ks=Object.keys(o);if(ks.length>10)ks.slice(0,ks.length-10).forEach(k=>delete o[k])}
function rcvOnce(kind){M.rcv=M.rcv||{};const t=runTag(),L=M.rcv[t]=M.rcv[t]||[],k=kind+':'+G.r;if(L.includes(k))return false;L.push(k);rcvPrune(M.rcv);return true}
function settleRec(){M.settle=M.settle||{};const t=runTag();const S=M.settle[t]=M.settle[t]||{paid:0,gems:0,fin:0};rcvPrune(M.settle);return S}
function settleNow(){if(!canSettle())return 0;const S=settleRec();G.paid=Math.max(G.paid||0,S.paid);G.st.gemsPaid=Math.max(G.st.gemsPaid||0,S.gems);const cl=settleCl(),v=Math.max(0,pearlFor(cl)-(G.paid||0));const gm=Math.max(0,(G.st.gems||0)-(G.st.gemsPaid||0));
 G.paid=(G.paid||0)+v;G.paidCl=cl;M.pearl+=v;M.gem+=gm;G.st.gemsPaid=(G.st.gemsPaid||0)+gm;S.paid=G.paid;S.gems=G.st.gemsPaid;S.cl=Math.max(S.cl||0,cl);M.best=Math.max(M.best,G.r-1);saveMeta();saveRun();return {v,gm,cl}}
// ── 배속 권한 (v105): 판정은 배속과 무관하게 같은 게임 시간 규칙, 배속은 시간 흐름만 바꿈 ──
function hasEnt(k){return !!((M.ent||{})[k])||(BUILD_CFG.kind==='family'&&SPEED_CFG.masterAll&&['주형','다영'].includes(PROF))} // 주형·다영 = 전체 해금 계정
function spdOK(s){if(s<=1||!SPEED_CFG.enforce)return true;if(s===2)return hasEnt('x2')||hasEnt('x3')||(M.best||0)>=SPEED_CFG.x2.v;if(s===3)return hasEnt('x3');return false}
function grantEnt(ids,why){M.ent=M.ent||{};const nw=ids.filter(k=>!M.ent[k]);nw.forEach(k=>M.ent[k]={t:Date.now(),why:why||''});if(nw.length)saveMeta();return nw}
function autoOK(f){const need=AUTO_CFG.gates[f];return !need||hasEnt(need===true?f:need)} // 자동화 기능 권한 확인(게이트 없으면 항상 허용)
function grantProduct(id){const p=PRODUCTS.find(x=>x.id===id);return p?grantEnt(p.grants,'product:'+id):[]} // 결제 연동 시 결제 확인 뒤에만 부름
// 배속 간식 보정 (v105b): 간식 물리는 실제 시간이라 배속이 높으면 라운드당 합성 기회가 줄어듦 → 합성 1번의 코인·보스 대포·마나를 보정해 라운드당 간식 가치를 1배속과 맞춤. 값은 data.js SPEED_CFG.fruitComp (측정으로 맞춤)
function fruitComp(){const t=SPEED_CFG.fruitComp;return(t&&t[speed])||1}
// 진동 (SD-2, v105b): 설정 M.vib (기본 켬, 기기가 지원할 때만). 판정과 무관
function vib(p){try{if(M.vib===false||!navigator.vibrate||M.watch&&p<60)return;navigator.vibrate(p)}catch(e){}}
function cycleSpeed(){const nx=speed===1?2:speed===2?3:1;if(spdOK(nx)){speed=nx;return}
 if(nx===2){toast('2배속은 '+SPEED_CFG.x2.label+' 때 열려요',1.8);speed=1;return}
 if(nx===3){if(speed===2)toast('3배속은 '+SPEED_CFG.x3.label+'이에요',1.8);speed=1}}
function later(fn,ms){if(!G)return;(G.later=G.later||[]).push({t:(ms||0)/1000,fn})}
function rnd5(){const w=[30,27,22,13,8];let r=GR()*100;for(let i=0;i<5;i++){if((r-=w[i])<0)return i}return 0}
// 코인이 위쪽 코인 칸으로 날아가는 연출 (보이기만, 코인 숫자는 이미 더해진 상태)
function gfxLv(){if(M.lowfx)return 1;if(M.gfx==='mid')return 2;if(M.gfx==='hi')return 3;return DPR>=2.4?3:2}
function coinFly(x,y,n){const L=G.cfly=G.cfly||[],cap=gfxLv()<=1?6:gfxLv()===2?14:22;n=gfxLv()<=1?Math.min(n,1):n;
 for(let i=0;i<n&&L.length<cap;i++)L.push({x0:x+(VR()-.5)*16*Math.min(n,4),y0:y+(VR()-.5)*10,t:-i*.04,d:.55+VR()*.15,b:30+VR()*50})}
function drawCoinFly(dt){const L=G.cfly;G.cpulse=Math.max(0,(G.cpulse||0)-dt*3);if(!L||!L.length)return;const at=globalThis.NyamAdaptiveCombat?.coinTarget?.(),tx=at?at[0]:226,ty=at?at[1]:30;
 for(const p of L){p.t+=dt;if(p.t<0)continue;const k=Math.min(1,p.t/p.d),e=k*k*(3-2*k),x=p.x0+(tx-p.x0)*e,y=p.y0+(ty-p.y0)*e-Math.sin(k*Math.PI)*p.b;
  fitImg('u_rw_coin',x,y,12+6*Math.sin(k*Math.PI),k>.85?(1-k)/.15:1);if(k>=1&&!p.done){p.done=1;G.cpulse=Math.min(.25,(G.cpulse||0)+.08)}}
 G.cfly=L.filter(p=>p.t<p.d)}
function txt(x,y,s,c,sz,dur){y=Math.max(y,74+(sz||16)*.5);{const h=(sz||16)*1.05;for(let n=0;n<4;n++){const hit=G.txt.some(q=>q.t<.35&&Math.abs(q.x-x)<Math.max(30,String(s).length*(sz||16)*.32)&&Math.abs(q.y-y)<h);if(!hit)break;y+=h}}if(G.txt.length>50)G.txt.shift();G.txt.push({x,y,s,c:c||'#fff',sz:sz||16,t:0,d:dur||.8})}
function ring(x,y,col,r1,dur,w,vp=0){const a=G.rings=G.rings||[],cap=M.lowfx?5:25;if(a.length>=cap){if(M.lowfx&&!vp)return;let victim=-1,min=Infinity;for(let i=0;i<a.length;i++){const p=a[i].vp||0;if(p<min){min=p;victim=i}}if(victim<0||min>vp)return;a.splice(victim,1)}const r={x,y,col,r1,d:dur||.5,t:0,w:w||6};if(vp)r.vp=vp;a.push(r)}
function sparks(x,y,col,n,spd,sz){if(M.lowfx)n=Math.min(n,2);G.parts=G.parts||[];for(let i=0;i<n;i++){if(G.parts.length>220)G.parts.shift();const a=VR()*7,v=(spd||160)*(.4+VR()*.8);G.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,col,t:0,d:.5+VR()*.4,s:(sz||3)*(.6+VR()*.8)})}}
function boom(x,y,col,big){ring(x,y,col,big?150:80,big?.6:.4,big?10:6);ring(x,y,'#fff',big?100:50,big?.45:.3,4);sparks(x,y,col,big?36:14,big?320:180,big?5:3);if(big)sparks(x,y,'#fff',14,240,3)}
function skAura(x,y,col,nm,big){txt(x,y-44,nm,col,big?15:13,.9);ring(x,y+6,col,big?46:36,.5,big?5:4,1);if(big)sparks(x,y-10,col,8,140,3)}
function landImpact(i,k){const u=U[k],g=u.g,[x,y]=cellC(i),col=auraCol(g);let dm=0;try{dm=unitDmg(i)*(4+(g-5)*2)}catch(e){dm=u.dmg*4}
 let n=0;for(const m of G.mons){if(m.hp<=0)continue;const[a,b]=ppos(m.p);if(Math.hypot(a-x,b-y)<150+(g-5)*20){hurt(m,dm,u,i);if(!m.boss)m.p=Math.max(0,m.p-30-(g-5)*10);n++}}
 G.pil=G.pil||[];G.pil.push({x,y,g,t:0});fx(x,y,fxT('shock',col),160+(g-5)*30,.6);fx(x,y-10,fxT('flash',col),120,.45);ring(x,y,col,110+(g-5)*25,.55,8);ring(x,y,'#ffffff',70,.4,5);if(!M.lowfx){sparks(x,y,col,14+g*2,260,3.5);G.shake=Math.max(G.shake||0,.18+(g-5)*.08)}
 txt(x,y-46,GN[g]+' 강림!',col,18+(g-5)*2,1.1);if(SFX.boom)SFX.boom();else SFX.win()}
function drawBeams(pdt){if(!G.beams||!G.beams.length)return;const im=IM['sk_obsidian'];for(const b of G.beams){b.t+=pdt;const k=b.t/.55;if(k>=1||!im||!im.width)continue;const grow=Math.min(1,k/.15),a=k<.7?1:1-(k-.7)/.3,h=Math.min(110,b.len*im.height/im.width*.9);
 cx.save();cx.translate(b.x,b.y);cx.rotate(b.a);cx.globalAlpha=a;cx.drawImage(im,0,0,im.width*grow,im.height,0,-h/2*(1+.08*Math.sin(b.t*40)),b.len*grow,h*(1+.08*Math.sin(b.t*40)));cx.restore()}G.beams=G.beams.filter(b=>b.t<.55)}
function drawVoids(pdt){if(!G.voids||!G.voids.length)return;let first=true;for(const v of G.voids){v.t+=pdt;const k=v.t/1.3;if(k>=1)continue;const a=k<.15?k/.15:k>.8?(1-k)/.2:1;
 cx.save();const R=60+40*Math.sin(Math.min(1,k*1.4)*Math.PI/2);const gr=cx.createRadialGradient(v.x,v.y,R*.6,v.x,v.y,Math.max(W,H)*.9);gr.addColorStop(0,'rgba(20,0,40,0)');gr.addColorStop(.18,v.red?'rgba(50,8,4,'+(.62*a)+')':v.blue?'rgba(4,20,60,'+(.5*a)+')':'rgba(30,6,55,'+(.62*a)+')');gr.addColorStop(1,v.red?'rgba(14,2,0,'+(.9*a)+')':v.blue?'rgba(0,6,24,'+(.8*a)+')':'rgba(6,0,14,'+(.9*a)+')');if(first){cx.fillStyle=gr;cx.fillRect(0,0,W,H)}first=false;
 const cr=cx.createRadialGradient(v.x,v.y,0,v.x,v.y,R*.55);cr.addColorStop(0,'rgba(0,0,0,'+(.95*a)+')');cr.addColorStop(.7,'rgba(10,0,20,'+(.7*a)+')');cr.addColorStop(1,'rgba(120,40,200,0)');cx.fillStyle=cr;cx.beginPath();cx.arc(v.x,v.y,R*.55,0,7);cx.fill();
 cx.globalCompositeOperation='lighter';cx.strokeStyle=v.red?'rgba(255,140,60,'+(.85*a)+')':v.blue?'rgba(140,210,255,'+(.8*a)+')':'rgba(230,140,255,'+(.8*a)+')';cx.lineWidth=3;cx.beginPath();cx.arc(v.x,v.y,R*.55,0,7);cx.stroke();
 if(!M.lowfx)for(let j=0;j<14;j++){const ang=j*.449+v.t*3,d=(1-((v.t*1.6+j*.13)%1))*R*2.2;cx.fillStyle='rgba(220,150,255,'+(.7*a)+')';cx.beginPath();cx.arc(v.x+Math.cos(ang)*d,v.y+Math.sin(ang)*d*.8,2.2,0,7);cx.fill()}
 cx.restore()}G.voids=G.voids.filter(v=>v.t<1.3)}
// seed가 있는 신수 번개는 경과 시간, 옛 주인공 번개는 남은 시간이다. 두 시계를 섞지 않는다.
function drawBolts(pdt){if(!G.bolts||!G.bolts.length)return;cx.save();cx.globalCompositeOperation='lighter';cx.lineJoin='round';
 for(const b of G.bolts){if(!Number.isFinite(b.seed))continue;b.t+=pdt;const k=b.t/.32;if(k>=1)continue;const a=1-k;let s=b.seed;const rnd=()=>{s=(s*9301+49297)%233280;return s/233280};const P=[[b.x+(rnd()-.5)*60,-10]];const n=9;for(let j=1;j<=n;j++){const f=j/n;P.push([b.x+(rnd()-.5)*34*(1-f)+(P[0][0]-b.x)*(1-f),-10+(b.y+10)*f])}
  [[16,'rgba('+(b.c?b.c.join(','):'150,70,255')+','+(.35*a)+')'],[8,'rgba('+(b.c?b.c.map(v=>Math.min(255,v+60)).join(','):'200,140,255')+','+(.7*a)+')'],[3,'rgba(255,255,255,'+a+')']].forEach(([w,c])=>{cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();P.forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.stroke()});
  const gr=cx.createRadialGradient(b.x,b.y,2,b.x,b.y,50);gr.addColorStop(0,'rgba(255,255,255,'+a+')');gr.addColorStop(1,b.c?'rgba('+b.c.join(',')+',0)':'rgba(160,80,255,0)');cx.fillStyle=gr;cx.beginPath();cx.arc(b.x,b.y,50,0,7);cx.fill()}
 cx.restore();G.bolts=G.bolts.filter(b=>!Number.isFinite(b.seed)||b.t<.32)}
function drawPillars(pdt){if(!G.pil||!G.pil.length)return;for(const p of G.pil){p.t+=pdt;const k=p.t/.9;if(k>=1)continue;const a=k<.2?k/.2:1-(k-.2)/.8,w=34+(p.g-5)*8,col=auraCol(p.g);
 cx.save();cx.globalCompositeOperation='lighter';const gr=cx.createLinearGradient(p.x-w,0,p.x+w,0);gr.addColorStop(0,col+'00');gr.addColorStop(.5,col+'cc');gr.addColorStop(1,col+'00');cx.globalAlpha=a*.85;cx.fillStyle=gr;cx.fillRect(p.x-w,0,w*2,p.y+20);
 cx.globalAlpha=a;cx.fillStyle='#fff';cx.fillRect(p.x-w*.12,0,w*.24,p.y+20);if(p.g===HID){cx.globalCompositeOperation='source-over';cx.globalAlpha=a*.9;taeguk(cx,p.x,p.y-10,22+k*30,p.t*6)}cx.restore()}
 G.pil=G.pil.filter(p=>p.t<.9)}
function cutin(k,n){if(M.lowfx){banner(U[k]?U[k].n+' '+n:n,'#ff9a56');return}
 // 궁극기가 겹치면: 큰 컷인은 2.2초에 한 번만, 나머지는 위쪽 작은 이름표로 (화면 가림 방지)
 const busy=G.cutin||G.ult||(T-(G.lastCut==null?-9:G.lastCut))<2.2;
 if(busy){G.minis=(G.minis||[]).filter(q=>q.k!==k);G.minis.unshift({k,n,t:0});if(G.minis.length>3)G.minis.length=3;return}
 G.cutin={k,n,t:0};G.lastCut=T;G.flash=Math.max(G.flash||0,.25)}
function drawMinis(dt){const L=G.minis;if(!L||!L.length)return;L.forEach(q=>q.t+=dt);G.minis=L.filter(q=>q.t<1.6);
 G.minis.forEach((q,i)=>{const u=U[q.k];if(!u)return;const k=q.t<.15?q.t/.15:q.t>1.3?(1.6-q.t)/.3:1,x=-170*(1-Math.min(1,q.t/.15))+6,y=66+i*34,col=u.g>LEG?'hsl('+((T*200)%360)+',90%,60%)':GC[u.g];
  cx.save();cx.globalAlpha=Math.max(0,k);rr(x,y,178,30,15);cx.fillStyle='rgba(44,24,16,.78)';cx.fill();cx.lineWidth=2;cx.strokeStyle=col;cx.stroke();
  const uc=IM['uc_'+q.k];cx.save();cx.beginPath();cx.arc(x+15,y+15,13,0,7);cx.fillStyle='#fff6e6';cx.fill();cx.clip();if(uc&&uc.width)cx.drawImage(uc,x+1,y+1,28,28);else{const im=IM['us_'+q.k];if(im&&im.width)cx.drawImage(im,0,0,im.width/4,im.height/2,x+1,y+1,28,28)}cx.restore();
  label(q.n+'!',x+34,y+15,13,'#fff','left',0);cx.restore()});cx.globalAlpha=1}
function bigSk(img,list){(list||[]).slice(0,3).forEach((o,k)=>{const[a,b]=ppos(o.p);fx(a,b-10,img,80,.7)})}
function skPop(img,x,y,sz,rot,list,small){if(!list||!list.length){G.fx.push({x,y,img,sz:Math.min(sz,110),t:0,d:.8,vy:0,rot:rot||0});return}list.slice(0,3).forEach(o=>{const[a,b]=ppos(o.p);G.fx.push({x:a,y:b-10,img:small||img,sz:80,t:0,d:.7,vy:0,rot:rot?rot*1.5:0})})}
function fxAnim(x,y,img,cols,rows,n,w,h,dur,ay,f0){G.anims=G.anims||[];G.anims.push({x,y,img,cols,rows,n,w,h,d:dur,t:0,ay:ay==null?.5:ay,f0:f0||0})}
function drawAnims(dt){const A=G.anims;if(!A||!A.length)return;for(const a of A){a.t+=dt;const im=IM[a.img];if(!im||!im.width)continue;const f=a.f0+Math.min(a.n-1,Math.floor(a.t/a.d*a.n)),cw=im.width/a.cols,ch=im.height/a.rows;
 const ab=globalThis.NyamAdaptiveCombat?.beginBillboard?.(a.x,a.y);try{cx.globalAlpha=a.t>a.d*.85?Math.max(0,(a.d-a.t)/(a.d*.15)):1;cx.drawImage(im,(f%a.cols)*cw,Math.floor(f/a.cols)*ch,cw,ch,a.x-a.w/2,a.y-a.h*a.ay,a.w,a.h);cx.globalAlpha=1}finally{globalThis.NyamAdaptiveCombat?.endBillboard?.(ab)}}G.anims=A.filter(a=>a.t<a.d)}
function fx(x,y,img,sz,dur,vy,cell){if(G.fx.length>90)G.fx.shift();G.fx.push({x,y,img,sz:sz||30,t:0,d:dur||.4,vy:vy||0,cell})}
// ---------- 알림 통합 (v105): 한 번에 하나만, 중요도 순 대기열, 같은 문구는 합침, 위쪽 길 위에 표시해 유닛을 가리지 않음 ----------
// 중요도 1=안내(toast) 2=알림(banner) 3=성장 이정표
function notify(s,o){if(!G)return;s=String(s);const p=o.p||1;G.nq=G.nq||[];
 if(M.watch&&p<2)return;                                        // 감상 모드: 안내는 숨김
 if(o.key){const ex=(G.ncur&&G.ncur.key===o.key)?G.ncur:G.nq.find(q=>q.key===o.key);if(ex){ex.n=(ex.n||1)+1;ex.s=o.group?o.group(ex.n,s):s;ex.t=Math.max(ex.t,o.d);return}} // 같은 종류는 한 줄로 합침 (v105)
 const cur=G.ncur;if(cur&&cur.s===s){cur.t=Math.max(cur.t,o.d);return}if(G.nq.some(q=>q.s===s))return;
 const it={s,p,c:o.c||'#fff',t:o.d,d:o.d,at:T,key:o.key,n:1};
 if(cur&&p>cur.p){if(cur.t>.5)G.nq.unshift(cur);G.ncur=it}else if(!cur)G.ncur=it;else{G.nq.push(it);G.nq.sort((a,b)=>b.p-a.p||a.at-b.at);if(G.nq.length>4)G.nq.length=4}}
function toast(s,d){notify(s,{p:1,d:Math.min(2.2,d||1.6)})}
function banner(s,c){notify(s,{p:2,d:1.6,c})}
function milestone(s){notify(s,{p:3,d:2.2,c:'#ffd23f'});if(G&&!M.lowfx)G.flash=Math.max(G.flash||0,.15)}
function notifyTick(dt){const c=G.ncur;if(!c){if(G.nq&&G.nq.length){G.nq=G.nq.filter(q=>q.p>1||T-q.at<4);G.ncur=G.nq.shift()||null}return}
 c.t-=dt*(G.nq&&G.nq.length?1.6:1);if(c.t<=0)G.ncur=null}
// ── 공통 궁극기 등장·퇴장 연출 연결부 (v105) ──
// Codex 시험 연출을 유닛별로 붙일 자리. regUltPres('u23',{dur:1.4,enter(p){},draw(cx,p,k){},exit(p){}}) 형태로 등록.
// 판정과 분리: 실제 시계(performance.now)로만 진행하고 VR만 씀, 게임 값(G.mons·G.cells·코인)은 건드리지 않음.
// 등록된 것이 없으면 아무것도 하지 않아 크라켄 등 지금 연출은 그대로.
const ULT_PRES={};function regUltPres(k,def){ULT_PRES[k]=def}
function ultPresent(k,ctx){const d=ULT_PRES[k]||ULT_PRES['*'];if(!d||M.lowfx||!G)return;G.presQ=G.presQ||[];if(G.presQ.length>=3)G.presQ.shift();const p={k,d,ctx,t0:performance.now(),dur:(d.dur||1.2)*1000,st:0};G.presQ.push(p)}
// ── 궁극기 타격 강림 연출 (v105c): 유닛별 등록식. 타격 시각·대상·피해·링·흔들림·소리는 원래 코드 그대로, 원화 등장·퇴장 그림만 바꿈 ──
// regUltHit(유닛, {img, mode:'water'|'rift', size, palette}) — 등록된 유닛만 적용. 다른 신수는 화면 검수 후 등록(팔레트: azure·chili·whiteTiger·yellowDragon 준비됨)
// 전체 궁극기 리마스터 장식 (v105c, Codex 궁극기 리마스터): 유닛·실제 스킬(k/e/n)이 매핑과 맞을 때만 속성별 전조·퇴장 장식을 깔고, 원래 피해·타격·충격파·소리·원화는 그대로
// 매핑 대조: 이름까지 같은 경로 → 같은 이벤트 → (v101 이후 바뀐 2번째 필살기는) 같은 유닛 필살기 장식으로 대체
// v105c Codex 그래픽 1차: 실험판에서만(AOVR에 등록된 파일만) 불러 씀. 공개판은 파일이 없어 그대로
function gxOK(n){return !!(window.AOVR&&AOVR['a/'+n+'.webp'])}
function gxIm(n){if(!gxOK(n))return null;const i=IMRAW[n]||lazyLoad(n);return i.complete&&i.naturalWidth?i:null}
const ELEM_OF={};function uElem(k){if(ELEM_OF[k]===undefined){const r=window.UltimateRegistry&&UltimateRegistry.units.find(x=>x.id===k);ELEM_OF[k]=r?r.family:null}return ELEM_OF[k]}
// 몬스터 효과 시트(피격·처치·보스 등장·보호막 파열): 판정·위치·시간은 그대로, 그림만 얹음. 4×2칸 192px
const MVFX_CFG={on:true,skip:['defeat'],max:10,lowMax:4,hitGap:.22,dur:{hit:.28,defeat:.42,boss_gate:.9,shield_break:.45}};
function monVfx(t,x,y,sz){if(!MVFX_CFG.on||!G||MVFX_CFG.skip.includes(t))return;const low=!!M.lowfx||gfxLv()<=1;if(low&&t==='hit')return;if(!gxOK('vfx_mon_'+t))return;G.mvfx=G.mvfx||[];if(G.mvfx.length>=(low?MVFX_CFG.lowMax:MVFX_CFG.max)){if(t==='hit')return;G.mvfx.shift()}G.mvfx.push({t,x,y,sz,s:performance.now()/1000})}
function drawMonVfx(){if(!G)return;if(G.boss&&G._bseen!==G.boss){G._bseen=G.boss;const[x,y]=ppos(G.boss.p);monVfx('boss_gate',x,y-20,190)}if(!G.mvfx||!G.mvfx.length)return;const now=performance.now()/1000;
 G.mvfx=G.mvfx.filter(e=>{const d=MVFX_CFG.dur[e.t],k=(now-e.s)/d;if(k>=1)return false;const im=gxIm('vfx_mon_'+e.t);if(!im)return k<1;const f=Math.min(7,Math.floor(k*8));cx.save();cx.globalAlpha=k>.8?(1-k)/.2:1;cx.globalCompositeOperation=e.t==='defeat'?'source-over':'lighter';cx.drawImage(im,(f%4)*192,Math.floor(f/4)*192,192,192,e.x-e.sz/2,e.y-e.sz/2,e.sz,e.sz);cx.restore();return true})}
// v105e: Codex 전용 장식 6종(ult_six) 레이어가 기존 장식 레이어를 대신함(병행 금지). 59경로는 기존 enqueue, 6경로(심판·축복)는 실제 판정 대상 좌표로 cast. 시계는 전투 시간 G.ct
let ULT_LAYER=null;function ultLayer(){if(ULT_LAYER===null){if(window.UltimateSix&&window.UltimateSixRegistry&&window.UltimateRegistry&&window.UltimateRemaster){const reg=UltimateSixRegistry.apply(UltimateRegistry),S=UltimateSix.createLayer(reg,UltimateRemaster,p=>{const n=String(p).split('/').pop().replace(/\.(webp|png|svg)$/,'');return gxIm(n)});
  ULT_LAYER={six:S,lookup:(k,s)=>S.lookup(k,s),enqueue:(r,p,now,low)=>S.enqueue(r,p,now,low),drawBackground:(c,now,low)=>S.drawBackground(c,now,low,id=>{const i=+id;const cc=G&&G.cells[i];if(!cc)return null;const[x,y]=cellC(i);return{x,y}}),clear:()=>S.clear()}}
 else ULT_LAYER=(window.createUnitUltimateLayer&&window.UltimateRegistry&&window.UltimateRemaster)?createUnitUltimateLayer():false}return ULT_LAYER}
function ultSix(k,s,payload){if(!ULT_CFG.deco)return;const L=ultLayer();if(!L||!L.six)return;const r=L.lookup(k,s);if(!r||!r.motif)return;const now=G.ct||0;G.sixN=(G.sixN||0)+1;L.six.cast(r,Object.assign({id:'c'+G.sixN,at:now},payload),now,!!M.lowfx||gfxLv()<=1)}
function ultDecoCast(k,s,x,y){if(!ULT_CFG.deco||!s)return;if(s.e==='sig'&&ULT_HIT[k])return;const L=ultLayer();if(!L)return;let r=L.lookup(k,s);if(r&&r.motif)return;if(!r){const rs=UltimateRegistry.units.filter(x=>x.id===k).flatMap(x=>x.routes);r=rs.find(x=>x.event===s.e&&x.kind===s.k&&x.name===s.n)||rs.find(x=>x.event===s.e&&x.kind===s.k)||(s.k==='ult'&&rs.find(x=>x.kind==='ult'))||null}if(!r||r.integration!=='decorations-only')return;const now=L.six?(G.ct||0):performance.now()/1000;
 G.ultDecoN=(G.ultDecoN||0)+(L.enqueue(r,{x,y,visualStart:now,visualDuration:ULT_CFG.decoDur,size:ULT_CFG.decoSize},now,!!M.lowfx||gfxLv()<=1)?1:0)}
function drawUltDeco(){const L=ultLayer();if(L&&G)L.drawBackground(cx,L.six?(G.ct||0):performance.now()/1000,!!M.lowfx||gfxLv()<=1)}
const ULT_HIT={},UHQ_MAX=12;function regUltHit(k,def){ULT_HIT[k]=def}
// u45 uses body layers and four target impacts.
function ultHitQueue(k,o,gameDelay){const d=ULT_HIT[k];if(!d||!window.UltimateFX||!G)return false;const im=IM[d.img];if(!im||!im.width)return false;
 G.uhq=G.uhq||[];if(G.uhq.length>=((M.lowfx||gfxLv()<=1)?4:UHQ_MAX))return false;            // 넘치면 그 타격은 기존 연출
 const now=performance.now()/1000,last={x:0,y:0};const anchor=()=>{if(o&&o.hp>0||!last.x){const[a,b]=ppos(o.p);last.x=a;last.y=b-10}return last};anchor();
 G.uhq.push({image:im,hitAt:now+gameDelay/Math.max(1,speed),anchor,mode:d.mode,size:d.size,palette:UltimateFX.profiles[d.palette]||UltimateFX.profiles.kraken});return true}
function drawUltHits(){if(!G||!G.uhq||!G.uhq.length||!window.UltimateFX)return;const F=UltimateFX,now=performance.now()/1000,low=!!M.lowfx||gfxLv()<=1;
 for(let i=0;i<G.uhq.length;){const ev=G.uhq[i],el=now-ev.hitAt;if(el>=F.timing.core+F.timing.tail){G.uhq.splice(i,1);continue}
  if(el>=-F.timing.lead){const p=ev.anchor();cx.save();try{F.draw(cx,{image:ev.image,x:p.x,y:p.y,elapsed:el,mode:ev.mode,size:ev.size,low,palette:ev.palette})}catch(e){}cx.restore()}i++}}
function drawUltPres(){drawUltHits();if(!G||!G.presQ||!G.presQ.length)return;const now=performance.now();
 G.presQ=G.presQ.filter(p=>{const k=Math.min(1,(now-p.t0)/p.dur);let ok=true;cx.save();try{if(!p.st){p.st=1;p.d.enter&&p.d.enter(p)}p.d.draw&&p.d.draw(cx,p,k);if(k>=1){p.d.exit&&p.d.exit(p);ok=false}}catch(e){ok=false}finally{cx.restore()}return ok})}
function drawNotify(){const c=G.ncur;if(!c)return;const k=Math.min(1,c.t*3,(c.d-c.t)*6+.2);const sz=c.p===1?14:c.p===2?16:17,y=88;
 cx.save();cx.globalAlpha=Math.max(0,k);cx.font=sz+'px Jua';const w=Math.min(388,cx.measureText(c.s).width+40),h=c.p===1?30:36;
 rr(200-w/2,y-h/2,w,h,h/2);cx.fillStyle=c.p===3?'rgba(120,60,10,.9)':'rgba(86,56,44,.86)';cx.fill();if(c.p>=2){cx.lineWidth=2;cx.strokeStyle=c.p===3?'#ffd23f':'rgba(255,255,255,.5)';cx.stroke()}
 label(c.s,200,y,sz,c.p===1?'#fff':c.c,'center',0);cx.restore();cx.globalAlpha=1}
function fmt(n){n=Math.floor(n);if(n<1e4)return String(n);const u=['K','M','B','T','aa','ab','ac','ad'];let i=-1;while(n>=1e3&&i<u.length-1){n/=1e3;i++}return(n<100?n.toFixed(1):Math.round(n))+u[i]}

/* ---------- 버프 계산 ---------- */
// ---------- 전투력 · 도감 조합 보너스 ----------
const PMUL=[1,1.35,1.8,2.5,3.5,5,7,10,14];
function cardPower(k){const u=U[k];return Math.round(u.dmg*u.rate*lvMul(k)*PMUL[u.g]*(u.sp==='multi'||u.sp==='aoe'||u.sp==='chain'?1.25:1)*4)}
function cbHave(c){return c.need.filter(k=>M.un.includes(k))}
function cbAvgLv(c){const h=cbHave(c).map(k=>ulv(k)).sort((a,b)=>b-a).slice(0,c.min||c.need.length);return h.length?h.reduce((a,b)=>a+b,0)/h.length:1}
function cbRate(c){return .2*(1+.5*(cbAvgLv(c)-1))}
function colCombos(){return COMBOS.filter(c=>cbHave(c).length>=(c.min||c.need.length))}
function ownLvBonus(){const own=M.un.filter(k=>U[k]);return own.reduce((a,k)=>a+(ulv(k)-1),0)*.004+own.length*.001}
function colBonus(){const B={gd:ownLvBonus()+skinOwnN()*SKIN_B};colCombos().forEach(c=>{const r=cbRate(c);for(const k in c.b)B[k]=(B[k]||0)+c.b[k]*r});return B}
function totalPower(){const own=M.un.filter(k=>U[k]);const cb=colBonus();{const gb=gearBonus();for(const k in gb)cb[k]=(cb[k]||0)+gb[k]}const base=own.reduce((a,k)=>a+cardPower(k),0);return Math.round(base*(1+(cb.gd||0)+(cb.gs||0)+(cb.crit||0)+(cb.boss||0)*.5+(cb.mana||0)*.5+(cb.air||0)*.3+(cb.slow||0)+(cb.coin||0)*.05)*(1+eqv('atk')+eqv('spd')+eqv('crit')+eqv('boss')*.5+heroPowF())+M.un.length*50)}
// v105 전투력: 캐릭터 능력치(친구 공격력·공속·치명타)와 캐릭터 공격·무기도 전투에서 쓰는 방식 그대로 반영. 능력치 0·무기 평범이면 예전 값과 같음
function heroPowF(){return hval('atk')+hval('spd')+hval('crit')+.2*((1+eqv('hatk')+hval('hatk'))*((typeof WMUL!=='undefined'&&WMUL[wgr()])||1)-1)}
// 강화 전후 전투력 차이: 저장 값에 변경을 잠깐 적용해 계산한 뒤 그대로 되돌림 (저장하지 않음)
function powDelta(mut){const real=M,p0=totalPower();let p1=p0;M=JSON.parse(JSON.stringify(real));eqDirty();
 try{mut(M);eqDirty();p1=totalPower()}catch(e){}finally{M=real;eqDirty()}return{p0,p1,d:p1-p0}}
function pdH(r){if(!r||!r.d)return'';const pc=r.p0?r.d/r.p0*100:0;return`<em class="pdl ${r.d>0?'up':'dn'}">${r.d>0?'▲':'▼'} 전투력 ${r.d>0?'+':''}${fmt(r.d)}${Math.abs(pc)>=.1?` (${pc>0?'+':''}${pc.toFixed(pc<1&&pc>-1?2:1)}%)`:''}</em>`}
function calcBuffs(){
 const B={dmg:Array(NC()).fill(0),spd:Array(NC()).fill(0),gd:decoV('dmg'),gs:decoV('spd'),slow:0,boss:decoV('boss'),disc:decoV('discount'),coin:0,reveal:false,mm:false,gem:false,bstun:false,syn:{},crit:.05+decoV('crit'),mana:decoV('mana')};
 const ids={};G.cells.forEach((c,i)=>{if(!c)return;const u=U[c.k];(ids[u.t]=ids[u.t]||new Set()).add(c.k);
  if(u.pas==='auraSpd')adj(i).forEach(j=>B.spd[j]+=u.pv);if(u.pas==='auraDmg')adj(i).forEach(j=>B.dmg[j]+=u.pv);
  if(u.pas==='gDmg')B.gd+=u.pv;if(u.pas==='gCrit')B.crit+=u.pv;if(u.pas==='gSpd')B.gs+=u.pv;if(u.pas==='gSlow')B.slow+=u.pv;if(u.pas==='bossDmg')B.boss+=u.pv;if(u.pas==='discount')B.disc+=u.pv;if(u.pas==='coinKill')B.coin+=u.pv;
  if(u.pas==='reveal')B.reveal=true;if(u.pas==='mergeMana')B.mm=true;if(u.pas==='gem')B.gem=true;if(u.pas==='bossStun')B.bstun=true;
  for(const s of u.sks)if(s.k==='aura'){if(s.e==='aboss')B.boss+=s.p;if(s.e==='aatk')B.gd+=s.p;if(s.e==='aslow')B.slow+=s.p;if(s.e==='aspd')B.gs+=s.p}});
 B.air=0;{const ids=new Set(G.cells.filter(c=>c).map(c=>c.k));G.cmbOn=G.cmbOn||{};for(const c of COMBOS){const n=c.need.filter(k=>ids.has(k)).length,on=n>=(c.min||c.need.length);if(on){for(const k in c.b)B[k]=(B[k]||0)+c.b[k];if(!G.cmbOn[c.id]){G.cmbOn[c.id]=1;M.cbFound=M.cbFound||{};if(!M.cbFound[c.id]){M.cbFound[c.id]=1;M.gem+=5;saveMeta();banner('히든 조합 발견! '+c.n+' · 보석 +5','#ffd23f')}else{G.cmbSeen=G.cmbSeen||{};if(!G.cmbSeen[c.id]){G.cmbSeen[c.id]=1;banner('조합 '+c.n+'! '+c.d,'#ffd23f')}else toast('조합 '+c.n+' 다시 켜짐',1)}SFX.win()}}else G.cmbOn[c.id]=0}}
 {const cb=colBonus();for(const k in cb)B[k]=(B[k]||0)+cb[k]}{const gb=gearBonus();for(const k in gb)B[k]=(B[k]||0)+gb[k]}
 B.gs+=(G.msSpd||0)+themeV('spd');B.gd+=themeV('dmg');B.mana+=themeV('mana');
 for(const t in TAGS){const n=ids[t]?ids[t].size:0,th=TAGS[t].th;let l=0;th.forEach((v,i)=>{if(n>=v)l=i+1});B.syn[t]={n,l,v:l?TAGS[t].v[l-1]:0}}
 B.gd+=B.syn.fruit.v+hval('atk')+eqv('atk');B.gs+=B.syn.mecha.v+hval('spd')+eqv('spd');B.crit+=hval('crit')+eqv('crit');B.boss=(B.boss||0)+eqv('boss');B.crit+=B.syn.wild.v;B.mana+=B.syn.magic.v;B.disc=Math.min(.6,B.disc);B.slow=Math.min(.4,B.slow);
 G.B=B;
}
const grpOf=g=>g<=1?0:g<=3?1:2;
const upgMul=g=>{const lv=G&&Array.isArray(G.upg)?G.upg[grpOf(g)]:0;const m=Number.isSafeInteger(lv)&&lv>=0?Math.pow(1.1,lv):1;return Number.isFinite(m)?m:1};
const upgCost=i=>Math.round([30,80,200][i]*Math.pow(1.13,G.upg[i]));
function unitDmg(i){const c=G.cells[i],u=U[c.k];return (1+growNow())*(c.awk>0?AWK(c.k).dm:1)*DM('um')*(c.st>1?1.8:1)*u.dmg*lvMul(c.k)*upgMul(u.g)*(1+G.B.dmg[i]+G.B.gd+(G.buffT>0?G.buffV:0)+(G.hbuffT>0?(G.hbuffV||.15):0))}
function unitRate(i){const c=G.cells[i],u=U[c.k];return (c.awk>0?AWK(c.k).sp:1)*(c.st>1?1.12:1)*u.rate*(1+G.B.spd[i]+G.B.gs+(G.buffT>0?G.buffV:0))*(c.web>0?.6:1)}
const sumCost=()=>Math.round(G.cost*(1-G.B.disc));
const sellVal=g=>[8,20,40,80,200,500,1200,900][g];

/* ---------- 덱·소환·합성 ---------- */
function deckOf(g){return supplyDeck(g).filter(k=>k!=='u65')}function supplyDeck(g){if(!G||G.mode!=='tower')return UD.filter(u=>u.g===g&&g<HID&&M.un.includes(u.id)).map(u=>u.id);return g<=LEG?(M.deck[g]||[]).filter(id=>M.un.includes(id)):UD.filter(u=>u.g===g&&M.un.includes(u.id)).map(u=>u.id)}
function pickDeck(g){if(!deckOf(g).length&&g>=3)unlockFirst(g);let d=deckOf(g);while(!d.length&&g>0){g--;d=deckOf(g)}if(!d.length)d=UD.filter(u=>u.g===g&&g<LEG).map(u=>u.id);return d[Math.floor(GR()*d.length)]}
// 판이 꽉 차고 합칠 짝도 없으면: 가장 약한(등급·별 낮은) 짝 없는 유닛을 팔아 자리를 만들어요
// 한 번 누르면: 합칠 짝이 있으면 먼저 합성·정렬 → 코인 되면 소환 (꽉 차면 가장 싸고 약한 친구부터 정리)
function battlePower(){if(!G.B)return 0;let s=0;G.cells.forEach((c,i)=>{if(c)s+=unitDmg(i)*(1+(G.B.gs||0)+(G.B.spd[i]||0))});return Math.round(s*(1+(G.B.crit||0))*(1+hval('hatk')*.15)*2)}
function autoTick(dt){if(!G.auto||G.mode==='tower')return;G.autoT=(G.autoT||0)-dt;if(G.autoT>0)return;G.autoT=.35;
 {const fa=forgeAuto();if(fa==='stop'||fa===true)return}
 if(mergeCount()||G.coins>=sumCost())smartSum()}
function smartSum(){const had=mergeCount();if(had)mergeAll(true);if(G.coins>=sumCost())summon();else if(!had){toast('코인 모으는 중 · 간식을 합치면 코인이 나와요',1.4)}}
function freeSlot(){let best=-1,bv=1e9;G.cells.forEach((c,i)=>{if(!c||c.lock)return;const g=U[c.k].g;if(g>2)return;const v=g*10+(c.st||1);if(v<bv){bv=v;best=i}});if(best<0)return-1;const c=G.cells[best],u=U[c.k],val=sellVal(u.g);G.cells[best]=null;G.coins+=val;const[x,y]=cellC(best);fx(x,y,'fx_puff',70,.5);txt(x,y-30,u.n+' 정리 +'+val,'#ff9a56',14,1.2);notify('자리가 꽉 차서 '+u.n+'을(를) 팔고 소환했어요',{p:1,d:1.6,key:'fullsell',group:n=>'자리가 꽉 차서 '+n+'마리를 팔고 소환했어요'});return best}
function emptyCell(){const m=occMap(),e=[];for(let i=0;i<NC();i++)if(m[i]<0)e.push(i);return e.length?e[Math.floor(GR()*e.length)]:-1}
function summon(){
 if(G.coins<sumCost()){toast('코인이 모자라요');SFX.warn();return}
 let i=emptyCell();if(i<0){if(mergeCount()){mergeAll(true);i=emptyCell()}if(i<0){i=freeSlot();if(i<0){toast('자리가 꽉 찼어요 · 유닛을 눌러 팔거나 조합으로 비워요');SFX.warn();return}}}
 G.coins-=sumCost();G.cost=Math.min(600,G.cost+4);G.nsum++;G.st.summons++;
 const NP=SUMMON_P.length-1;let r=GR()*100,g=0;for(let k=NP;k>=0;k--){let acc=0;for(let j=k;j<=NP;j++)acc+=SUMMON_P[j];if(r<acc&&k>0){g=k;break}}
 if(g===LEG+1&&!deckOf(LEG+1).length)g=LEG;if(g===LEG&&!deckOf(LEG).length)g=LEG-1;
 const k=forgePick(g)||pickDeck(g);putUnit(i,k);SFX.sum(g);
 const[x,y]=cellC(i);if(g>=2)txt(x,y-40,g>LEG?'기적의 신수!!':g===LEG?'초대박 전설!':g===3?'영웅 등장!':'럭키!',GC[g],g>=3?22:18,1.4);
 if(g>=3){G.flash=.4;fx(x,y,'fx_firework',110,.8)}
}
function putUnit(i,k,quiet){if(i<0)return -1;{const[sw,sh]=shapeOf(k);if(sw*sh>1){const sp=findSpan(sw,sh,i);if(!sp){waitPush(k,1,quiet);return -1}i=sp.i;var _sw=sp.w,_sh=sp.h}else if(ownerAt(i)>=0&&ownerAt(i)!==i){const e=emptyCell();if(e<0){waitPush(k,1,quiet);return -1}i=e}}if(G&&U[k]&&U[k].g>=5&&!G.firstMyth&&!G.bench){G.firstMyth=1;later(()=>milestone('이번 판 첫 신수! '+U[k].n),900)}if(U[k]&&U[k].g>=5&&G&&!quiet){G.seenCut=G.seenCut||{};if(!G.seenCut[k]){G.seenCut[k]=1;setTimeout(()=>G&&cutin(k,'강림!'),50)}later(()=>G&&G.cells[i]&&G.cells[i].k===k&&landImpact(i,k),G.seenCut[k]===1?650:120);G.seenCut[k]=2}BattleArt.touch(k);G.cells[i]={k,cd:GR()*.5,at:0,dir:'f',flip:false,dis:0,web:0,born:.5,mana:0};if(typeof _sw!=='undefined'&&_sw){G.cells[i].w=_sw;G.cells[i].h=_sh}const[x,y]=cellC(i);fx(x,y,'fx_spark',60,.5);fx(x,y-10,'fx_star',36,.6,-40);if(!M.seenU)M.seenU={};M.seenU[k]=1;return i}
function mergeAt(from,to,source){
 const a0=G.cells[from],g0=U[a0.k].g;if(g0+1>=3&&!deckOf(g0+1).length){toast(g0+1>=LEG?'전설 카드가 아직 없어요 · 선물함이나 뽑기에서 전설을 먼저 얻어요':GN[g0+1]+' 카드가 없어요 · 뽑기에서 얻어요',2.6);SFX.warn();return}
 const a=G.cells[from],g=U[a.k].g;G.cells[from]=null;if(source==='drag')G.st.merges++;const[x,y]=cellC(to);
 if(GR()<MERGE_OK[g]){const k=pickDeck(g+1);putUnit(to,k);SFX.merge();fx(x,y,'fx_firework',80,.6);txt(x,y-42,GN[g+1]+' '+U[k].n,GC[g+1],17,1.2)}
 else{const k=pickDeck(g);putUnit(to,k);SFX.fail();txt(x,y-42,'아쉬워요! 다시 '+GN[g],'#ffa66b',16,1.2);fx(x,y,'fx_puff',60,.5)}
}
function canCraft(r){if(!recipeOK(r))return null;if(G.coins<r.c)return null;const used=[];for(const n of r.need){let i=G.cells.findIndex((c,j)=>c&&c.k===n&&!c.lock&&!used.includes(j));if(i<0)i=G.cells.findIndex((c,j)=>c&&c.k===n&&!used.includes(j));if(i<0)return null;used.push(i)}return used} // 잠기지 않은 재료부터(v105d)
function craftLockUse(r){const u=canCraft(r);return u?u.filter(i=>G.cells[i]&&G.cells[i].lock).map(i=>G.cells[i].k):[]}
// 원클릭 공통 검증(v105d): 계획(실제 판 복사본에서 모의) → 확인이 필요한지 판단 → 실행 때 칸마다 다시 검증(자동 조합과 같은 canCraftFree·craftFree 재사용)
// 잠금 유닛·목표 조합 재료는 제외, 코인 부족은 계획 단계에서 제외, 신수 이상 재료를 쓰면 미리 보여 주고 확인, 중복 실행 막기, 중간에 막히면 그때까지만(각 조합은 한 번에 끝나므로 유닛·코인 손실 없음)
const OC_CFG={rareG:5,costPct:.5,maxSteps:20};
function goalChain(){const gr=goalRecipe(),out=new Set();if(!gr)return out;const walk=(rec,d)=>{out.add(rec.k);if(d>=3)return;const used=[];rec.need.forEach(n=>{const i=_have(n,used);if(i>=0){used.push(i);return}if(U[n].g>=5){const s=RECIPES.find(x=>x.k===n);if(s)walk(s,d+1)}})};walk(gr,0);return out} // 목표와 그 아래 신수 조합(목표 재료를 써도 되는 조합)
function ocCraftPlan(){const cs=G.cells.map(c=>c&&{k:c.k,lock:!!c.lock}),av=goalRecipe()?goalScan().used:[],gr=goalRecipe();let coins=G.coins;const steps=[],rare=[];
 const can=(r,avd)=>{if(!recipeOK(r)||r.hid&&!M.found.includes(r.k)||coins<r.c)return null;const used=[];for(const n of r.need){const i=cs.findIndex((c,j)=>c&&c.k===n&&!c.lock&&!used.includes(j)&&!(avd&&avd.includes(j)));if(i<0)return null;used.push(i)}return used};
 const ch=goalChain();for(let s=0;s<OC_CFG.maxSteps;s++){let r=null,u=null;if(gr&&(u=can(gr,null)))r=gr;else{const L=RECIPES.filter(x=>!x.hid||ch.has(x.k)).sort((a,b)=>ch.has(b.k)-ch.has(a.k)||U[b.k].g-U[a.k].g);for(const x of L){u=can(x,ch.has(x.k)?null:av);if(u){r=x;break}}}if(!r)break;
  u.forEach(i=>{if(U[cs[i].k].g>=(M.ocRare||OC_CFG.rareG))rare.push(cs[i].k);cs[i]=null});cs[u[0]]={k:r.k,lock:false};coins-=r.c;steps.push({k:r.k,c:r.c,goal:ch.has(r.k)})}
 const cost=G.coins-coins;return{steps,rare,cost,confirm:rare.length>0}} // v105e: 코인(판 재화)은 확인 없이, 신수 이상 재료를 쓸 때만 확인
function ocCraftRun(plan){if(G.ocBusy)return{done:0,stop:false};G.ocBusy=1;let done=0,stop=false;try{for(const st of plan.steps){const r=RECIPES.find(x=>x.k===st.k);const av=goalChain().has(st.k)?null:craftAvoid();if(!r||!craftFree(r,av)){stop=true;break}done++}}finally{G.ocBusy=0}return{done,stop}}
function craft(r){const u=canCraft(r);if(!u)return;G.coins-=r.c;if(!M.un.includes(r.k)){M.un.push(r.k);saveMeta()}u.forEach(i=>G.cells[i]=null);putUnit(u[0],r.k);SFX.craftOk();const[x,y]=cellC(u[0]);fx(x,y,'fx_firework',120,.9);
 if(r.hid&&!M.found.includes(r.k)){M.found.push(r.k);if(!M.un.includes(r.k))M.un.push(r.k);saveMeta();banner('히든 유닛 발견! '+U[r.k].n,GC[HID])}else banner(GN[U[r.k].g]+' '+U[r.k].n+' 탄생!',GC[U[r.k].g]);G.flash=.6}
// 개천 카드 얻는 길 후보 B (v105b 실험, 등급은 UNLOCK_CFG): 재료 카드를 모두 가지고 있으면 카드 없이도 판에서 조합 가능 → 처음 만들면 카드를 얻음(craft가 이미 M.un에 넣음)
const recipeOK=r=>!!r&&r.k!=='u65'&&(r.hid?true:M.un.includes(r.k)||((UNLOCK_CFG.craftUnlock||[]).includes(U[r.k].g)&&r.need.every(n=>M.un.includes(n))));

/* ---------- 전투 ---------- */
function targetable(m){if(m.hp<=0)return false;if(m.inv>0&&!(m.digging&&G.B.reveal))return false;if(m.hid>0&&!G.B.reveal)return false;return true}
function findTarget(x,y,u){let b=null,bd=u.rng*u.rng,best=-1;
 for(const m of G.mons){if(!targetable(m)&&!(u.sp==='under'&&m.digging))continue;const[mx,my]=ppos(m.p);const d=(mx-x)**2+(my-y)**2;if(d>bd)continue;
  if(u.sp==='snipe'){if(m.hp>best){best=m.hp;b=m}}else{bd=d;b=m}}return b}
function unitTick(dt){
 G.cells.forEach((c,i)=>{if(!c)return;c.born=Math.max(0,c.born-dt);c.at=Math.max(0,c.at-dt);c.dis=Math.max(0,c.dis-dt);c.web=Math.max(0,c.web-dt);sigTick(c,i,dt);if(c.awkV>0)c.awkV-=dt;if(c.awk>0){c.awk-=dt;if(c.k==='u23'&&Math.floor(c.awk*2)!==Math.floor((c.awk+dt)*2)){const[ax,ay]=cellC(i);G.mons.forEach(m=>{if(m.hp<=0)return;const[mx,my]=ppos(m.p);if(Math.hypot(mx-ax,my-ay)<130){m.burn=Math.max(m.burn||0,2);m.bdm=Math.max(m.bdm||0,unitDmg(i)*.4)}})}}
  if(c.dis>0)return;const u=U[c.k];c.cd-=dt*unitRate(i)/u.rate;
  if(c.cd>0)return;const[x,y]=cellC(i);const t=findTarget(x,y,u);if(!t)return;
  c.cd=1/u.rate;c.at=.42;c.ac=(c.ac||0)+1;c.big=c.ac%3===0;c.dust=0;const[tx,ty]=ppos(t.p);const dx=tx-x,dy=ty-y;
  {const L=Math.hypot(dx,dy)||1;c.lx=dx/L;c.ly=dy/L;c.flip=dx<-4?true:dx>4?false:c.flip}
  const dm=unitDmg(i),n=u.sp==='multi'?u.n2:1;
  for(let k=0;k<n;k++){let tg=t;if(k>0){const o=G.mons.filter(targetable);if(o.length)tg=o[Math.floor(GR()*o.length)]}
   const[tx2,ty2]=ppos(tg.p);if(c.k==='u23')P01.launch(c,tx2,ty2);G.shots.push({x,y:y-10,t:tg,tx:tx2,ty:ty2,k:c.k,i,dm,spd:560,sz:u.g>=LEG?34:26,img:UNOP.has(c.k)?null:(u.p||'fx_star')})}
  SFX.shot();
  if(u.hasMana){c.mana=Math.min(100,c.mana+(u.g>=LEG?10:7)*(1+G.B.mana)+(u.sks.find(s=>s.e==='mana')||{p:0}).p*100);if(c.mana>=100){c.mana=0;castNext(i)}}
  {const mp=u.sks.find(s=>s.e==='multi');if(mp&&GR()<mp.p){const o=G.mons.filter(targetable);if(o.length){const tg=o[Math.floor(GR()*o.length)];const[a,b]=ppos(tg.p);G.shots.push({x,y:y-10,t:tg,tx:a,ty:b,k:c.k,i,dm,spd:560,sz:24,img:UNOP.has(c.k)?null:(u.p||'fx_star')})}}}
 });
}
function inArea(x,y,r){return G.mons.filter(o=>{if(!targetable(o))return false;const[ox,oy]=ppos(o.p);return(ox-x)**2+(oy-y)**2<r*r})}
function hitShot(s){
 const u=U[s.k],m=s.t;if(!u)return;const[x,y]=ppos(m.p);let dm=s.dm;
 const hitfx=()=>{if(u.g>=LEG)sparks(x,y,u.g>LEG?'#fcd09d':GC[u.g],u.g>=5?6:3,150,2.5);hitfx0()}; const hitfx0=()=>fx(x,y,UNOP.has(s.k)?'us_'+s.k:'fx_spark',u.r?u.r*1.6:30,.3,0,UNOP.has(s.k)?7:null);
 switch(u.sp){
  case'aoe':inArea(x,y,u.r).forEach(o=>hurt(o,dm,u,s.i));break;
  case'burnAoe':if(s.k==='u23')FoodFX.burst('lava',x,y);inArea(x,y,u.r).forEach(o=>{hurt(o,dm,u,s.i);o.burn=3;o.bdm=dm*.25});break;
  case'pierce':{const sg=ppos(m.p)[2];G.mons.filter(o=>targetable(o)&&ppos(o.p)[2]===sg&&Math.abs(o.p-m.p)<90).forEach(o=>{hurt(o,dm,u,s.i);if(u.push&&!o.boss)o.p-=u.push});break}
  case'chain':{hurt(m,dm,u,s.i);let n=0,last=m;for(const o of G.mons){if(o===m||!targetable(o))continue;const[ox,oy]=ppos(o.p);if((ox-x)**2+(oy-y)**2<90*90){hurt(o,dm*.7,u,s.i);fx(ox,oy,'fx_spark',24,.3);if(++n>=(u.n2||3)-1)break}}break}
  case'pool':hurt(m,dm,u,s.i);G.pools.push({p:m.p,t:3,r:40});break;
  case'poison':inArea(x,y,45).forEach(o=>{hurt(o,dm,u,s.i);o.psn=4;o.pdm=dm*.3});break;
  default:if(!m.inv||u.sp==='under')hurt(m,dm,u,s.i,u.sp==='under');
 }
 if(m.hp>0){
  if(u.sp==='slow'){m.slow=1.4;m.sv=.3}
  if(u.sp==='freeze'&&GR()<u.ch){m.stun=Math.max(m.stun,m.boss?.25:1);m.frz=1}
  if(u.sp==='stun'&&GR()<u.ch)m.stun=Math.max(m.stun,m.boss?.15:.5);
  if(u.sp==='burn'){m.burn=3;m.bdm=dm*.3}
  if(u.sp==='push'&&!m.boss)m.p-=28;
  if(u.sp==='armorBreak')m.ar=4;
  if(u.sp==='under'&&m.digging)m.stun=.6;
 }
 applyProcs(u,m,dm,s.i,x,y);
 hitfx();
}
const SIGF={u32:1,u41:1,u42:1,u43:1,u44:1,u51:1,u54:1,u56:1,u57:1,u59:1,u61:1};
function sigPre(m,dm,u,ci){const c=G.cells[ci];if(!c||!SIGF[u.id])return dm;c.hn=(c.hn||0)+1;
 if(u.id==='u61'){const n=G.mons.filter(o=>o.hp>0&&Math.abs(o.p-m.p)<70).length;dm*=1+Math.min(.5,n*.05)}
 if(u.id==='u57')dm*=1+(c.fe||0)*.02;
 return dm}
function sigHit(o,dm,u,ci){if(!o||o.hp<=0)return;o._sig=1;hurt(o,dm,u,ci);o._sig=0}
function sigPost(m,dm,u,ci){const c=G.cells[ci];if(!c||!SIGF[u.id])return;const[x,y]=ppos(m.p);
 switch(u.id){
  case'u32':if(c.hn%4===0){m.mark=3;txt(x,y-26,'월광 표식','#c8d8ff',11,.7)}break;
  case'u41':if(!m.boss&&GR()<.12){m.p=Math.max(0,m.p-28);txt(x,y-26,'홀림','#ff8fb3',11,.6);fx(x,y-10,'fx_heart',30,.5,-30)}break;
  case'u51':if(c.hn%5===0){m.crys=2;m.stun=Math.max(m.stun||0,m.boss?.3:1);txt(x,y-26,'수정화!','#20d6a0',12,.7);fx(x,y,'sk_u51',50,.4)}break;
  case'u54':m.burn=Math.max(m.burn||0,3);m.bdm=Math.max(m.bdm||0,dm*.25);break;
  case'u56':m.slow=Math.max(m.slow||0,2);m.sv=Math.max(m.sv||0,.3);break;
  case'u44':G.mons.filter(o=>o!==m&&o.hp>0&&Math.abs(o.p-m.p)<50).slice(0,2).forEach(o=>{sigHit(o,dm*.4,u,ci);o.burn=Math.max(o.burn||0,2);o.bdm=Math.max(o.bdm||0,dm*.15)});break;
  case'u59':G.mons.filter(o=>o!==m&&o.hp>0).sort((a,b)=>Math.abs(a.p-m.p)-Math.abs(b.p-m.p)).slice(0,2).forEach(o=>{sigHit(o,dm*.5,u,ci);const[a,b]=ppos(o.p);G.bolts=G.bolts||[];if(!M.lowfx&&G.bolts.length<6)fx(a,b,'fx_bubble',26,.35)});break;
  case'u43':G.mons.filter(o=>o!==m&&o.hp>0&&o.p<m.p&&m.p-o.p<90).slice(0,2).forEach(o=>sigHit(o,dm*.6,u,ci));break;
  case'u42':if(c.hn%7===0){G.bolts=G.bolts||[];G.bolts.push({x,y,t:0,seed:VR()*99});sigHit(m,dm*3,u,ci);txt(x,y-30,'천벌!','#ffe14d',13,.7)}break;
 }}
function sigTick(c,i,dt){const u=U[c.k];c.pt=(c.pt||0)+dt;const[x,y]=cellC(i);
 if(c.k==='u45'){G.mons.forEach(m=>{if(m.hp<=0)return;const[a,b]=ppos(m.p);if(Math.hypot(a-x,b-y)<150){m.slow=Math.max(m.slow||0,.3);m.sv=Math.max(m.sv||0,.25)}})}
 if(c.k==='u47'&&c.pt>=6){c.pt=0;let n=0;G.mons.forEach(m=>{if(m.hp<=0)return;const[a,b]=ppos(m.p);if(Math.hypot(a-x,b-y)<170){m.stun=Math.max(m.stun||0,m.boss?.3:.8);n++}});if(n){ring(x,y,'#8bc34a',150,.5,8);txt(x,y-44,'대지 진동','#8bc34a',13,.8);if(!M.lowfx)G.shake=Math.max(G.shake||0,.15)}}
 if(c.k==='u55'&&c.pt>=12){c.pt=0;const f=G.mons.filter(m=>m.hp>0&&!m.boss).sort((a,b)=>b.p-a.p)[0];if(f){f.p=Math.max(0,f.p-80);const[a,b]=ppos(f.p);fx(a,b,'sk_matcha',70,.5);txt(a,b-26,'등딱지 방벽','#8fd16a',12,.8)}}
 if(c.k==='u65'&&c.pt>=10){c.pt=0;const s=G.mons.filter(m=>m.hp>0).sort((a,b)=>b.hp-a.hp)[0];if(s){const[a,b]=ppos(s.p);fx(a,b-20,'us_u65',90,.5,0,6);sigHit(s,unitDmg(i)*2,u,i);txt(a,b-30,'태양 흑점','#ff8a1a',13,.8)}}
 if(c.k==='u46'&&c.pt>=15){c.pt=0;G.cells.forEach(o=>{if(o&&U[o.k].hasMana)o.mana=Math.min(100,(o.mana||0)+15)});txt(x,y-44,'별의 노래','#8fb8ff',12,.8)}
}
const FXW=['flash','star','twinkle','orb','streak','shock','arc','slash','xslash','smoke','puff','shard_s','shard_m','drop','feather','shard_l'];
function bigFx(x,y,img,sz,d,an,o){const f=Object.assign({x,y,img,sz,t:0,d,vy:0,an:an||'pop',big:1},o||{});
 // 동시에 큰 궁극기가 여러 개면 새 것은 조금 작게, 오래된 것은 빨리 사라지게 (겹쳐서 화면을 덮지 않도록)
 const live=G.fx.filter(q=>q.big&&q.t<q.d*.85);if(live.length>=2){f.sz*=live.length>=3?.75:.85;f.al=.85}if(live.length>=4){const o2=live[0];o2.t=Math.max(o2.t,o2.d*.85)}if(G.fx.length>90)G.fx.shift();G.fx.push(f);return f}
function fxT(n,col){const key='fxw_'+n+col;if(IM[key])return key;const im=IM['fxw_'+n];if(!im||!im.width)return 'fx_spark';const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const q=c.getContext('2d');q.drawImage(im,0,0);q.globalCompositeOperation='source-atop';q.globalAlpha=.78;q.fillStyle=col;q.fillRect(0,0,c.width,c.height);q.globalCompositeOperation='lighter';q.globalAlpha=.4;q.drawImage(im,0,0);IM[key]=c;return key}
function hurt(m,dm,u,ci,force){
 if(m.hp<=0)return;if(ci!=null&&G.cells&&G.cells[ci]){const kk=G.cells[ci].k;G.dmgBy=G.dmgBy||{};G.dmgBy[kk]=(G.dmgBy[kk]||0)+dm}if(m.inv>0&&!force)return;
 if(m.shield>0){const a=Math.min(m.shield,dm);m.shield-=a;dm-=a;if(m.shield<=0&&a>0){const[x,y]=ppos(m.p);monVfx('shield_break',x,y-m.sz*.25,m.sz*1.7)}if(dm<=0)return}
 const t=m.k?MT[m.k]:null;
 if(t&&t.dodge&&GR()<t.dodge){const[x,y]=ppos(m.p);txt(x,y-20,'회피!','#cfe',12,.5);return}
 if(m.fly&&u){const sky=G.B.syn.sky;if(!(u.aa||sky.l>=3))dm*=.6;if(u.t==='sky')dm*=1+sky.v;if(u.air)dm*=2}
 const arm=m.armor||0;if(arm&&m.ar<=0&&!(u&&u.sp==='pen'))dm*=1-arm;if(m.ar>0)dm*=1.25;
 if(m.boss)dm*=1+G.B.boss+(u?u.bossB||0:0);if(m.fly)dm*=1+(G.B.air||0);
 if(m.fogged)dm*=.7;if(m.mark>0)dm*=1.3;if(m.crys>0)dm*=1.5;
 if(u&&ci!=null&&!m._sig)dm=sigPre(m,dm,u,ci);
 let crit=GR()<G.B.crit+(u?u.critB||0:0)+(u&&u.id==='u53'?.15:0);if(crit)dm*=(u&&u.id==='u53'?3.2:2.2);if(crit&&u&&u.id==='u64'&&!m.boss)m.p=Math.max(0,m.p-20);
 m.hp-=dm;m.hit=.15;const[x,y]=ppos(m.p);{const nt=performance.now()/1000;if(!(m.vh>nt)){m.vh=nt+MVFX_CFG.hitGap;monVfx('hit',x,y-m.sz*.3,m.sz*1.15)}}
 if(crit)SFX.crit();else SFX.hit();if(!M.lowfx&&G.fx.length<70){if(crit){fx(x,y-m.sz*.3,fxT('star','#ffd23f'),40+(u&&u.g>=5?20:0),.3);if(gfxLv()>=2&&G.fx.length<50)ring(x,y-m.sz*.3,'#ffd23f',m.sz*.8,.22,3)}else if(u&&u.g>=5&&VR()<.35)fx(x,y-m.sz*.3,fxT(VR()<.5?'slash':'flash',auraCol(u.g)),34+u.g*3,.25)}if((crit||dm>=m.mh*.2||VR()<.12)&&M.dmgNum!=='off'&&!M.watch&&(M.dmgNum!=='key'||crit||dm>=m.mh*.2)){const hg=u&&u.g>=5;txt(x+(VR()*16-8),y-m.sz*.5,fmt(dm),hg?(crit?'#fff36b':auraCol(u.g)):crit?'#ffd23f':'#fff',(crit?20:13)+(hg?(u.g-4)*2:0),hg?.85:.7)}
 if(ci!=null)m.lu=ci;if(u&&ci!=null&&!m._sig)sigPost(m,dm,u,ci);
 if(m.hp<=0)kill(m);
}
function kill(m){
 if(m.lu!=null&&G.cells[m.lu]&&G.cells[m.lu].k==='u57'){const c=G.cells[m.lu];c.fe=Math.min(15,(c.fe||0)+1)}
 const[x,y,sg]=ppos(m.p);{const em=globalThis.NyamEnemyMotionR2;if(em){const alpha=m.hid>0?(G.B&&G.B.reveal?.5:.12):m.inv>0?.35:1;em.recordDeath(G,m,em.descriptor(m,x,y,sg,MART.has(m.img)||!!BOSS[m.img],!!IM[m.img+'_h']),alpha,gfxLv()<=1)}}G.kills++;SFX.kill();G.en=Math.min(100,(G.en||0)+(m.boss?15:.25));const t=m.k?MT[m.k]:null;
 let c=m.boss?40+G.r*2:Math.max(1,Math.round(.6+G.r*.08));c=Math.round(c*(1+decoV('coin')))+G.B.coin;if(t&&t.thief)c*=5;if(G.goldT>0)c*=2;c=Math.round(c*DM('kc')*(1+eqv('kc')));G.coins+=c;coinFly(x,y,1);const fb=!m.boss||G.mode==='tower'||rcvOnce('b');if(fb)eqKillDrop(m,x,y);
 fx(x,y,'fx_puff',m.sz*.8,.3);fx(x,y-6,'fx_spark',m.sz*.9,.35);monVfx('defeat',x,y-m.sz*.2,m.sz*(m.boss?2.4:1.7));if(gfxLv()>=2&&!M.lowfx)sparks(x,y-4,m.boss?'#ffd23f':'#fff1c9',m.boss?14:5,m.boss?260:150,m.boss?4:2.6);G.cm=(G.cm||0)+1;G.cmT=1.4;if(G.cm%15===0){const cb=Math.round(G.cm*(1+G.r*.1));G.coins+=cb;coinFly(200,160,5);txt(200,160,G.cm+' 콤보! +'+fmt(cb),'#ff7a3d',20+Math.min(14,G.cm/10),1.1);G.shake=Math.max(G.shake||0,.35);SFX.pop(5)}if(t&&t.thief)txt(x,y-20,'+'+c,'#ffd23f',15,.8);
 if(m.boss&&G.mode==='tower'){towerClear(m)}else if(m.boss){setTimeout(()=>{if(state==='play'&&!G.boss)bgm('play')},2500);const lord=G.r%100===0;if(fb){if(lord){M.tk.g+=2;G.st.gtk+=2;M.tk.n+=5;G.st.tk+=5}else{M.tk.n+=2;G.st.tk+=2}M.gem++;G.st.gems++;G.st.gemsPaid=(G.st.gemsPaid||0)+1;{const S=settleRec();S.gems=Math.max(S.gems,G.st.gemsPaid)}}saveMeta();setTimeout(()=>G&&toast(lord?'고급 뽑기권 +2 · 뽑기권 +5 · 보석 +1':'뽑기권 +2 · 보석 +1',1.8),1200);G.shake=1.2;G.hs=G.r%100===0?.35:.18;vib(G.r%100===0?[60,40,120]:[40,30,60]);fx(x,y,'fx_firework',150,.9);txt(x,y-30,'보스 처치! +'+fmt(c),'#ffd23f',22,1.6);SFX.win();{const L=LIFE();L.bossKills=(L.bossKills||0)+1;if(G.boss&&G.boss.img){L.bossBy=L.bossBy||{};L.bossBy[G.boss.img]=(L.bossBy[G.boss.img]||0)+1}}G.boss=null;G.st.bosses++;if(fb)forgeBoss(G.st.bosses===1);
  if(G.B.gem){G.st.gems++;txt(x,y-54,'보석 +1','#ff9a56',16,1.4)}if(G.r%100===0&&fb){G.st.gems+=3;{const E=UNLOCK_CFG.essence;if(E&&E.perMap){M.kess=(M.kess||0)+E.perMap}}milestone(MAPS[mapOf(G.r)].n+' 정복! 보석 +3'+((UNLOCK_CFG.essence||{}).perMap?' · 개천 정수 +'+UNLOCK_CFG.essence.perMap:''));if(SPEED_CFG.enforce&&G.r>=SPEED_CFG.x2.v&&!(M.ent||{}).x2){grantEnt(['x2'],'clear:'+G.r);later(()=>milestone('2배속 해금! 오른쪽 위 배속 버튼'),2400)}}}
 else if(t&&t.split&&!m.child){for(let i=0;i<2;i++){const n=mkMon(m.k,m.mh*.35,m.spd*1.2,m.sz*.72);n.child=1;n.p=m.p+(i?-10:6);G.mons.push(n)}}
}
function mkMon(k,mh,spd,sz){const t=MT[k]||{};spd*=DM('spd');return{id:++G.mid,k,img:k,p:0,hp:mh,mh,spd,sz,slow:0,sv:0,stun:0,ar:0,hit:0,inv:0,hid:0,t:GR()*9,fly:!!t.fly,armor:t.armor||0,burn:0,psn:0}}
function pickType(r){const pool=Object.keys(MT).filter(k=>MT[k].u<=r);const recent=pool.filter(k=>MT[k].u>r-60);const use=recent.length>=4&&GR()<.65?recent:pool;return use[Math.floor(GR()*use.length)]}
function spawnOne(){const k=pickType(G.r),d=MT[k],n=d.cnt||1;for(let i=0;i<n;i++){const m=mkMon(k,hpBase(G.r)*d.hp,d.spd*(1+Math.min(.5,G.r/800)),d.sz);m.p=-i*14;G.mons.push(m)}if(!M.seenMon[k]){M.seenMon[k]=1}}
function startRound(){
 if(G.mode==='tower'){towerFloor();return}
 if(G.daily&&G.r>=30&&!G.dailyWin){G.dailyWin=1;dailyClear();return}
 G.r++;const r=G.r;G.phase='wave';calcBuffs();
 if(G.mode!=='tower'&&!G.daily&&!G.bench&&M.best>=10&&r-1>M.best&&!G.bestShown){G.bestShown=1;milestone('최고 기록 경신! '+(r-1)+'라운드')}
 // 곧 나올 몬스터 그림을 미리 불러 둠 (첫 등장 때 비어 보이지 않게) + 다음 보스
 for(const k in MT)if(MT[k].u<=r+6)IM['ms_'+k];if(isBoss(r+1)){try{const mi=mapOf(r+1),bb=(r+1)%100===0?MAPS[mi].boss:MAPS[mi].pool[(Math.floor((r+1)/10)-1)%MAPS[mi].pool.length];if(bb)IM['ms_'+bb.img]}catch(e){}}
 if(r>G.startR&&(r-1)%3===0&&!isBoss(r-1)&&rcvOnce('t')){M.tk.n++;G.st.tk++;saveMeta();{const rr=r-1;notify('라운드 '+rr+' 클리어! 뽑기권 +1',{p:1,d:1.8,key:'rclear',group:n=>'라운드 '+rr+' 클리어! 뽑기권 +1 (연속 '+n+'번째)'})}}
 if(r>1){jarRoundEnd(r);G.hwin=1}
 if(r%100===1&&r>1){banner(MAPS[mapOf(r)].n+' 도착!','#fff');bgm('play')}if(r%100===50&&G.mode!=='tower')banner(MAPS[mapOf(r)].n+' · 노을이 지기 시작해요','#ffb36b');if(!isBoss(r))SFX.wave();
 if(isBoss(r)){const big=r%100===0,mi=mapOf(r);let b;
  if(big)b=MAPS[mi].boss;else{const pl=MAPS[mi].pool;b=pl[(Math.floor(r/10)-1)%pl.length]}
  const m=mkMon(b.img,hpBase(r)*(big?90:38),30,big?72:62);m.boss=b;m.skT=5;m.fly=false;m.armor=.1;G.mons.push(m);G.boss=m;globalThis.NyamEnemyMotionR2?.markBoss(G,m,gfxLv()<=1);G.bwarn=2.2;vib([40,60,40]);G.bwarnN=b.n;G.wt=35;G.spawnLeft=10;G.spawnT=1;
  G.shake=.6;if(!M.seenBoss)M.seenBoss={};M.seenBoss[b.img]=1;if(G.B.bstun)m.stun=3;SFX.boss();bgm('boss');banner((big?'맵 보스 ':'보스 ')+b.n+' 등장!','#ff9147');
 }else{G.wt=r<=10?14:18;{const lr=G.startR>1?r-G.startR+1:r;G.spawnLeft=Math.round(lr<=10?9+lr:lr<=30?19+(lr-10)*.35:26+Math.min(24,(lr-30)*.25))}G.spawnT=.5}
 qadd('round',r,true);saveRun();
}
function monTick(dt){
 const fogs=G.mons.filter(m=>m.k&&MT[m.k]&&MT[m.k].fog&&m.hp>0).map(m=>ppos(m.p));
 const heal=G.mons.filter(m=>m.k&&MT[m.k]&&MT[m.k].healer&&m.hp>0).map(m=>ppos(m.p));
 for(const m of G.mons){
  m.t+=dt;m.hit=Math.max(0,m.hit-dt);m.ar=Math.max(0,m.ar-dt);m.inv=Math.max(0,m.inv-dt);m.hid=Math.max(0,m.hid-dt);if(m.inv<=0)m.digging=false;m.frz=m.stun>0?m.frz:0;
  const t=(m.k&&MT[m.k])||{};const[x,y]=ppos(m.p);
  m.fogged=fogs.some(f=>(f[0]-x)**2+(f[1]-y)**2<60*60);
  if(m.burn>0){m.burn-=dt;m.hp-=m.bdm*dt;if(m.hp<=0){kill(m);continue}}
  if(m.psn>0){m.psn-=dt;m.hp-=m.pdm*dt;if(m.hp<=0){kill(m);continue}}
  if(t.regen&&m.psn<=0&&m.hp>0&&m.hp<m.mh)m.hp=Math.min(m.mh,m.hp+m.mh*.03*dt);
  if(heal.length&&m.psn<=0&&heal.some(f=>(f[0]-x)**2+(f[1]-y)**2<70*70))m.hp=Math.min(m.mh,m.hp+m.mh*.02*dt);
  if(m.mark>0)m.mark-=dt;if(m.crys>0)m.crys-=dt;
  if(m.stun>0){m.stun-=dt;continue}
  let sp=m.spd*(1-G.B.slow);if(m.slow>0){m.slow-=dt;sp*=1-m.sv}if(m.dash>0){m.dash-=dt;sp*=3}if(m.rev>0){m.rev-=dt;sp*=-.8}
  if(t.rage&&m.hp<m.mh/2)sp*=1.6;
  for(const pl of G.pools)if(Math.abs(((m.p-pl.p)%PL+PL)%PL)<pl.r)sp*=.5;
  if(t.hop){m.ht=(m.ht||2+GR()*2)-dt;if(m.ht<=0){m.ht=2.6;m.hj=.4}}if(m.hj>0){m.hj-=dt;sp*=3.5}
  if(t.dig){m.dt2=(m.dt2||3+GR()*2)-dt;if(m.dt2<=0){m.dt2=4.5;m.inv=1.2;m.digging=true}}
  if(t.shell){m.dt2=(m.dt2||4+GR()*2)-dt;if(m.dt2<=0){m.dt2=6;m.inv=1.5}}
  if(t.stealth){m.dt3=(m.dt3||3+GR()*2)-dt;if(m.dt3<=0){m.dt3=5;m.hid=1.6}}
  m.p+=sp*dt;
  if(m.boss){m.skT-=dt;if(m.skT<=0){m.skT=6;bossSkill(m)}}
 }
 G.mons=G.mons.filter(m=>m.hp>0);
 for(const p of G.pools)p.t-=dt;G.pools=G.pools.filter(p=>p.t>0);
}
const BSK2={split:'분열',shield:'보호막',tele:'순간이동',heal:'회복',summon:'부하 소환'};
function bossSk2(b){if(b.sk2)return b.sk2;const ks=Object.keys(BSK2);let h=0;for(const ch of b.n)h=(h*31+ch.charCodeAt(0))>>>0;return b.sk2=ks[h%ks.length]}
function bossSkill(m){m.skN=(m.skN||0)+1;if(!m.enr&&m.hp<m.mh*.5){m.enr=1;m.spd*=1.3;const[x0,y0]=ppos(m.p);txt(x0,y0-60,'화났다! 빨라짐','#ff7417',18,1.2);G.shake=Math.max(G.shake||0,.4)}
 if(m.skN%2===0){const s2=bossSk2(m.boss),[x,y]=ppos(m.p);banner(m.boss.n+'의 '+BSK2[s2]+'!','#ff7a3d');
  if(s2==='split'){if((m.splits||0)<2){m.splits=(m.splits||0)+1;for(let i=0;i<2;i++){const n=mkMon(m.img,m.mh*.07,m.spd*1.3,44);n.p=m.p+(i?-18:10);n.child=1;n.minib=1;G.mons.push(n)}boom(x,y,'#fcd09d',true)}}
  else if(s2==='shield'){m.shield=m.mh*.06;m.shMax=m.shield;ring(x,y,'#9fe3ff',70,.6,6)}
  else if(s2==='tele'){fx(x,y,'fx_puff',90,.5);m.p=Math.max(0,m.p-140);const[a,b]=ppos(m.p);fx(a,b,'fx_puff',90,.5);sparks(a,b,'#c79bff',14,220,3)}
  else if(s2==='heal'){const h=m.mh*.07;m.hp=Math.min(m.mh,m.hp+h);txt(x,y-50,'+'+fmt(h),'#5fd38a',18,1);ring(x,y,'#5fd38a',60,.6,5)}
  else{const k=pickType(G.r),d=MT[k];for(let i=0;i<6;i++){const n=mkMon(k,hpBase(G.r)*d.hp,d.spd,d.sz);n.p=Math.max(0,m.p-20-i*12);G.mons.push(n)}}
  return}
 bossSkillA(m)}
function bossSkillA(m){const sk=m.boss.sk,[x,y]=ppos(m.p);
 if(sk==='dash'){m.dash=1.3;txt(x,y-44,'돌진!','#ff9147',18,1)}
 else if(sk==='dive'){m.inv=1.8;m.digging=true;txt(x,y-44,'땅속으로 쏙!','#ff9147',18,1)}
 else if(sk==='shell'){m.inv=1.6;txt(x,y-44,'껍질 방어!','#ff9147',18,1)}
 else{const hs=G.cells.map((c,i)=>c?i:-1).filter(i=>i>=0).sort(()=>GR()-.5).slice(0,3);
  hs.forEach(i=>{const c=G.cells[i];if(sk==='stun')c.dis=2.5;else c.web=3.5;const[a,b]=cellC(i);fx(a,b,sk==='stun'?'fx_star':'web',50,.6)});txt(x,y-44,sk==='stun'?'으악 멈춰!':'거미줄!','#ff9147',18,1)}}

/* ---------- 스킬 ---------- */
const AWKN={u23:['용암 모드',2,1.4,8,'#ff5a1a'],u32:['만월 강신',1.4,1.4,6,'#c8d8ff'],u40:['성검 해방',1.7,1.1,6,'#ffd23f'],u47:['대지의 분노',1.8,1,6,'#8bc34a'],u46:['은하 공명',1.3,1.5,7,'#8fb8ff'],u54:['딸기 불새',1.5,1.3,6,'#ff4f6a'],
 u41:['구미호 현신',1.4,1.5,6,'#ff4f7f'],u45:['심해 군주',1.6,1.2,6,'#2fe0d0'],u51:['수정 폭주',1.5,1.4,6,'#20d6a0'],u53:['백호 질풍',1.4,1.7,5,'#e8f6ff'],u55:['현무 철벽',1.6,1,8,'#8fd16a'],u57:['흉수 포식',1.9,1.1,5,'#c06bff'],u58:['오색 서광',1.3,1.5,7,'#ff9ad5'],
 u43:['흑요석 해방',1.8,1.2,6,'#ff3a3a'],u44:['불사 비상',1.6,1.3,6,'#ff8a1a'],u56:['절대 영도',1.5,1.3,6,'#8fd4ff'],u59:['탄산 승천',1.4,1.6,6,'#4fc3ff'],u60:['대식 폭주',1.8,1.1,6,'#e0782a'],u61:['막무가내',2,1,5,'#ffffff'],u62:['꿀비 폭풍',1.5,1.3,7,'#ffc21a'],
 u42:['천벌 강림',1.9,1.3,6,'#c06bff'],u63:['천제 현신',1.8,1.4,7,'#ffd23f'],u64:['혼돈 개벽',1.7,1.5,6,'#b06bff'],u65:['태양 폭주',2,1.2,6,'#ff8a1a']};
function AWK(k){const a=AWKN[k];return a?{n:a[0]+'!',dm:a[1],sp:a[2],dur:a[3],col:a[4]}:{dm:1.5,sp:1.3,dur:6,n:'각성!',col:auraCol(U[k].g)}}
// 각성 연출만(v105d 결정 1): 전용 시전 연결 4종은 각성 모습·문구만 보이고 공격력·공속(c.awk)은 그대로 → 피해·마나 순환 보존
function awakenVis(i){const c=G.cells[i];if(!c)return;const A=AWK(c.k),fresh=!(c.awk>0||c.awkV>0);c.awkV=A.dur;if(fresh){const[x,y]=cellC(i);txt(x,y-50,A.n,A.col,16,1.2);ring(x,y,A.col,100,.5,7);if(!M.lowfx)sparks(x,y,A.col,18,260,3.5)}}
function awaken(i){const c=G.cells[i];if(!c)return;const u=U[c.k];if(u.g<6&&c.k!=='u23')return;const A=AWK(c.k),fresh=!(c.awk>0);c.awk=A.dur;const[x,y]=cellC(i);if(fresh){txt(x,y-50,A.n,A.col,c.k==='u23'?20:16,1.2);ring(x,y,A.col,100,.5,7);if(!M.lowfx){sparks(x,y,A.col,18,260,3.5);if(c.k==='u23'){G.shake=Math.max(G.shake||0,.25);G.flash=Math.max(G.flash||0,.2)}}if(c.k==='u23'){const s=G.seenCut||(G.seenCut={});if(!s.u23L){s.u23L=1;cutin('u23','용암 모드!')}const all=G.mons.filter(m=>m.hp>0);if(all.length){let best=all[0],bc=0;all.forEach(m=>{const n=all.filter(o=>Math.abs(o.p-m.p)<70).length;if(n>bc){bc=n;best=m}});const[a,b]=ppos(best.p);bigFx(a,b-40,'sk_chili',230,.9,'pop');ring(a,b,'#ff5a1a',130,.6,8);ring(a,b,'#ffd23f',90,.5,6);all.filter(o=>Math.abs(o.p-best.p)<110).forEach(o=>{hurt(o,unitDmg(i)*4,U.u23,i);o.burn=Math.max(o.burn||0,4);o.bdm=Math.max(o.bdm||0,unitDmg(i)*.5)});if(!M.lowfx){G.shake=Math.max(G.shake||0,.4);G.flash=Math.max(G.flash||0,.3)}}}}}
function awkFx(c,x,y,g){if(M.lowfx)return;const A=AWK(c.k),t=T*6;cx.save();cx.globalCompositeOperation='lighter';const R=48+Math.sin(t)*4;const gr=cx.createRadialGradient(x,y-6,6,x,y-6,R);gr.addColorStop(0,A.col+'aa');gr.addColorStop(1,A.col+'00');cx.fillStyle=gr;cx.beginPath();cx.arc(x,y-6,R,0,7);cx.fill();
 if(c.k==='u23'){cx.globalCompositeOperation='source-over';for(let k=0;k<7;k++){const a=k/7*6.283+T*.8,rx=x+Math.cos(a)*30,ry=y+22+Math.sin(a)*8;const f=.5+.5*Math.sin(T*9+k*2);cx.fillStyle='rgba(255,'+Math.round(90+120*f)+',20,'+(.75)+')';cx.beginPath();cx.moveTo(rx-5,ry);cx.quadraticCurveTo(rx,ry-14-f*10,rx+5,ry);cx.fill()}cx.strokeStyle='rgba(255,80,10,.7)';cx.lineWidth=3;cx.beginPath();cx.ellipse(x,y+24,34,10,0,0,7);cx.stroke()}
 cx.restore()}
// Presentation clock. Sample both sides of every pause even when RAF is suspended.
const visualTime=(()=>{
 let held=false,away=false,frozen=false,hidden=!!document.hidden,last=performance.now(),elapsed=0;
 const live=()=>!(held||away||frozen||hidden);
 function read(){const now=performance.now();if(live())elapsed+=Math.max(0,now-last);last=now;return elapsed}
 Object.defineProperty(globalThis,'paused',{get:()=>held,set:v=>{read();held=v}});
 document.addEventListener('visibilitychange',()=>{read();hidden=!!document.hidden},true);
 addEventListener('pagehide',()=>{read();away=true},true);
 addEventListener('pageshow',()=>{read();away=false;hidden=!!document.hidden},true);
 document.addEventListener('freeze',()=>{read();frozen=true},true);
 document.addEventListener('resume',()=>{read();frozen=false;hidden=!!document.hidden},true);
 return {read,live};
})();
function deferRunVisual(show,remaining){
 const owner=G,due=visualTime.read()+remaining;
 function advance(){
  if(!owner||G!==owner||state!=='play')return;
  if(visualTime.live()&&visualTime.read()>=due){show();return}
  requestAnimationFrame(advance);
 }
 requestAnimationFrame(advance);
}
function castSkill(i,sc,noAwk){Ocean18.cast(G?.cells?.[i]);globalThis.P01?.cast(G?.cells?.[i]);{const c0=G&&G.cells&&G.cells[i];if(c0){c0.at=.42;c0.big=true;c0.dust=0;if(U[c0.k].g>=5)G.focusT=1.5}}
 const c=G.cells[i],u=U[c.k],dm=unitDmg(i)*u.sm*(sc||1),[x,y]=cellC(i);SFX.skill();if(!noAwk)awaken(i);else awakenVis(i);
 const all=G.mons.filter(targetable);if(!all.length&&!['wish'].includes(u.sk))return;
 const tg=all.length?all.reduce((a,b)=>b.hp>a.hp?b:a):null;
 let nEfx=0;const efx=(m,s)=>{if(nEfx++>5)return;const[a,b]=ppos(m.p);sparks(a,b,u.g>LEG?'#fcd09d':GC[u.g],8,220,3.5);ring(a,b,GC[u.g],(s||70)*.8,.4,5);fx(a,b,UART.has(c.k)?'us_'+c.k:'fx_firework',s||70,.5,0,UART.has(c.k)?7:null)};
 const nm={heavenbolt:'천벌 낙뢰',sunfall:'태양 강림',chaos:'태초의 혼돈',dragonking:'천제의 잔치',honeyrain:'꿀비 폭풍',charge:'막무가내 돌진',taotie:'대식',soda:'탄산 해일',kirin:'오색 서광',qiongqi:'젤리 급습',icewing:'천익 아이스 혜성',berry:'딸기 불꽃',matcha:'말차 방벽',sugar:'설탕 섬광',storm:'장미 폭풍',beam:'달빛 광선',wave:'단풍 파도',thunder:'낙뢰',claw:'왕집게',dome:'오르골 돔',vortex:'과즙 소용돌이',aurora:'오로라',stop:'시간 정지',cross:'황금 십자',orbs:'영혼 구슬',roar:'천둥 포효',breath:'흑염 브레스',tornado:'불꽃 회오리',tentacle:'촉수 강타',meteor:'유성우',quake:'대지진',wish:'소원',disco:'디스코 타임',flood:'홍차 해일',crystal:'수정 회오리',mango:'망고 소나기'}[u.sk];
 skAura(x,y,u.g>LEG?'#ff9a56':GC[u.g],nm+'!',true);
 const near=(m,r)=>inArea(...ppos(m.p).slice(0,2),r);
 {const SI={beam:'sk_beam',wave:'sk_wave',breath:'sk_breath',meteor:'sk_meteor',claw:'sk_claw',vortex:'sk_vortex',tornado:'sk_tornado',tentacle:'sk_tent',wish:'sk_wish',orbs:'sk_orbs',aurora:'sk_aurora'}[u.sk];
  if(SI&&!(c.k==="u45"&&u.sk==="tentacle")){const loc=tg&&['beam','claw','vortex','tornado'].includes(u.sk),[a,b]=loc?ppos(tg.p):[200,240];skPop(SI,a,loc?b-20:b,loc?190:300,['vortex','tornado'].includes(u.sk)?5:0,u.sk==='beam'?[]:all)}
  if(u.sk==='thunder'||u.sk==='storm')all.slice(0,u.sk==='storm'?4:6).forEach((o,k)=>{const[a,b]=ppos(o.p);setTimeout(()=>G&&fxAnim(a,b+14,'ps_zap',4,1,4,80,180,.5,1),k*60)})}
 switch(u.sk){
  case'storm':near(tg,120).forEach(o=>{hurt(o,dm,u,i);efx(o,50)});break;
  case'beam':hurt(tg,dm*(tg.boss?3:1),u,i,true);efx(tg,120);break;
  case'wave':case'breath':{if(u.id==='u43'){const[ux,uy]=cellC(i),[tx,ty]=ppos(tg.p);G.beams=G.beams||[];G.beams.push({x:ux,y:uy-10,a:Math.atan2(ty-uy+10,tx-ux),len:Math.hypot(tx-ux,ty-uy)+80,t:0});if(!M.lowfx)G.shake=Math.max(G.shake||0,.2)}const sg=ppos(tg.p)[2];all.filter(o=>ppos(o.p)[2]===sg).forEach(o=>{hurt(o,dm,u,i);if(u.sk==='wave'&&!o.boss)o.p-=60;efx(o,60)});break}
  case'thunder':case'meteor':{const n=u.sk==='meteor'?20:10;for(let k=0;k<n;k++){const o=all[Math.floor(GR()*all.length)];if(o){hurt(o,dm,u,i);efx(o,60)}}break}
  case'claw':all.filter(o=>!o.boss).sort((a,b)=>b.p-a.p).slice(0,3).forEach(o=>{hurt(o,dm,u,i);o.p=Math.floor(o.p/PL)*PL;efx(o,70)});break;
  case'dome':case'stop':case'roar':case'quake':bigSk('sk_'+u.sk,all);all.forEach(o=>{o.stun=Math.max(o.stun,{dome:2,stop:3,roar:2,quake:1.5}[u.sk]*(o.boss?.5:1));if(u.sk!=='stop'&&u.sk!=='dome')hurt(o,dm,u,i);if(u.sk==='dome')hurt(o,dm,u,i)});break;
  case'vortex':{const tp=tg.p;near(tg,150).forEach(o=>{if(!o.boss)o.p=tp+(GR()*20-10);hurt(o,dm,u,i);o.slow=2;o.sv=.5});efx(tg,140);break}
  case'aurora':case'flood':case'cross':if(u.sk!=='aurora')bigSk('sk_'+u.sk,all);all.forEach(o=>{hurt(o,dm,u,i);if(u.sk!=='cross'){o.slow=u.sk==='flood'?4:3;o.sv=u.sk==='flood'?.5:.4}efx(o,40)});break;
  case'orbs':if(c.k==='u41'){const[a0,b0]=ppos(tg.p);bigFx(x,y-20,'sk_kumiho',200,.7,'pop',{vy:-20});ring(x,y,'#ff4f7f',90,.5,6)}for(let k=0;k<9;k++){const o=all[Math.floor(GR()*all.length)];const[a,b]=ppos(o.p);G.shots.push({x,y,t:o,tx:a,ty:b,k:c.k,i,dm,spd:420,sz:c.k==='u41'?42:34,img:c.k==='u41'?'sk_kumiho_orb':UNOP.has(c.k)?null:'fx_heart',raw:1})}break;
  case'tornado':near(tg,150).forEach(o=>{hurt(o,dm,u,i);o.burn=3;o.bdm=dm*.1;efx(o,60)});break;
  case'tentacle':{const pick=[];const pool=all.slice();for(let k=0;k<4&&pool.length;k++){let best=pool[0],bc=-1;pool.forEach(m=>{const c2=pool.filter(q=>Math.abs(q.p-m.p)<60).length;if(c2>bc){bc=c2;best=m}});pick.push(best);pool.splice(pool.indexOf(best),1);for(let j=pool.length-1;j>=0;j--)if(Math.abs(pool[j].p-best.p)<40)pool.splice(j,1)}
   while(pick.length<4&&all.length)pick.push(all[Math.floor(GR()*all.length)]);
   if(c.k==="u45")Ocean18.prepare(pick);const hq=pick.map((o,k)=>c.k==="u45"||ultHitQueue(c.k,o,k*.18));
   pick.forEach((o,k)=>later(()=>{if(!G||state!=='play')return;const[a,b]=ppos(o.p);if(c.k==='u45'){Ocean18.hit(o,k,a,b);HomeFX.hit('surf',a,b)}if(!hq[k])(c.k==='u45'?bigFx(a,b-10,'sk_kraken',160,.5,'pop'):fx(a,b-10,'sk_tent',150,.45));G.mons.filter(q=>q.hp>0&&Math.abs(q.p-o.p)<80).forEach(q=>{hurt(q,dm,u,i);if(!q.boss)q.stun=Math.max(q.stun||0,.6)});if(c.k!=='u45'){ring(a,b,'#2fe0d0',85,.4,6);ring(a,b,'#7a4bff',55,.35,4)}if(!M.lowfx)G.shake=Math.max(G.shake||0,.2);SFX.crit()},k*180))}break;
  case'wish':{const w=Math.floor(GR()*3);if(w===0){const gc=Math.round(80+G.r*8);G.coins+=gc;txt(x,y-70,'코인 +'+fmt(gc),'#ffd23f',18,1.4)}else if(w===1)all.forEach(o=>hurt(o,dm,u,i));else all.forEach(o=>{o.stun=o.boss?2:4;o.frz=1});break}
  case'heavenbolt':{const L=all.slice().sort((a,b)=>b.hp-a.hp).slice(0,8);all.forEach(o=>o.stun=Math.max(o.stun||0,o.boss?.6:1.5));
   L.forEach((o,j)=>later(()=>{if(!G||state!=='play')return;const[a,b]=ppos(o.p);G.bolts=G.bolts||[];G.bolts.push({x:a,y:b,t:0,seed:VR()*99});fx(a,b,'sk_haetae_boom',110,.45);if(o.hp>0)hurt(o,dm*1.3,u,i);ring(a,b,'#c06bff',70,.35,5);if(!M.lowfx){G.shake=Math.max(G.shake||0,.12);G.flash=Math.max(G.flash||0,.12)}SFX.crit()},j*110));if(L[0]){const[a,b]=ppos(L[0].p);bigFx(a,b-70,'sk_haetae',230,.9,'pop');if(!M.lowfx)G.flash=Math.max(G.flash||0,.3)}}break;
  case'sunfall':{const[a,b]=ppos(tg.p);{const ok=()=>G&&state==='play';G.black=.1;bigFx(a,b-20,'sk_n11c',50,.45,'pop');
 setTimeout(()=>{if(!ok())return;bigFx(a,b-20,'sk_n11c',150,.45,'pop',{rot:.6});if(!M.lowfx)G.shake=Math.max(G.shake||0,.2)},280);
 setTimeout(()=>{if(!ok())return;bigFx(a,b-20,'sk_n11',330,1.1,'pop');bigFx(a,b-20,fxT('flash','#ffd23f'),280,.4,'pop');G.flash=Math.max(G.flash||0,.5);ring(a,b,'#ffb020',230,.7,6);if(!M.lowfx){G.shake=Math.max(G.shake||0,.6);for(let n=0;n<12;n++){const an=n/12*6.28;fx(a+Math.cos(an)*120,b-20+Math.sin(an)*120,fxT('streak','#ff9a1a'),60,.5,0)}}},620)}
 fx(a,b-20,'us_u65',160,.6,0,7);all.forEach((o,j)=>{hurt(o,dm*1.15,u,i);o.burn=Math.max(o.burn||0,4);o.bdm=Math.max(o.bdm||0,dm*.05);if(j<5){const[x2,y2]=ppos(o.p);fx(x2,y2,'fx_fire',60,.5)}});ring(a,b,'#ff8a1a',140,.7,8);ring(a,b,'#ffd23f',90,.5,6);if(!M.lowfx){G.shake=Math.max(G.shake||0,.4);G.flash=Math.max(G.flash||0,.3)}}break;
  case'chaos':{const[a,b]=ppos(tg.p);{const ok=()=>G&&state==='play';G.black=.12;G.voids=G.voids||[];G.voids.push({x:a,y:b,t:0});G.voids.push({x:a,y:b,t:.1,red:1});
 if(!M.lowfx)for(let n=0;n<7;n++){const an=n/7*Math.PI*2+VR()*.4;setTimeout(()=>{if(!ok())return;bigFx(a+Math.cos(an)*55,b+Math.sin(an)*55,fxT('slash','#e9d4ff'),110,.5,'wipe',{ang:an})},120+n*35)}
 setTimeout(()=>{if(!ok())return;fx(a-90,b,fxT('orb','#ff3b5c'),120,.35,0);fx(a+90,b,fxT('orb','#3b8cff'),120,.35,0);bigFx(a,b,fxT('xslash','#ffffff'),160,.35,'pop')},320);
 setTimeout(()=>{if(!ok())return;bigFx(a,b,'sk_n10',300,1.25,'implode');if(!M.lowfx)G.shake=Math.max(G.shake||0,.25)},430);
 setTimeout(()=>{if(!ok())return;G.flash=Math.max(G.flash||0,.55);bigFx(a,b,fxT('flash','#fff3c4'),260,.45,'pop');ring(a,b,'#ff5c8a',170,.6,10);ring(a,b,'#5fb8ff',120,.55,7);ring(a,b,'#ffe08a',210,.7,4);if(!M.lowfx){G.shake=Math.max(G.shake||0,.7);for(let n=0;n<10;n++){const an=VR()*6.28,r=60+VR()*80;fx(a+Math.cos(an)*r,b+Math.sin(an)*r,fxT(n%2?'shard_m':'star',n%2?'#c79bff':'#ffd23f'),40+VR()*30,.6,-20)}}},1150)}
 all.forEach((o,j)=>{hurt(o,dm*1.1,u,i);if(!o.boss)o.p=Math.max(0,o.p-120);else o.stun=Math.max(o.stun||0,.6);if(j<5){const[x2,y2]=ppos(o.p);fx(x2,y2,'us_u64',70,.5,0,7)}});ring(a,b,'#b06bff',130,.7,8);ring(a,b,'#5fe0d0',90,.6,5);if(!M.lowfx)G.shake=Math.max(G.shake||0,.35)}break;
  case'dragonking':{{const t0=all.slice().sort((a,b)=>b.hp-a.hp)[0];if(t0){const[a0,b0]=ppos(t0.p);G.black=.1;setTimeout(()=>{if(!G||state!=='play')return;bigFx(a0,b0-20,'sk_n09',260,.9,'wipe',{ang:-.2});if(!M.lowfx){G.shake=Math.max(G.shake||0,.35);G.flash=Math.max(G.flash||0,.3)}},110);setTimeout(()=>{if(!G||state!=='play')return;bigFx(a0+10,b0-10,'sk_n09',220,.7,'wipe',{ang:Math.PI*.85});fx(a0,b0,fxT('xslash','#ffd23f'),180,.4);if(!M.lowfx)G.shake=Math.max(G.shake||0,.5)},380)}}all.forEach((o,j)=>{hurt(o,dm*1.2,u,i);if(j<5){const[a,b]=ppos(o.p);fx(a,b,'us_u63',70,.45,0,7)}});G.cells.forEach((c,j)=>{if(c&&U[c.k].hasMana&&!(noAwk&&j===i))c.mana=Math.min(100,(c.mana||0)+60)});const[a,b]=ppos(tg.p);ring(a,b,'#ffd23f',120,.6,7);ring(a,b,'#d8323c',80,.5,5);if(!M.lowfx)G.flash=Math.max(G.flash||0,.35)}break;
  case'honeyrain':{{let best=all[0],bc=0;all.forEach(m=>{const n=all.filter(o=>Math.abs(o.p-m.p)<70).length;if(n>bc){bc=n;best=m}});const cp=best.p,[a0,b0]=ppos(cp);G.voids=G.voids||[];G.voids.push({x:a0,y:b0,t:.2,blue:1});
   later(()=>{if(!G||state!=='play')return;bigFx(a0,b0-60,'sk_n08',260,1.1,'twist',{vy:-20});fx(a0,b0,fxT('shock','#bfe6ff'),230,.5);all.forEach(o=>{if(o.hp>0&&!o.boss&&Math.abs(o.p-cp)<150)o.p=Math.max(0,o.p-(70-Math.abs(o.p-cp)*.3))});if(!M.lowfx){G.shake=Math.max(G.shake||0,.4);for(let k=0;k<6;k++)fx(a0+(VR()-.5)*200,b0-VR()*80,fxT('streak','#dff4ff'),60,.4)}},380)}all.forEach((o,j)=>{hurt(o,dm*.6,u,i);o.slow=Math.max(o.slow||0,4);o.sv=Math.max(o.sv||0,.45);if(j<6){const[a,b]=ppos(o.p);fx(a,b,'us_u62',64,.5,0,7)}});const[a,b]=ppos(tg.p);ring(a,b,'#ffc21a',100,.5,6)}break;
  case'charge':{{const[a0,b0]=ppos(tg.p);if(c.k==='u61'){HomeFX.hit('fault',a0,b0);FoodFX.burst('quake',a0,b0)}G.black=.09;setTimeout(()=>{if(!G||state!=='play')return;if(c.k!=='u61')bigFx(a0,b0-40,'sk_n07',240,.9,'pop');fx(a0,b0,fxT('shock','#ffffff'),220,.5);if(!M.lowfx){G.shake=Math.max(G.shake||0,.55);G.flash=Math.max(G.flash||0,.4);for(let k=0;k<7;k++)setTimeout(()=>{if(G)fx(a0+(VR()-.5)*160,b0-120-VR()*60,fxT(k%2?'shard_s':'shard_m','#3a3a44'),26+VR()*16,.7,260)},k*50)}},110)}const L=all.filter(o=>o.p>=tg.p-30&&o.p<=tg.p+160);L.forEach(o=>{hurt(o,dm,u,i);if(!o.boss)o.p=Math.max(0,o.p-60);o.stun=Math.max(o.stun||0,o.boss?.4:.9);const[a,b]=ppos(o.p);fx(a,b,'fx_puff',70,.4)});const[a,b]=ppos(tg.p);ring(a,b,'#ffffff',90,.45,7);ring(a,b,'#222222',60,.4,5);if(!M.lowfx)G.shake=Math.max(G.shake||0,.25)}break;
  case'taotie':{{const t0=all.slice().sort((a,b)=>b.p-a.p)[0];if(t0){const cp=t0.p,[vx,vy]=ppos(cp);G.voids=G.voids||[];G.voids.push({x:vx,y:vy,t:0,red:1});if(IM.sk_n06&&IM.sk_n06.width)bigFx(vx,vy,'sk_n06',250,1.25,'pop',{rot:3});
   for(let w=0;w<4;w++)later(()=>{if(!G||state!=='play')return;G.mons.forEach(o=>{if(o.hp<=0||o.boss)return;if(Math.abs(o.p-cp)<180)o.p+=(cp-o.p)*.4})},w*170);
   setTimeout(()=>{if(!G||state!=='play')return;G.black=.18},780);
   setTimeout(()=>{if(!G||state!=='play')return;ring(vx,vy,'#ff6a2a',150,.55,9);ring(vx,vy,'#ffe0a0',90,.4,5);if(!M.lowfx){sparks(vx,vy,'#ff8a3a',24,320,4);G.shake=Math.max(G.shake||0,.45);G.flash=Math.max(G.flash||0,.35)}},960)}}const L=all.filter(o=>!o.boss).sort((a,b)=>a.hp-b.hp).slice(0,3);L.forEach(o=>{hurt(o,o.hp+1,u,i);const[a,b]=ppos(o.p);fx(a,b,'us_u60',80,.45,0,7);G.coins+=5});const bs=all.find(o=>o.boss);if(bs){hurt(bs,dm*2.5,u,i);const[a,b]=ppos(bs.p);fx(a,b,'us_u60',140,.5,0,7)}if(L[0]){const[a,b]=ppos(L[0].p);ring(a,b,'#ff8a2a',80,.5,6)}}break;
  case'soda':{const L=all.slice().sort((a,b)=>b.p-a.p).slice(0,8);if(L[0]){const[a0,b0]=ppos(L[0].p);Ocean18.wave(a0,b0,x+(c.flip?-17:17),y+21,L.map(o=>ppos(o.p)));G.voids=G.voids||[];L.forEach((o,j)=>setTimeout(()=>{if(!G||state!=='play')return;const[a,b]=ppos(o.p);G.bolts=G.bolts||[];G.bolts.push({x:a,y:b,t:0,seed:VR()*99,c:[90,170,255]})},120+j*70));if(!M.lowfx)G.flash=Math.max(G.flash||0,.2)}L.forEach((o,j)=>{hurt(o,dm*.9,u,i);if(!o.boss)o.p=Math.max(0,o.p-40);const[a,b]=ppos(o.p);})}break;
  case'kirin':{const L=all.filter(o=>Math.abs(o.p-tg.p)<150);L.forEach(o=>{hurt(o,dm*.8,u,i);o.slow=Math.max(o.slow||0,2.5);o.sv=Math.max(o.sv||0,.4)});const[a,b]=ppos(tg.p);bigFx(a,b-110,'sk_n04',240,1.1,'pop',{vy:110});fx(a,b,'us_u58',150,.6,0,7);G.pil=G.pil||[];G.pil.push({x:a,y:b,g:5,t:0});G.buffT=Math.max(G.buffT||0,6);G.buffV=Math.max(G.buffV||0,.3);txt(200,200,'오색 축복 · 모든 친구 공격 +30%','#ffd23f',15,1.4);ring(a,b,'#fcd09d',100,.5,6);ring(a,b,'#9ae6ff',70,.45,5)}break;
  case'qiongqi':if(tg){{const cp=tg.p,[vx,vy]=ppos(cp);G.voids=G.voids||[];G.voids.push({x:vx,y:vy,t:0});bigFx(vx,vy,'sk_n03',240,1.3,'pop',{rot:-2.6});
   for(let w=0;w<4;w++)later(()=>{if(!G||state!=='play')return;G.mons.forEach(o=>{if(o.hp<=0||o.boss)return;if(Math.abs(o.p-cp)<170)o.p+=(cp-o.p)*.35})},w*180);
   later(()=>{if(!G||state!=='play')return;G.mons.filter(o=>o.hp>0&&Math.abs(o.p-cp)<120).forEach(o=>hurt(o,dm*.8,u,i));ring(vx,vy,'#d06bff',130,.5,8);ring(vx,vy,'#ffffff',70,.35,4);if(!M.lowfx){G.shake=Math.max(G.shake||0,.35);G.flash=Math.max(G.flash||0,.15)}},800)}hurt(tg,dm,u,i);tg.stun=Math.max(tg.stun||0,tg.boss?.4:1);const[a,b]=ppos(tg.p);fx(a,b-60,'us_u57',110,.45,90,1);deferRunVisual(()=>{fx(a,b,'us_u57',130,.5,0,7);ring(a,b,'#c06bff',80,.5,7);sparks(a,b,'#c06bff',10,240,3.5)},180)}break;
  case'icewing':{let best=tg,bc=0;all.forEach(m=>{const n=all.filter(o=>Math.abs(o.p-m.p)<70).length;if(n>bc){bc=n;best=m}});const L=all.filter(o=>Math.abs(o.p-best.p)<90);L.forEach(o=>{hurt(o,dm,u,i);o.slow=Math.max(o.slow||0,3);o.sv=Math.max(o.sv||0,.5);o.stun=Math.max(o.stun||0,o.boss?.5:1.2)});const[a,b]=ppos(best.p);fx(a,b,'sk_u51b',170,.7);fx(a,b-8,'sk_u51',130,.6);ring(a,b,'#9fd8ff',90,.5,6)}break;
  case'berry':all.slice().sort((a,b)=>b.hp-a.hp).slice(0,3).forEach((o,k)=>later(()=>{if(!G||o.hp<=0)return;hurt(o,dm,u,i);o.burn=Math.max(o.burn||0,3);o.bdm=Math.max(o.bdm||0,dm*.15);const[a,b]=ppos(o.p);fx(a,b-6,'sk_tornado',90,.5,0)},k*120));break;
  case'matcha':{const t0=all.slice().sort((a,b)=>b.p-a.p)[0];const[a,b]=ppos(t0.p);bigFx(a,b-30,'sk_n02',230,.9,'pop');if(!M.lowfx)G.shake=Math.max(G.shake||0,.4)}bigSk('sk_matcha',all);all.forEach(o=>{o.stun=Math.max(o.stun||0,3*(o.boss?.5:1));hurt(o,dm*.5,u,i)});break;
  case'sugar':{const t0=all.slice().sort((a,b)=>b.hp-a.hp)[0];if(t0){const[a,b]=ppos(t0.p);bigFx(a,b-30,'sk_n01',220,.8,'pop');if(!M.lowfx)G.flash=Math.max(G.flash||0,.2)}}all.slice().sort((a,b)=>b.hp-a.hp).slice(0,5).forEach((o,k)=>later(()=>{if(!G||o.hp<=0)return;hurt(o,dm,u,i);const[a,b]=ppos(o.p);fx(a,b-6,'sk_n01b',130,.45);sparks(a,b,'#e8f6ff',6,200,3)},k*110));break;
  case'crystal':{const cp=tg.p,[a,b]=ppos(cp);(c.k==='u51'?bigFx(a,b-40,'sk_crystal',220,1.1,'twist'):fx(a,b-40,'sk_u51b',150,1.1));if(c.k!=='u51')fx(a,b,'sk_u51',120,.6);ring(a,b,'#20d6a0',110,.6,6);
   for(let w=0;w<3;w++)later(()=>{if(!G||state!=='play')return;G.mons.filter(o=>o.hp>0&&Math.abs(o.p-cp)<140).forEach(o=>{hurt(o,dm*(w?.5:1),u,i);o.slow=Math.max(o.slow||0,2.5);o.sv=Math.max(o.sv||0,.45);if(!o.boss)o.p+=(cp-o.p)*.35})},w*300)}break;
  case'mango':for(let k=0;k<12;k++){const o=all[Math.floor(GR()*all.length)];if(o){hurt(o,dm,u,i);const[a,b]=ppos(o.p);fx(a,b-20,'sk_u52',70,.5,40)}}fx(x,y,'sk_u52b',110,.6);break;
  case'disco':bigSk('sk_disco',all);all.forEach(o=>{if(!o.boss)o.rev=3;hurt(o,dm,u,i)});break;
 }
}



/* ---------- 보스 탑: 층마다 보스 하나, 제한 시간 안에 잡기 (덱 사용) ---------- */
const BOSS_ORDER=BOSS_MAP.flat();
function newTower(){warmTower();newRun(1);G.mode='tower';G.r=0;G.coins=350+decoV('start');G.phase='wave';G.wt=20;G.spawnLeft=8;G.spawnT=2;G.st.floors=0;banner('보스 탑 도전! 덱 유닛만 나와요','#c48cff')}
function towerFloor(){G.r++;const f=G.r,k=BOSS_ORDER[(f-1)%BOSS_ORDER.length],b=BOSS[k],re=Math.round(8+f*7);calcBuffs();
 const m=mkMon(b.img,hpBase(re)*(30+f*1.5),28,66);m.boss=b;m.skT=5;m.fly=false;m.armor=.1;G.mons.push(m);G.boss=m;globalThis.NyamEnemyMotionR2?.markBoss(G,m,gfxLv()<=1);G.bwarn=2.2;G.bwarnN=b.n;G.wt=50+Math.min(25,f);G.spawnLeft=6+Math.min(10,f>>1);G.spawnT=2;G.tr=re;
 if(!M.seenBoss)M.seenBoss={};M.seenBoss[b.img]=1;G.shake=.6;SFX.boss();banner(f+'층 · '+b.n+' 등장!','#c48cff')}
function towerReward(f){return{tk:1+Math.floor(f/3),gtk:f%5===0?1:0,gem:f%3===0?2:0}}
function towerClear(m){const f=G.r,rw=towerReward(f);M.tk.n+=rw.tk;M.tk.g+=rw.gtk;M.gem+=rw.gem;G.st.tk+=rw.tk;G.st.gtk+=rw.gtk;G.st.gems+=rw.gem;G.st.floors=f;
 if(f>(M.towerBest||0))M.towerBest=f;saveMeta();G.boss=null;G.wt=12;{const nk=BOSS_ORDER[f%BOSS_ORDER.length];BOSS[nk]&&warm(IM['ms_'+BOSS[nk].img])}G.coins+=Math.round(60+f*25);G.shake=1;G.hs=.25;SFX.win();
 const[x,y]=ppos(m.p);fx(x,y,'fx_firework',160,.9);banner(f+'층 돌파! 뽑기권 +'+rw.tk+(rw.gtk?' · 고급 +1':'')+(rw.gem?' · 보석 +'+rw.gem:''),'#ffd23f')}

/* ---------- 모두 합성: 영웅 ★2끼리(전설 50% 도박)는 직접 하도록 남겨 둠 ---------- */
function mergePairs(){const out=[],GU=(typeof goalScan==='function'&&M.goal)?goalScan().used:[];for(let i=0;i<NC();i++){const a=G.cells[i];if(!a||a.lock)continue;const g=U[a.k].g;if(g>=LEG)continue;if(g>=3&&GU.includes(i))continue;
 for(let j=i+1;j<NC();j++){const b=G.cells[j];if(!b||b.lock||(g>=3&&GU.includes(j)))continue;const sa=a.st||1,sb=b.st||1;const heroPair=g===LEG-1&&U[b.k].g===LEG-1&&sa===2&&sb===2;if(b.k!==a.k&&!heroPair)continue;if(g>=2&&sa!==sb)continue;if(g+1>=3&&(g<2||sa===2)&&!deckOf(g+1).length&&!unlockFirst(g+1))continue;out.push([i,j]);break}}return out}
function unlockFirst(g){if(g>LEG||!M)return false;const c=UD.filter(u=>u.g===g&&!M.un.includes(u.id));if(!c.length)return false;const k=c[Math.floor(GR()*c.length)].id;M.un.push(k);M.deck[g]=M.deck[g]||[];if(M.deck[g].length<3)M.deck[g].push(k);saveMeta();
 if(G){banner('첫 '+GN[g]+' 친구 열림! '+U[k].n,GC[g]);G.flash=Math.max(G.flash||0,.3)}return true}
function mergeCount(){return G?mergePairs().length:0}
function mergeAll(keepLayout=false){let n=0,guard=0;while(guard++<40){const p=mergePairs();if(!p.length)break;const used=new Set();for(const[i,j]of p){if(used.has(i)||used.has(j))continue;used.add(i);used.add(j);const a=G.cells[i],b=G.cells[j];if(!a||!b)continue;const g=U[a.k].g;
  if(g<2||(a.st||1)===2)mergeAt(i,j);else{G.cells[i]=null;b.st=2;b.born=.4;const[x,y]=cellC(j);fx(x,y,'fx_firework',70,.5)}n++}}
 if(keepLayout!==true)arrange();if(n){SFX.merge();notify('모두 합성! '+n+'번'+(keepLayout===true?'':' · 근거리는 앞, 원거리는 안쪽으로'),{p:1,d:1.8,key:'mergeall'});G.st.merges+=n}else{toast(keepLayout===true?'합칠 짝이 없어요':'합칠 짝이 없어요 · 자리만 정리했어요',1.4)}}
// 자동 정리 (v105c): 잠금 유닛은 제자리, 큰 유닛부터, 근거리는 바깥·원거리는 안쪽. 자리가 없으면 대기(사라지지 않음)
function arrange(quiet){const n=NC(),units=[];G.cells.forEach((c,i)=>{if(c)units.push([i,c])});const fixed=units.filter(([,c])=>c.lock),move=units.filter(([,c])=>!c.lock);
 G.cells=Array(n).fill(null);fixed.forEach(([i,c])=>{G.cells[i]=c});
 const outer=i=>{const r=Math.floor(i/GCOL),c=i%GCOL;return r===0||r===GROW-1||c===0||c===GCOL-1},ord={melee:0,mid:1,ranged:2};
 move.sort((a,b)=>((b[1].w||1)*(b[1].h||1))-((a[1].w||1)*(a[1].h||1))||ord[U[a[1].k].rc]-ord[U[b[1].k].rc]||U[b[1].k].g-U[a[1].k].g);
 for(const[,c] of move){let w=c.w||1,h=c.h||1;let cand=[];for(let i=0;i<n;i++)if(spanFree(i,w,h))cand.push(i);
  if(!cand.length&&w!==h){for(let i=0;i<n;i++)if(spanFree(i,h,w))cand.push(i);if(cand.length){c.w=h;c.h=w}}
  if(!cand.length){waitPush(c.k,c.st,quiet);continue}
  let best;if(w*h===1){const rc=U[c.k].rc,pf=cand.filter(i=>rc==='ranged'?!outer(i):outer(i));best=(pf.length?pf:cand)[rc==='ranged'&&!pf.length?cand.length-1:0]}else best=cand[0];
  G.cells[best]=c;c.flip=null}}

/* ---------- 사용자 스킬: 기력을 모아 쓰는 큰 기술 (쿨타임 김) ---------- */
// ---------- 내 스킬: 하나만 골라 들고 가요 (홈에서 진주로 강화) ----------
const PSK=[
 {id:'frz',n:'얼음 땡',tag:'시간 벌기',cost:40,cd:60,c:'#5ec8ff',ic:'snow',d:L=>`모든 몬스터 ${(3+.3*L).toFixed(1)}초 꽁꽁 (보스 ${(1+.15*L).toFixed(1)}초)`,why:'몬스터가 몰려 숨 막힐 때'},
 {id:'zap',n:'번개',tag:'보스 사냥꾼',cost:30,cd:45,c:'#ffd23f',ic:'bolt',d:L=>`가장 센 적 3마리 낙뢰 · 보스에게 최대 체력의 ${5+L}%`,why:'보스가 안 잡힐 때'},
 {id:'met',n:'메테오',tag:'광역 청소',cost:70,cd:90,c:'#ff7a3d',ic:'meteor',d:L=>`몬스터가 가장 많은 곳에 운석 · 위력 ${100+15*(L-1)}% + 화상`,why:'떼로 몰려올 때'},
 {id:'rage',n:'응원단',tag:'유닛 폭주',cost:50,cd:70,c:'#ff8838',ic:'mega',d:L=>`${(8+.4*L).toFixed(1)}초 동안 모든 유닛 공격력·공격속도 +${25+5*L}%`,why:'유닛이 강할수록 더 세짐'},
 {id:'gold',n:'황금 비',tag:'부자 되기',cost:50,cd:75,c:'#ffb800',ic:'bag',d:L=>`코인 즉시 지급(라운드 비례 ×${(1+.15*(L-1)).toFixed(2)}) · ${8+L}초 동안 처치 코인 2배`,why:'초반에 빨리 크고 싶을 때'},
 {id:'vac',n:'냠냠 청소기',tag:'숫자 줄이기',cost:45,cd:60,c:'#9b7bff',ic:'swirl',d:L=>`가장 약한 몬스터 ${5+L}마리를 한 번에 빨아들여요 (보스 제외)`,why:'몬스터 수가 100에 가까울 때'},
 {id:'jar',n:'간식 폭탄',tag:'간식 통 정리',cost:35,cd:50,c:'#5fd38a',ic:'bomb',d:L=>`통 속 작은 간식 ${30+3*L}%를 터뜨려 코인으로 · 같은 간식끼리 끌어당김`,why:'간식 통이 꽉 찰 때'}];
const PSX=[30],PSY=449;
function myPS(){return PSK.find(s=>s.id===(M.psk||'frz'))||PSK[0]}
function psLv(id){return (M.pskLv&&M.pskLv[id])||1}
function psReady(s){return (G.en||0)>=s.cost&&!((G.pcd||{})[s.id]>0)}
function heroDm(){return DM('hm')*heroDm0()}
function heroDm0(){const ds=G.cells.map((c,i)=>c?unitDmg(i):0).filter(x=>x).sort((a,b)=>b-a).slice(0,3);const base=ds.length?ds.reduce((a,b)=>a+b,0)/ds.length:hpBase(G.r)*.2;return base*.7*(1+hval('hatk')+eqv('hatk'))*WMUL[wgr()]}
function heroTick(dt){pilotStep(dt);if(G.mode==='tower'&&!G.cells.some(c=>c))return;G.hs3=G.hs3||[8,12,20];G.hbuffT=Math.max(0,(G.hbuffT||0)-dt);G.hskT=Math.max(0,(G.hskT||0)-dt);G.hult=Math.max(0,(G.hult||0)-dt);G.hwin=Math.max(0,(G.hwin||0)-dt);
 const J=myJob();if(!G.hs3||G.hs3.job!==J.id){G.hs3=J.sk.map(s=>s.cd*.6);G.hs3.job=J.id}
 for(let k=0;k<3;k++)G.hs3[k]-=dt;if(M.autoPS&&typeof psReady==='function'&&G.mons.length&&psReady(myPS())&&!(G.autoPST>0)){G.autoPST=1;castPS(myPS(),'auto')}G.autoPST=(G.autoPST||0)-dt;const al=G.mons.filter(targetable);const front=()=>al.slice().sort((a,b)=>b.p-a.p);const dense=()=>{let best=null,bn=0;for(const m of al){const[a,b]=ppos(m.p);const n=inArea(a,b,90).length;if(n>bn){bn=n;best=m}}return best};
 const say=(k,c)=>{txt(pilotX()+14,PSY-52,J.sk[k].n+'!',c||J.c,13,.9);G.hskT=.55};
 const cast=k=>{const D=heroDm();
  if(J.id==='dragon'){const burn=o=>{o.burn=Math.max(o.burn||0,4);o.bdm=Math.max(o.bdm||0,D*.18)};
    if(k===0){front().slice(0,6).forEach((o,i)=>{const[a,b]=ppos(o.p);later(()=>{if(G&&o.hp>0){hurt(o,D*2.8,null);burn(o);fx(a,b,'hero_m_dragon',90,.45,0,7)}},i*55)});fx(200,215,fxT('streak','#ff7a2a'),300,.35);if(!M.lowfx)G.shake=Math.max(G.shake||0,.2)}
    if(k===1){const t=dense();if(t){const[a,b]=ppos(t.p);inArea(a,b,95).forEach(o=>{hurt(o,D*2.2,null);o.stun=Math.max(o.stun||0,o.boss?.6:2);burn(o)});fx(a,b-20,fxT('arc','#ff7a2a'),170,.35);fx(a,b,'hero_m_dragon',150,.55,0,7);if(!M.lowfx)G.shake=Math.max(G.shake||0,.25)}}
    if(k===2){if(!M.lowfx){G.flash=Math.max(G.flash||0,.35);G.shake=Math.max(G.shake||0,.45)}fx(200,180,'hero_m_dragon',330,1.1,-20,3);al.forEach((o,i)=>{const[a,b]=ppos(o.p);later(()=>{if(G&&o.hp>0){hurt(o,D*1.6,null);burn(o);if(i<10)fx(a,b,'hero_m_dragon',80,.4,0,7)}},120+i*25)})}}
  if(J.id==='pat'){if(k===0){front().slice(0,5).forEach((o,i)=>{const[a,b]=ppos(o.p);later(()=>{if(G&&o.hp>0){hurt(o,D*2.5,null);boom(a,b,'#fff3c4',false)}},i*60)})}
   if(k===1){const t=front()[0];if(t){const[a,b]=ppos(t.p);inArea(a,b,90).forEach(o=>hurt(o,D*1.8,null));boom(a,b,'#ffa66b',true)}}
   if(k===2){al.forEach(o=>{o.slow=Math.max(o.slow||0,10);o.sv=Math.max(o.sv||0,.25)});al.slice(0,6).forEach(o=>{const[a,b]=ppos(o.p);ring(a,b,'#fff3c4',18,.35,2)})}}
  if(J.id==='boba'){if(k===0){const t=front()[0];for(let i=0;i<3;i++)later(()=>{if(G&&t&&t.hp>0)G.hb.push({x:pilotX()+(eqMt()?12:0)+16,y:PSY-24,t,dm:D*1.2,s:0})},i*110)}
   if(k===1){const t=al.slice().sort((a,b)=>(b.boss?1e12:0)+b.hp-((a.boss?1e12:0)+a.hp))[0];if(t){const[a,b]=ppos(t.p);hurt(t,D*6,null,null,true);boom(a,b,'#b88a5a',true)}}
   if(k===2){const t=dense();if(t){const[a,b]=ppos(t.p);inArea(a,b,100).forEach(o=>{hurt(o,D*1.5,null);o.slow=3;o.sv=.4});boom(a,b,'#bfefff',true)}}}
  if(J.id==='cotton'){if(k===0){const t=dense();if(t){const[a,b]=ppos(t.p);inArea(a,b,100).forEach(o=>{hurt(o,D*2,null);o.slow=2;o.sv=.4});boom(a,b,'#fee3c5',true)}}
   if(k===1){let t=front()[0];const hit=new Set();for(let n=0;n<4&&t;n++){hit.add(t);const[a,b]=ppos(t.p);hurt(t,D*1.8,null);sparks(a,b,'#c79bff',6,180,3);t=al.filter(o=>!hit.has(o)).sort((p,q)=>{const[x1,y1]=ppos(p.p),[x2,y2]=ppos(q.p);return Math.hypot(x1-a,y1-b)-Math.hypot(x2-a,y2-b)})[0]}}
   if(k===2){G.sugarT=6;G.sugarD=D*.6}}
  if(J.id==='jelly'){if(k===0){G.hbuffT=6;G.hbuffV=.2;G.cells.forEach((c,i)=>{if(c){const[x,y]=cellC(i);ring(x,y-10,'#5fd38a',36,.5,4)}})}
   if(k===1){const c=Math.round(10+G.r*1.5);G.coins+=c;txt(pilotX()+30,PSY-30,'+'+c,'#ffb800',15,1)}
   if(k===2){front().slice(0,8).forEach(o=>{o.stun=Math.max(o.stun||0,o.boss?1:3);const[a,b]=ppos(o.p);sparks(a,b,'#5fd38a',5,120,3)})}}
  say(k)};
 G.hsf=G.hsf||[0,0,0];for(let k=0;k<3;k++){G.hsf[k]=Math.max(0,G.hsf[k]-dt*1.6);if(G.hs3[k]<=0&&(al.length||(J.id==='jelly'&&k<2))){G.hs3[k]=J.sk[k].cd;G.hsf[k]=1;cast(k)}}
 if(G.sugarT>0){G.sugarT-=dt;G.sugarTick=(G.sugarTick||0)-dt;if(G.sugarTick<=0){G.sugarTick=1;al.forEach(o=>{hurt(o,G.sugarD,null);if(VR()<.3){const[a,b]=ppos(o.p);sparks(a,b,'#fff',3,80,2)}})}}
 G.hcd=(G.hcd||1)-dt;G.hat=Math.max(0,(G.hat||0)-dt);if(G.hcd>0)return;const tg=G.mons.filter(targetable).sort((a,b)=>b.p-a.p)[0];if(!tg)return;G.hcd=J.rate/(1+hval('spd'));G.hat=.3;const dm=heroDm()*J.mul;
 G.hb=G.hb||[];G.hb.push({x:pilotX()+(eqMt()?12:0)+16,y:PSY-24,t:tg,dm,s:0,sp:J.splash})}
function heroShots(dt){if(!G.hb)return;
 // Drawing continues in menus/countdown; combat state advances only with the active simulation.
 const advance=state==='play'&&!paused&&!(G.cnt>0);
 if(advance){for(const b of G.hb){if(b.t.hp<=0){b.done=1;continue}const[a,c]=ppos(b.t.p),dx=a-b.x,dy=c-b.y,d=Math.hypot(dx,dy),v=520*dt;b.ang=Math.atan2(dy,dx);if(d<v+8){b.done=1;const cr=GR()<.05+hval('crit')?2:1;if(b.sp){inArea(a,c,b.sp).forEach(o=>hurt(o,b.dm*cr*(o===b.t?1:.5),null))}else hurt(b.t,b.dm*cr,null);sparks(a,c,myJob().shot,4,140,2.5);if(heroSheet())fxAnim(a,c,'hero_'+(M.heroSex==='f'?'f':'m')+'_'+myJob().id,4,2,1,54,60,.3,.5,7)}else{b.x+=dx/d*v;b.y+=dy/d*v}}
 G.hb=G.hb.filter(b=>!b.done)}
 const im=IM['us_'+heroK()],hsh=heroSheet();for(const b of G.hb){const angle=Number.isFinite(b.ang)?b.ang:0;if(hsh){const ab=globalThis.NyamAdaptiveCombat?.beginBillboard?.(b.x,b.y);cx.save();try{cx.translate(b.x,b.y);cx.rotate(globalThis.NyamAdaptiveCombat?.projectAngle?.(angle)??angle);heroCell(hsh,6,-22,-25,44,50)}finally{cx.restore();globalThis.NyamAdaptiveCombat?.endBillboard?.(ab)}}else if(im&&im.width){const cw=im.width/4,ch=im.height/2;const ab=globalThis.NyamAdaptiveCombat?.beginBillboard?.(b.x,b.y);cx.save();try{cx.translate(b.x,b.y);cx.rotate(globalThis.NyamAdaptiveCombat?.projectAngle?.(angle)??angle);cx.drawImage(im,2*cw,ch,cw,ch,-13,-13,26,26)}finally{cx.restore();globalThis.NyamAdaptiveCombat?.endBillboard?.(ab)}}else{cx.beginPath();cx.arc(b.x,b.y,5,0,7);cx.fillStyle=myJob().shot;cx.fill()}}}
function drawHero(){const x=pilotX()+(eqMt()?12:0),y=PSY+20,im=IM['us_'+heroK()],sz=60,hop=G.hat>0?Math.sin(G.hat/.3*Math.PI)*4:Math.abs(Math.sin(T*2.5))*1.5;
 cx.beginPath();cx.ellipse(x,y,20,5,0,0,7);cx.fillStyle='rgba(86,56,44,.18)';cx.fill();
 const hs=heroSheet();if(hs){const f=G.hult>0?3:G.hskT>0?2:G.hat>0?1:G.hwin>0?5:0,w=70,h2=79,bob=f===0?Math.sin(T*3)*1.2:0,sc=f===3?1.12:1;gearRig(cx,x,y+4,w,T,lf=>{cx.save();cx.translate(x,y+4-lf);cx.scale(sc,sc);heroCell(hs,f,-w/2,-h2+bob,w,h2);cx.restore()},0);drawPet(cx,x-20,y+6,28,T)}
 else{const hi=IM['hero_'+(M.heroSex==='f'?'f':'m')];if(hi&&hi.width){const s2=66,lean=G.hat>0?Math.sin(G.hat/.3*Math.PI):0;cx.save();cx.translate(x,y+2);cx.rotate(lean*.12);cx.scale(1+lean*.06,1-lean*.05+Math.sin(T*3)*.012);cx.drawImage(hi,-s2/2,-s2-hop,s2,s2);cx.restore();if(lean>.3){sparks(x+20,y-40,myJob().c,1,90,2)}}}
 if(false){const cw=im.width/4,ch=im.height/2;cx.drawImage(im,(G.hat>.12?1:0)*cw,0,cw,ch,x-sz/2,y-sz-hop+4,sz,sz)}
 label('Lv'+heroLv(),x,y-sz-8,9,'#fff','center','rgba(168,101,72,.9)');if(G.hbuffT>0){cx.globalAlpha=.5+Math.sin(T*8)*.3;cx.beginPath();cx.ellipse(x,y,26,8,0,0,7);cx.strokeStyle='#ffd23f';cx.lineWidth=3;cx.stroke();cx.globalAlpha=1}}
const HSKX=[92,121,150],HSKY=449;
function drawHeroSk(){const J=myJob();if(!J.sk||!G.hs3)return;G.hsf=G.hsf||[0,0,0];
 for(let k=0;k<3;k++){const x=HSKX[k],y=HSKY,cd=Math.max(0,G.hs3[k]),mx=J.sk[k].cd,R0=12,fl=G.hsf[k]||0;
  cx.beginPath();cx.arc(x,y,R0+fl*5,0,7);cx.fillStyle=cd>0?'#efe8e3':J.c;cx.fill();cx.lineWidth=2;cx.strokeStyle='#fff';cx.stroke();
  if(cd>0){cx.beginPath();cx.moveTo(x,y);cx.arc(x,y,R0,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,cd/mx));cx.closePath();cx.fillStyle='rgba(90,72,60,.32)';cx.fill()}
  if(fl>0){cx.beginPath();cx.arc(x,y,R0+8*(1-fl)+4,0,7);cx.strokeStyle=J.c;cx.globalAlpha=fl;cx.lineWidth=3;cx.stroke();cx.globalAlpha=1}
  label(J.sk[k].n[0],x,y+.5,12,cd>0?'#9a7f8c':'#fff','center',cd>0?0:'rgba(86,56,44,.7)');
  if(cd>0)label(cd>=10?Math.ceil(cd)+'':cd.toFixed(cd<1?1:0),x,y+19,9,'#7a675a','center',0)}}
function drawPSkills(){G.pcd=G.pcd||{};const s=myPS(),x=PSX[0]+30,y=PSY+6,ready=psReady(s),cdl=G.pcd[s.id]||0,R0=ready?19+Math.sin(T*7)*1.5:16;drawHero();
 if(ready){cx.save();cx.globalCompositeOperation='lighter';const gg=cx.createRadialGradient(x,y,4,x,y,44);gg.addColorStop(0,s.c+'cc');gg.addColorStop(1,s.c+'00');cx.fillStyle=gg;cx.beginPath();cx.arc(x,y,44,0,7);cx.fill();cx.restore()}
 cx.beginPath();cx.arc(x,y,R0,0,7);cx.fillStyle=ready?s.c:'#e9e3df';cx.fill();cx.lineWidth=3;cx.strokeStyle='#fff';cx.stroke();
 if(cdl>0){cx.beginPath();cx.moveTo(x,y);cx.arc(x,y,R0,-Math.PI/2,-Math.PI/2+Math.PI*2*(cdl/s.cd));cx.closePath();cx.fillStyle='rgba(90,72,60,.35)';cx.fill()}
 else if(!ready){cx.beginPath();cx.arc(x,y,R0,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,(G.en||0)/s.cost));cx.strokeStyle=s.c;cx.lineWidth=3;cx.stroke()}
 if(ready){cx.beginPath();cx.arc(x,y,R0+3+Math.sin(T*6)*2,0,7);cx.strokeStyle=s.c;cx.globalAlpha=.6;cx.lineWidth=3;cx.stroke();cx.globalAlpha=1}
 cx.font=(ready?'20px':'16px')+' sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(s.ic,x,y);
 label(cdl>0?Math.ceil(cdl)+'초':String(s.cost),x,y+(ready?27:24),10,'#fff','center','rgba(86,56,44,.85)');drawHeroSk();
 if(ready&&!M.autoPS){const bx=x+8,by=y-34+Math.sin(T*6)*3;label('궁극기 터치!',bx,by,14,'#fff','left','#ff6a1a')}}
function psTap(x,y){if(G.hs3){const J=myJob();let bk=-1,bd=21;for(let k=0;k<3;k++){const d=Math.hypot(x-HSKX[k],y-HSKY);if(d<bd){bd=d;bk=k}}if(bk>=0){const k=bk;const cd=Math.max(0,G.hs3[k]);toast(J.sk[k].n+' · '+J.sk[k].d+(cd>0?' · '+Math.ceil(cd)+'초 남음':' · 곧 사용!'),2.2);return true}}if((Math.hypot(x-PSX[0]-12,y-PSY)<30&&x<76)||Math.hypot(x-PSX[0]-30,y-PSY-6)<26){castPS(myPS(),'manual');return true}return false}
function castPS(s){G.pcd=G.pcd||{};if(!psReady(s)){toast(G.pcd[s.id]>0?s.n+' 쿨타임 '+Math.ceil(G.pcd[s.id])+'초':'기력이 모자라요 ('+s.cost+' 필요)',1.4);SFX.warn();return}
 const L=psLv(s.id),pm=1+.15*(L-1);G.en-=s.cost;G.pcd[s.id]=s.cd*(1-.02*(L-1));G.hult=1.3;G.ult={t:0,s};vib(45);G.shake=Math.max(G.shake||0,.35);ring(200,240,s.c,260,.7,14,2);ring(200,240,'#fff',180,.5,6);sparks(200,240,s.c,40,380,5);const all=G.mons.filter(targetable);const base=hpBase(Math.max(1,G.r));
 if(s.id==='frz'){all.forEach(o=>{o.stun=Math.max(o.stun,o.boss?1+.15*L:3+.3*L);o.frz=1});G.flash=.5;SFX.freeze();banner('얼음 땡! 모두 멈춰!','#5ec8ff');fxAnim(200,245,'ps_frz',4,2,8,400,450,1.1);all.slice(0,6).forEach((o,k)=>{const[a,b]=ppos(o.p);deferRunVisual(()=>fxAnim(a,b,'ps_frz',4,2,8,110,124,.8),k*70)})}
 if(s.id==='zap'){const tg=all.slice().sort((a,b)=>b.hp-a.hp).slice(0,3);G.bolts=[];tg.forEach((o,k)=>{const[a,b]=ppos(o.p);fxAnim(a,b+14,'ps_zap',4,1,4,96,216,.55,1);later(()=>{if(!G||o.hp<=0)return;hurt(o,o.boss?Math.max(base*6*pm,o.mh*(.05+.01*L)):base*6*pm,null,null,true);boom(a,b,'#ffd23f',false)},180)});SFX.zap();G.shake=.7;banner('번개 낙뢰!','#ffd23f')}
 if(s.id==='met'){let best=null,bn=0;for(const m of all){const[a,b]=ppos(m.p);const n=inArea(a,b,120).length;if(n>bn){bn=n;best=[a,b]}}if(!best)best=[200,240];
  G.met={x:best[0],y:best[1],t:.55};later(()=>{if(!G)return;inArea(best[0],best[1],140).forEach(o=>{hurt(o,o.boss?Math.min(base*12*pm,o.mh*.1):base*9*pm,null,null,true);o.burn=4;o.bdm=base*.4*pm});fx(best[0],best[1],'fx_firework',260,.8);G.shake=1.4;SFX.fire();SFX.stomp()},550);banner('메테오 낙하!','#ff7a3d')}
 if(s.id==='rage'){G.buffT=8+.4*L;G.buffV=.25+.05*L;G.rageT=G.buffT;G.flash=.3;SFX.win();banner('응원단 출동! 모두 힘내!','#ff8838');G.cells.forEach((c,i)=>{if(c){const[x,y]=cellC(i);fx(x,y-20,'sk_buff',54,.9,-30)}})}
 if(s.id==='gold'){const c=Math.round((40+G.r*6)*pm);G.coins+=c;coinFly(200,300,8);G.goldT=8+L;SFX.jack();banner('황금 비! 코인 +'+fmt(c)+' · 처치 코인 2배','#ffb800');for(let k=0;k<14;k++)setTimeout(()=>G&&fx(30+VR()*340,80+VR()*300,'u_rw_coin',30,.9,60),k*60)}
 if(s.id==='vac'){const tg=all.filter(o=>!o.boss).sort((a,b)=>a.hp-b.hp).slice(0,5+L);tg.forEach((o,k)=>{const[a,b]=ppos(o.p);fx(a,b,'fx_puff',60,.5);later(()=>{if(o.hp>0){o.hp=0;kill(o)}},120+k*50)});G.vac={t:.9};SFX.stomp();banner('냠냠 청소기! '+tg.length+'마리 쏙!','#9b7bff')}
 if(s.id==='jar'){const F=G.fruits.slice().sort((a,b)=>a.r-b.r),n=Math.ceil(F.length*(.3+.03*L));let c=0;F.slice(0,n).forEach(f=>{f.dead=1;c+=FCOIN[f.t]*2+2;fx(f.x,jy(f.y),'fx_firework',f.r*3,.5)});G.fruits=G.fruits.filter(f=>!f.dead);
  c=Math.round(c*(1+G.r/30)*pm);G.coins+=c;const byT={};G.fruits.forEach(f=>(byT[f.t]=byT[f.t]||[]).push(f));for(const t in byT){const L2=byT[t];if(L2.length>1){const mx=L2.reduce((a,f)=>a+f.x,0)/L2.length;L2.forEach(f=>{f.vx+=(mx-f.x)*3;f.vy-=120})}}
  G.shake=.6;SFX.jack();banner('간식 폭탄! 코인 +'+fmt(c),'#5fd38a')}}
function drawPSFx(){if(G.bolts){for(const b of G.bolts){if(Number.isFinite(b.seed))continue;cx.globalAlpha=Math.max(0,b.t/.35);cx.strokeStyle='#fff6a0';cx.lineWidth=4;cx.beginPath();let x=b.x,y=0;cx.moveTo(x,y);while(y<b.y){y+=24;x=b.x+(VR()-.5)*26;cx.lineTo(x,Math.min(y,b.y))}cx.stroke();cx.strokeStyle='#ffd23f';cx.lineWidth=2;cx.stroke();cx.globalAlpha=1}}
 if(G.met){const k=1-G.met.t/.55;const x=G.met.x+80*(1-k),y=G.met.y-260*(1-k);cx.beginPath();cx.arc(x,y,18+10*k,0,7);const gr=cx.createRadialGradient(x,y,2,x,y,30);gr.addColorStop(0,'#fff6c0');gr.addColorStop(.5,'#ff9a3d');gr.addColorStop(1,'rgba(255,80,40,0)');cx.fillStyle=gr;cx.fill();cx.strokeStyle='rgba(255,140,60,.5)';cx.lineWidth=10;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x+60,y-150);cx.stroke()}}

const GLOW={};
function skinSet(k,id){M.skin=M.skin||{};if(id)M.skin[k]=id;else delete M.skin[k];saveMeta();['us_','uc_'].forEach(p=>{if(p==='uc_'&&!UC_ART.includes(k)&&!id)return;const i=new Image();i.onload=()=>warm(i);i.src=src(skinNm(p+k));IM[p+k]=i});for(const key in GLOW)if(key.startsWith(k))delete GLOW[key]}
const skinOwnN=()=>(M.skins||[]).length;
function glowOf(k,im,fr,col){const key=k+fr+col;if(GLOW[key])return GLOW[key];const S0=200,P=20,c=document.createElement('canvas');c.width=c.height=S0+P*2;const x=c.getContext('2d');const cw=im.width/4,ch=im.height/2;
 x.shadowColor=col;x.shadowBlur=22;x.shadowOffsetX=2000;x.drawImage(im,fr*cw,0,cw,ch,P-2000,P,S0,S0);x.shadowBlur=10;x.drawImage(im,fr*cw,0,cw,ch,P-2000,P,S0,S0);GLOW[key]=c;return c}
/* ---------- 첫 판 안내 (한 번만) ---------- */
const TUT=[{s:'뽑기 버튼을 눌러 친구를 불러요!',at:()=>{const b=BAR[0];return[b.x+b.w/2,b.y+b.h/2,b]},ok:()=>G.st.summons>=2},
 {s:'같은 친구가 생겼어요!\n뽑기를 또 누르면 알아서 합쳐요',s2:'같은 친구가 나올 때까지\n뽑기를 계속 눌러요',at:()=>{const b=BAR[0];return[b.x+b.w/2,b.y+b.h/2,b]},ok:()=>G.st.merges>=1,skip:25},
 {s:'통을 톡 눌러 간식을 떨어뜨려요\n같은 간식이 닿으면 코인!',at:()=>[200,JT+70],ok:()=>(G.st.drops||0)>=2},
 {s:'왼쪽 아래가 내 캐릭터예요!\n기력이 차면 눌러서 궁극기',at:()=>[PSX[0]+10,PSY],ok:()=>G.tutT>5}];
function tutTick(dt){if(M.tut||G.mode==='tower'||G.tutS==null)return;G.tutT=(G.tutT||0)+dt;const st=TUT[G.tutS];if(!st){M.tut=1;saveMeta();G.tutS=null;toast('준비 끝! 즐거운 냠냠 디펜스 되세요',2);return}
 if(st.ok()||(st.skip&&G.tutT>st.skip&&!G.cells.some((a,i)=>a&&G.cells.some((b,j)=>b&&j!==i&&b.k===a.k)))){G.tutS++;G.tutT=0;SFX.coin()}}
function drawTut(){if(M.tut||G.tutS==null||G.mode==='tower')return;const st=TUT[G.tutS];if(!st)return;const[x,y,rect]=st.at();const by=Math.sin(T*6)*6;
 const lines=((st.s2&&!mergeCount())?st.s2:st.s).split('\n');cx.font='15px Jua';const w=Math.max(...lines.map(l=>cx.measureText(l).width))+28,h=lines.length*20+16;let bx=Math.max(8,Math.min(392-w,x-w/2)),byy=y-44-h;
 rr(bx,byy,w,h,14);cx.fillStyle='rgba(255,136,56,.95)';cx.fill();cx.lineWidth=3;cx.strokeStyle='#fff';cx.stroke();lines.forEach((l,i)=>label(l,bx+w/2,byy+18+i*20,15,'#fff','center',0));
 // W-04: 버튼을 가리키는 단계는 글자 위에 원을 그리지 않고 버튼 테두리를 반짝이고, 손가락은 글자 없는 오른쪽 아래 모서리에(버튼 문구가 그대로 읽힘)
 if(rect){const p=(Math.sin(T*6)+1)/2;rr(rect.x-3-p*2,rect.y-3-p*2,rect.w+6+p*4,rect.h+6+p*4,18);cx.strokeStyle='rgba(255,255,255,'+(.6+.4*p)+')';cx.lineWidth=4;cx.stroke();rr(rect.x-1,rect.y-1,rect.w+2,rect.h+2,16);cx.strokeStyle='rgba(255,136,56,.95)';cx.lineWidth=2;cx.stroke()}
 else{cx.beginPath();cx.arc(x,y,20+Math.sin(T*6)*3,0,7);cx.strokeStyle='rgba(255,136,56,.7)';cx.lineWidth=3;cx.stroke()}
 {const px=rect?rect.x+rect.w-14:x+5,py=rect?rect.y+rect.h+6+by:y+20+by,rp=(T*1.6)%1;cx.save();cx.globalAlpha=1-rp;cx.lineWidth=3;cx.strokeStyle='#fff';cx.beginPath();cx.arc(px,py-14,8+rp*16,0,7);cx.stroke();cx.globalAlpha=1;cx.beginPath();cx.arc(px,py-14,9,0,7);cx.fillStyle='rgba(255,255,255,.9)';cx.fill();cx.lineWidth=3;cx.strokeStyle='#ff8838';cx.stroke();cx.restore()}}
/* ---------- 스킬 엔진 ---------- */
function castNext(i){const c=G.cells[i],u=U[c.k];const acts=u.sks.filter(s=>s.k==='act'),ults=u.sks.filter(s=>s.k==='ult');
 c.cn=(c.cn||0)+1;let s;if(ults.length&&(c.cn%3===0||!acts.length))s=ults[(c.un=(c.un||0)+1)%ults.length];else s=acts[(c.an=(c.an||0)+1)%acts.length];if(s)castGen(i,s)}
const SFX_OF={beam:'fx_spark',line:'fx_splash',nova:'fx_firework',rain:'sk_u52',freeze:'sk_u51',pull:'sk_u51b',stunAll:'fx_star',buff:'sk_buff',judg:'fx_firework',meteor:'fx_firework',glacier:'sk_u51b',bless:'sk_buff'};
function castGen(i,s){const c=G.cells[i],u=U[c.k],[x,y]=cellC(i);if(s&&s.k!=='ult'&&!M.lowfx&&gfxLv()>=2)ring(x,y,GC[u.g]||'#fff',CW*.55,.3,3); // 스킬 시전 고리(필살기와 구분, v105f)
 ultDecoCast(c.k,s,x,y);if(s.k==='ult'&&uElem(c.k))rm('ult_'+uElem(c.k)+'_pre',.4,1,.15);if(s.e==='sig'){castSkill(i);return}if(s.k==='ult'&&(ULT_CFG.sigLink||[]).includes(u.id)&&SIGN[u.sk]){castSkill(i,(ULT_CFG.sigScale||{})[u.id]||1,!ULT_CFG.sigAwaken);return}
 const all=G.mons.filter(targetable);if(!all.length&&s.e!=='buff'&&s.e!=='bless')return;
 const dm=unitDmg(i)*s.p,big=s.k==='ult',own=UNOP.has(u.id)&&!(s.e==='rain'&&u.id==='u52')&&!(/freeze|glacier|pull/.test(s.e)&&u.id==='u51')&&!['buff','bless','stunAll'].includes(s.e),img=(big&&u.ufx)||(own?'us_'+u.id:SFX_OF[s.e]||'fx_firework'),cl=own&&!(big&&u.ufx)?(s.e==='rain'||s.e==='line'?6:7):undefined;SFX.skill();({freeze:SFX.freeze,glacier:SFX.freeze,beam:SFX.zap,judg:SFX.zap,stunAll:SFX.stomp,nova:SFX.fire,meteor:SFX.fire}[s.e]||(()=>0))();
 skAura(x,y,u.g>LEG?'#ff9a56':GC[u.g],s.n+'!',big);if(big){awaken(i);ultPresent(c.k,{i,x,y,g:u.g,n:s.n})}
 let nAt=0;const at=(m,sz)=>{if(nAt++>5)return;const[a,b]=ppos(m.p);fx(a,b,img,sz||90,.55,0,cl);if(u.g>=LEG)sparks(a,b,u.g>LEG?'#fcd09d':GC[u.g],big?10:5,200,3)};
 const dense=()=>{let best=all[0],bn=0;for(const m of all.slice(0,30)){const[a,b]=ppos(m.p);const n=inArea(a,b,100).length;if(n>bn){bn=n;best=m}}return best};
 const strong=()=>all.reduce((a,b)=>b.hp>a.hp?b:a);
 switch(s.e){
  case'beam':{const t=strong();hurt(t,dm*(t.boss?2:1),u,i,true);at(t,130);break}
  case'line':{const t=strong(),sg=ppos(t.p)[2];all.filter(o=>ppos(o.p)[2]===sg).forEach(o=>{hurt(o,dm,u,i);at(o,60)});break}
  case'nova':{const t=dense();const[a,b]=ppos(t.p);inArea(a,b,110).forEach(o=>hurt(o,dm,u,i));fx(a,b,img,170,.6,0,cl);break}
  case'rain':for(let k=0;k<Math.max(6,s.p*3);k++){const o=all[Math.floor(GR()*all.length)];if(o){hurt(o,dm*.45,u,i);at(o,50)}}break;
  case'freeze':{const t=dense();const[a,b]=ppos(t.p);inArea(a,b,130).forEach(o=>{hurt(o,dm,u,i);o.stun=Math.max(o.stun,o.boss?.4:1.5);o.frz=1});fx(a,b,img,160,.7,0,cl);break}
  case'pull':{const t=dense(),tp=t.p;const[a,b]=ppos(t.p);inArea(a,b,150).forEach(o=>{if(!o.boss)o.p=tp+(GR()*20-10);hurt(o,dm,u,i);o.slow=2;o.sv=.5});fx(a,b,img,160,.7,0,cl);break}
  case'stunAll':all.forEach(o=>{o.stun=Math.max(o.stun,o.boss?.2:.8);hurt(o,dm*.5,u,i)});fx(200,250,img,220,.6,0,cl);break;
  case'buff':G.buffT=5;G.buffV=s.p/10;G.cells.forEach((cc,j)=>{if(cc){const[a,b]=cellC(j);fx(a,b,img,60,.6,0,cl)}});break;
  case'judg':{const JL=all.slice().sort((a,b)=>b.hp-a.hp).slice(0,3);ultSix(c.k,s,{targets:JL.map((o,j)=>{const[x,y]=ppos(o.p);return{id:'m'+j,x,y,boss:!!o.boss}})});JL.forEach(o=>{hurt(o,dm*(o.boss?2.5:1),u,i,true);at(o,170)})}break;
  case'meteor':for(let k=0;k<20;k++){const o=all[Math.floor(GR()*all.length)];if(o){if(c.k==='u23'){FoodFX.burst('meteor',...ppos(o.p));P01.meteor(c,...ppos(o.p))}hurt(o,dm*.35,u,i);if(c.k!=='u23')at(o,70)}}break;
  case'glacier':if(c.k==='u61'&&skinOf(c.k)==='u61s1')Stage16.storm(x,y,all);all.forEach(o=>{o.stun=Math.max(o.stun,o.boss?.6:2);o.frz=1;hurt(o,dm*.6,u,i)});if(c.k!=='u61'||skinOf(c.k)!=='u61s1')fx(200,250,img,300,.8,0,cl);break;
  case'bless':G.buffT=8;G.buffV=s.p/8;{const AL=[];G.cells.forEach((cc,j)=>{if(cc){const[x,y]=cellC(j);AL.push({id:String(j),x,y})}});let ctr=null;if(all.length){const t0=dense();const[a0,b0]=ppos(t0.p);ctr={x:a0,y:b0}}ultSix(c.k,s,{allies:AL.slice(0,24),center:ctr,radius:120,buffUntil:(G.ct||0)+8})}if(all.length){const t=dense();const[a,b]=ppos(t.p);inArea(a,b,120).forEach(o=>hurt(o,dm,u,i))}fx(200,250,img,260,.8,0,cl);break;
 }}
function applyProcs(u,m,dm,ci,x,y){if(!u.sks)return;
 for(const s of u.sks){if(s.k!=='proc')continue;const hit=GR()<s.p;
  switch(s.e){
   case'exec':if(hit&&m.hp>0&&!m.boss&&m.hp<m.mh*.15){hurt(m,m.hp+1,u,ci,true);txt(x,y-28,'처형!','#ff8838',14,.6)}break;
   case'armor':if(hit&&m.hp>0)m.ar=4;break;
   case'splash':if(hit)inArea(x,y,48).forEach(o=>{if(o!==m)hurt(o,dm*.5,u,ci)});break;
   case'chain':if(hit){let n=0;for(const o of G.mons){if(o===m||!targetable(o))continue;const[ox,oy]=ppos(o.p);if((ox-x)**2+(oy-y)**2<90*90){hurt(o,dm*.6,u,ci);fx(ox,oy,'fx_spark',22,.3);if(++n>=2)break}}}break;
   case'burn':if(hit&&m.hp>0){m.burn=3;m.bdm=dm*.3}break;
   case'frost':if(hit&&m.hp>0){m.stun=Math.max(m.stun,m.boss?.15:.8);m.frz=1}break;
   case'stun':if(hit&&m.hp>0)m.stun=Math.max(m.stun,m.boss?.1:.5);break;
   case'slow':if(m.hp>0){m.slow=1.5;m.sv=.35}break;
   case'poison':if(hit&&m.hp>0){m.psn=4;m.pdm=dm*.25}break;
   case'coin':if(hit){G.coins+=1}break;
  }}}

/* ---------- 히든 미션 ---------- */
function boardIds(){return G.cells.filter(c=>c).map(c=>c.k)}
function checkMissions(){if(!G||state!=='play')return;G.ms=G.ms||{};const ids=boardIds();if(!ids.length)return;const set=new Set(ids);
 for(const ms of MISSIONS){if(G.ms[ms.id])continue;let ok=false;try{ok=ms.ok(ids,set)}catch(e){}if(ok){G.ms[ms.id]=1;giveMission(ms)}}}
function giveMission(ms){SFX.win();G.shake=.5;banner('히든 미션 '+ms.n+'!','#ffd23f');const rw=ms.rw;let s=[];
 if(rw.coin){const c=Math.round(rw.coin*(1+G.r*.08));G.coins+=c;s.push('코인 +'+fmt(c))}
 if(rw.unit!=null){const i=emptyCell();if(i>=0){const k=pickDeck(rw.unit);putUnit(i,k);s.push(GN[rw.unit]+' '+U[k].n)}else{const c=Math.round(60*(rw.unit+1)*(1+G.r*.08));G.coins+=c;s.push('코인 +'+fmt(c))}}
 if(rw.tk){M.tk.n+=rw.tk;s.push('뽑기권 +'+rw.tk)}if(rw.gtk){M.tk.g+=rw.gtk;s.push('고급 뽑기권 +'+rw.gtk)}if(rw.gem){M.gem+=rw.gem;s.push('보석 +'+rw.gem)}
 if(rw.spd){G.msSpd=(G.msSpd||0)+rw.spd;s.push('이번 판 공속 +'+Math.round(rw.spd*100)+'%')}
 if(rw.mana){G.cells.forEach(c=>{if(c)c.mana=100});s.push('모든 스킬 충전')}
 M.msFound=M.msFound||{};M.msFound[ms.id]=1;saveMeta();setTimeout(()=>{if(G)toast(s.join(' · '),2.6)},900)}

/* ---------- 간식 성장 보상 (위에서 3단계) ---------- */
function fruitReward(t){G.made=G.made||{};const first=!G.made[t];G.made[t]=(G.made[t]||0)+1;const r=FRUIT_RW[t];if(!r)return;
 let s=[];const c=Math.round(r.coin*(1+G.r/20));G.coins+=c;s.push('코인 +'+fmt(c));
 if(r.unit!=null){const i=emptyCell();if(i>=0){const k=pickDeck(r.unit);putUnit(i,k);s.push(GN[r.unit]+' 소환')}}
 if(r.mana)G.cells.forEach(cc=>{if(cc)cc.mana=Math.min(100,cc.mana+r.mana)});if(r.mana)s.push('스킬 게이지 +'+r.mana);
 if(r.tk&&first){M.tk.n+=r.tk;s.push('뽑기권 +'+r.tk);saveMeta()}if(r.gtk&&first){M.tk.g+=r.gtk;s.push('고급 뽑기권 +'+r.gtk);saveMeta()}
 banner(FD[t].n+' 완성! '+s.join(' · '),'#ffd23f');G.shake=Math.max(G.shake||0,.3+t*.05)}

/* ---------- 간식 통 재미: 정리 · 믹서기 · 콤보 ---------- */
// 통이 막힐 즈음 한 번씩 숨통: 꽉 찬 정도를 보고 정리 → 그래도 차면 믹서기
function jarFill(){return G.fruits.reduce((a,f)=>a+f.r*f.r*3.14,0)/((JR-JL)*(JB-JT))}
function jarRoundEnd(r){const c=r-1;if(G.sorting||G.blend||G.fruits.length<3||c<1)return;
 if(c%10===0)jarSort()}
function jarRescue(){if(G.blend||G.sorting)return false;const r=G.r||0;if(r-(G.lastBlend||-99)<4)return false;G.lastBlend=r;G.lastSort=r;blender('넘치기 직전! 믹서기가 구해 줄게요');return true}
function jarSort(){const F=G.fruits.filter(f=>!f.dead);if(F.length<3)return;F.sort((a,b)=>b.r-a.r);let x=JL+2,yb=JB-1,rowH=0;
 for(const f of F){const d=f.r*2;if(x+d>JR-2){x=JL+2;yb-=rowH-4;rowH=0}f.fx0=f.x;f.fy0=f.y;f.tx=x+f.r+GR()*2;f.ty=yb-f.r;x+=d-1;rowH=Math.max(rowH,d);f.vx=f.vy=0}
 G.sorting={t:0,d:.7};toast('간식 정리! 큰 간식은 아래, 작은 간식은 위로',1.6);SFX.coin()}
// 간식 테마 효과(v105d, Codex 간식테마 시험판 기반): 착지 말랑 변형·테마 입자·소리. 그림·소리만 바꾸고 충돌 반경·물리·코인·저장은 그대로
// 설정은 THEMES[id].fx(데이터) → 새 테마·원화가 와도 코드 수정 없이 교체. 입자는 시각 난수(VR)만 사용
function snackLand(f,v){f.sq=Math.max(f.sq||0,Math.min(.25,v/2400));snackFx('land',f.x,jy(f.y+f.r),f.r,f.t)}
function snackFx(kind,x,y,r,t){if(!G||M.lowfx)return;const TF=(THEMES[M.theme||'fruit']||THEMES.fruit).fx||THEMES.fruit.fx,P=TF[kind];if(!P)return;
 if(P.snd&&(kind!=='land'||r>=23))sp(P.snd[0],P.snd[1]*(kind==='land'?Math.min(1,r/40):1),P.snd[2]*(1+Math.min(.4,(G.cb&&G.cb.n||1)*.05)),.06);
 const lv=gfxLv(),n=Math.round((P.n||6)*(lv>=3?1:lv>=2?.6:.3)*(kind==='land'?Math.min(1,r/35):1));G.tpx=G.tpx||[];const cap=lv>=2?70:24;
 for(let i=0;i<n&&G.tpx.length<cap;i++){const a=kind==='land'?Math.PI+VR()*Math.PI:VR()*6.283,sp0=(P.sp||120)*(.5+VR()*.7);G.tpx.push({x,y,vx:Math.cos(a)*sp0,vy:Math.sin(a)*sp0-(P.up||0),t:0,d:(P.d||.5)*(.7+VR()*.6),s:(P.s||4)*(.6+VR()*.8)*(1+t*.04),sh:P.shape,c:P.col[i%P.col.length],rot:VR()*6})}}
function drawSnackFx(){const A=G.tpx;if(!A||!A.length)return;const dt=1/60;cx.save();for(const p of A){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.sh==='bubble')p.vy-=120*dt;else p.vy+=320*dt;p.vx*=.98;p.rot+=dt*6;const k=p.t/p.d;cx.globalAlpha=Math.max(0,1-k);cx.fillStyle=p.c;cx.strokeStyle=p.c;
  if(p.sh==='bubble'){cx.lineWidth=1.5;cx.beginPath();cx.arc(p.x,p.y,p.s,0,7);cx.stroke()}else if(p.sh==='leaf'){cx.save();cx.translate(p.x,p.y);cx.rotate(p.rot);cx.beginPath();cx.ellipse(0,0,p.s,p.s*.45,0,0,7);cx.fill();cx.restore()}else if(p.sh==='sugar'){cx.save();cx.translate(p.x,p.y);cx.rotate(p.rot);cx.fillRect(-p.s/2,-p.s/2,p.s,p.s);cx.restore()}else{cx.beginPath();cx.arc(p.x,p.y,p.s*.6,0,7);cx.fill()}}
 cx.restore();G.tpx=A.filter(p=>p.t<p.d)}
function blendBig(){if(!G||state!=='play')return;if(G.blend||G.sorting){}else G.finPend=0;if(G.blend||G.sorting){G.finDue=.8;return}if(G.fruits.some(f=>f.t>=10&&!f.dead))blender(FD[10].n+' 완성! 믹서기 출동',FIN_CFG.on)}
function blender(why,fin){const F=G.fruits.filter(f=>!f.dead);if(!F.length)return;const big=F.filter(f=>f.t>=10),rest=F.filter(f=>f.t<10);const pick=big.concat(rest.sort(()=>GR()-.5).slice(0,Math.max(0,Math.max(1,Math.round(F.length*.8))-big.length)));
 pick.forEach(f=>{f.bl=1;f.fx0=f.x;f.fy0=f.y;f.rot=0});G.blend={t:0,d:2.4,pick,why,gain:0,fin:!!fin};if(fin&&!finStart(G.blend))G.blend.fin=false;SFX.boss&&sp('crystal_shot',.4,.6);banner(why||'과일 믹서기 출동!','#ff9a56')}
// 최종 간식 피날레(v105d, Codex 상태 머신 fin_core.js 재사용): 완성 축하 → 믹서기 충전 → 회전 흡입 → 분쇄 폭발 → 결과
// 발동 순간 살아 있는 일반 몬스터만 대상, kill()로 정상 보상 1회(분열 억제). 보스는 흡입·즉사 제외, 최대 체력 비율 피해(0이 되면 정상 처치).
// 연출 동안 전투 시간 정지(G.finPause) → 배속·그래픽과 무관하게 같은 결과. 영수증(G.st.finRc)으로 재접속·재호출 중복 지급 방지
let FINM=null;
function finHost(){return{
 reserve(id){if(!G||(G.st.finRc||[]).includes(id))return null;G.finPause=true;return{id,snapshot:G.mons.filter(m=>m.hp>0).map(m=>m)}},
 resolve(r,portion){G.st.finRc=G.st.finRc||[];if(G.st.finRc.includes(r.id))return G.finRep||null;let kills=0,bd=0,bk=0;const c0=G.coins;
  r.snapshot.forEach(m=>{if(m.hp<=0||!G.mons.includes(m))return;if(m.boss){const d=Math.min(m.hp,m.mh*portion);m.hp-=d;bd+=d;m.hit=.15;if(m.hp<=0){kill(m);bk++}}else if(!m.fk){m.fk=1;m.shield=0;m.child=1;m.hp=0;kill(m);kills++}});
  G.st.finBD=(G.st.finBD||0)+bd;G.st.finBK=(G.st.finBK||0)+bk;G.st.finRc.push(r.id);if(G.st.finRc.length>20)G.st.finRc.shift();const rep={kills,gold:Math.round(G.coins-c0),bossDamage:Math.round(bd),bossKills:bk};G.finRep=rep;return rep},
 release(){G.finPause=false;return true}}}
function finMachine(){if(!FINM&&window.FeedbackLab)FINM=FeedbackLab.createFinale(finHost(),FIN_CFG.cfg);return FINM}
function finStart(b){if(FINM&&FINM.isActive())FINM=null;const F=finMachine();if(!F)return false;runTag();const rid=G.finResume;G.finResume=null;if(!rid)G.st.finSeq=(G.st.finSeq||0)+1;const first=!(LIFE().finDone>0);const prefs={length:M.finLen?M.finLen:(first&&FIN_CFG.firstFull?'full':FIN_CFG.repeatLen)};
 const id=rid||G.st.runTag+':'+G.st.finSeq,ok=F.start({id},0,prefs,1);if(!ok){if(!rid)G.st.finSeq--;return false}G.st.finCur=id;
 b.tl=FeedbackLab.buildTimeline(FIN_CFG.cfg,prefs,1);b.d=b.tl[b.tl.length-1].to+.05;b.first=first;b.id=id;b.ph={};b.tl.forEach(p=>b.ph[p.key]=p);b.tg=G.mons.filter(m=>m.hp>0&&!m.boss);
 G.st.fin=(G.st.fin||0)+1;if(!M.lowfx){G.flash=Math.max(G.flash||0,first?.35:.2);vib(first?[30,40,30,40,60]:[30,30])}if(first){SFX.jack()}return true}
function finTick(b){const F=finMachine();const fr=F&&F.isActive()?F.tick(b.t):null;const P=b.ph;
 b.tg.forEach(m=>{m.fs=m.hp>0&&!m.fk?Math.max(0,Math.min(1,(b.t-P.suction.from)/(P.burst.from-P.suction.from))):0});
 if(fr&&fr.report&&!b.crushed){b.crushed=true;const rep=fr.report,cxp=200,cyp=jy(JT+40);b.kc=rep.kills;b.tg.forEach(m=>m.fs=0);
  G.st.finKill=Math.max(G.st.finKill||0,rep.kills);G.st.finKills=(G.st.finKills||0)+rep.kills;
  fx(cxp,cyp,'fx_firework',b.first?280:220,.9);ring(cxp,cyp,'#ff9a56',160,.6,9);ring(200,300,'#ffd23f',b.first?300:240,.7,8);G.sweep={t:0};if(!M.lowfx){G.shake=Math.max(G.shake||0,b.first?.7:.5);G.flash=Math.max(G.flash||0,.45)}SFX.jack();vib([60,30,90]);
  txt(200,250,rep.kills?'전장 소탕! 몬스터 '+rep.kills+'마리':'전장 소탕!','#fff3c4',b.first?26:22,1.8);if(rep.gold>0)txt(200,280,'처치 보상 +'+fmt(rep.gold),'#ffd23f',18,1.6);if(rep.bossDamage>0)txt(200,306,rep.bossKills?'보스 처치!':'보스 피해 '+Math.round(FIN_CFG.cfg.bossFraction*100)+'%','#ff8a8a',16,1.4)}
 if(fr&&fr.phase==='done'&&!b.released)b.released=true}
// 간식 합성 기록(v105d): 계정 통합 기록 M.rec(기간·테마·최고 기록) / 세계별 성장 M.wld[세계].fin(성장 혜택 계산용) 분리
// 같은 피날레 id는 한 번만 기록(M.rec.ids 최근 40개) → 새로고침·재접속·연속 발동 중복 방지. 기간은 한국 시간, 주는 월요일 시작
function recKeys(now){const x=new Date(now+REC_CFG.offset*60000),d=Date.UTC(x.getUTCFullYear(),x.getUTCMonth(),x.getUTCDate()),wk=d-((x.getUTCDay()+6)%7)*864e5;return{d:d/864e5|0,w:wk/864e5|0,m:x.getUTCFullYear()*12+x.getUTCMonth()}}
function recData(){const r=M.rec=M.rec||{v:1,tot:0,d:[0,0],w:[0,0],m:[0,0],ids:[],best:{},th:{}};return r}
function recTitle(n){let t=null;for(const x of REC_TITLES)if(n>=x[0])t=x;return t} // 칭호: 계정 누적 완성 수 기준, 성장 상한(250회) 뒤에도 계속
function recPeriod(now){const r=recData(),k=recKeys(now||Date.now());return{today:r.d[0]===k.d?r.d[1]:0,week:r.w[0]===k.w?r.w[1]:0,month:r.m[0]===k.m?r.m[1]:0,total:r.tot}}
// v105e: 세계(world)와 모드(mode) 분리 — 보스 탑·일일 도전은 PVE 세계 안의 모드. PVP 세계는 나중에 'pvp'
function worldId(){return 'pve'}
function modeId(){return (G&&G.mode)||'free'}
function wldMerge(){if(M.wld&&M.wld.tower){M.wld.pve=M.wld.pve||{fin:0};M.wld.pve.fin=(M.wld.pve.fin||0)+(M.wld.tower.fin||0);delete M.wld.tower;return true}return false} // 예전 실험판 'tower' 세계 기록 → pve로 한 번 합침(손실 없음)
function wldFin(w){M.wld=M.wld||{};return (M.wld[w||'pve']||{}).fin||0}
// 영구 성장: 세계별 누적 완성 횟수 → 아군 공격력 +%. 계단 사이는 직선 보간, 상한 있음. 평준화 경쟁(일일 도전)은 0. 값은 시험값(완성 빈도 측정 후 확정)
function growBonus(w){if(!GROW_CFG.on||(G&&G.mode==='daily'))return 0;const n=wldFin(w),S=GROW_CFG.steps;let b=0;for(let i=0;i<S.length;i++){const[c,v]=S[i];if(n>=c){b=v;continue}const[pc,pv]=i?S[i-1]:[0,0];b=pv+(v-pv)*(n-pc)/(c-pc);break}return Math.min(GROW_CFG.cap,b)}
function growNow(){if(G._gbv==null||G._gbm!==G.mode){G._gbv=growBonus();G._gbm=G.mode}return G._gbv}
function recFinal(b){if(!b||!b.id)return;const r=recData();if(r.ids.includes(b.id))return;r.ids.push(b.id);if(r.ids.length>40)r.ids.shift();
 const now=Date.now(),k=recKeys(now);r.tot++;r.d=r.d[0]===k.d?[k.d,r.d[1]+1]:[k.d,1];r.w=r.w[0]===k.w?[k.w,r.w[1]+1]:[k.w,1];r.m=r.m[0]===k.m?[k.m,r.m[1]+1]:[k.m,1];
 const th=(M.theme||'fruit'),T=r.th[th]=r.th[th]||{n:0},B=r.best,fast=Math.round(G.fruitT||0),run=G.basketN||1,sweep=b.kc||0,combo=(G.cb&&G.cb.best)||0,news=[];
 T.n++;const up=(o,key,v,lower,label)=>{if(v<=0)return;if(o[key]==null||(lower?v<o[key]:v>o[key])){const had=o[key]!=null;o[key]=v;if(had&&o===B)news.push(label)}};
 if(run===1&&fast>0){up(T,'fast',fast,true);up(B,'fast',fast,true,'최단 완성 '+fast+'초')}up(T,'run',run);up(B,'run',run,false,'한 판 '+run+'번 완성');up(T,'sweep',sweep);up(B,'sweep',sweep,false,'한 번에 '+sweep+'마리 소탕');up(T,'combo',combo);up(B,'combo',combo,false,'최대 연쇄 '+combo);
 M.wld=M.wld||{};const w=worldId(),W=M.wld[w]=M.wld[w]||{fin:0};const g0=growBonus(w);W.fin++;const g1=growBonus(w);G._gbv=g1;G._gbm=G.mode;
 const step=GROW_CFG.steps.find(s=>s[0]===W.fin),ttl=REC_TITLES.find(t=>t[0]===r.tot);saveMeta();
 setTimeout(()=>{if(!G||state!=='play')return;if(news.length){banner('새 기록! '+news[0]+(news.length>1?' 외 '+(news.length-1)+'개':''),'#ffd23f');SFX.win&&SFX.win();vib([40,40,80])}
  else if(ttl){banner('새 칭호 「'+ttl[1]+'」 · 누적 '+r.tot+'번 완성','#ffd23f');SFX.win&&SFX.win();vib([40,40,80])}
  else if(step){banner('간식 장인 성장! 공격력 +'+(g1*100).toFixed(1)+'%','#ff9a56');SFX.win&&SFX.win()}
  else if(g1>g0)txt(200,330,'간식 성장 공격력 +'+(g1*100).toFixed(1)+'%','#ffcf7a',14,1.4)},600)}
function finEnd(b){G.st.finCur=null;G.st.finPT=(G.st.finPT||0)+(b.t||0);const F=finMachine();if(F&&F.isActive())F.tick(1e9);G.finPause=false;LIFE().finDone=(LIFE().finDone||0)+1;if(typeof recFinal==='function')recFinal(b)}
// 피날레 그리기: ①완성품 자랑(0~1.3초, 크게 띄우고 반짝) ②믹서기 충전 게이지 ③흡입 소용돌이 ④분쇄 후 전장 소탕 물결 ⑤처치 수·보상 문구(finTick)
function drawFinale(){const b=G.blend;if(b&&b.fin&&b.ph){const T={suck:b.ph.suction.from,crush:b.ph.burst.from},cxp=200,cyp=jy(JT+40),low=!!M.lowfx;
  if(b.t<T.suck+.2){const k=Math.min(1,b.t/.35),out=b.t>T.suck-.2?Math.max(0,1-(b.t-(T.suck-.2))/.4):1,im=IM['f10'];cx.save();cx.globalAlpha=out;
   if(!low){cx.globalCompositeOperation='lighter';const gr=cx.createRadialGradient(200,300,10,200,300,150);gr.addColorStop(0,'rgba(255,230,140,.55)');gr.addColorStop(1,'rgba(255,230,140,0)');cx.fillStyle=gr;cx.beginPath();cx.arc(200,300,150,0,7);cx.fill();cx.globalCompositeOperation='source-over';
    cx.translate(200,300);cx.rotate(T*.8);for(let i=0;i<10;i++){cx.rotate(Math.PI/5);cx.fillStyle='rgba(255,215,90,.22)';cx.beginPath();cx.moveTo(0,0);cx.lineTo(150,-14);cx.lineTo(150,14);cx.fill()}}
   cx.restore();cx.save();cx.globalAlpha=out;const s=(.4+.6*k)*(1+Math.sin(b.t*9)*.04),R0=FD[10].r*2.2*s;if(im&&im.width)cx.drawImage(im,200-R0,300-R0,R0*2,R0*2);
   cx.font='26px Jua,sans-serif';cx.textAlign='center';cx.lineWidth=6;cx.strokeStyle='#7a3b12';cx.fillStyle='#fff3c4';const tt=FD[10].n+' 완성!';cx.strokeText(tt,200,300+R0+30);cx.fillText(tt,200,300+R0+30);cx.restore()}
  if(b.t<T.crush){const ch=Math.min(1,b.t/T.crush);rr(cxp-46,cyp-118,92,10,5);cx.fillStyle='rgba(60,30,10,.35)';cx.fill();rr(cxp-46,cyp-118,92*ch,10,5);cx.fillStyle=ch>.95?'#fff3c4':'#ff9a56';cx.fill()}
  if(!low&&b.t>=T.suck&&b.t<T.crush){const k=(b.t-T.suck)/(T.crush-T.suck);cx.save();cx.translate(cxp,cyp);cx.rotate(-b.t*8);cx.strokeStyle='rgba(255,154,86,'+(.25+.35*k)+')';cx.lineWidth=3;for(let i=0;i<3;i++){cx.beginPath();cx.arc(0,0,70-i*18-k*20,i,i+4.2);cx.stroke()}cx.restore()}}
 if(G.sweep){G.sweep.t+=1/60;const k=G.sweep.t/.7;if(k>=1){G.sweep=null;return}cx.save();cx.globalAlpha=(1-k)*.8;cx.strokeStyle='#fff3c4';cx.lineWidth=10*(1-k)+2;cx.beginPath();cx.ellipse(200,300,40+k*320,20+k*200,0,0,7);cx.stroke();cx.restore()}}

function blendTick(dt){const b=G.blend;if(!b)return;b.t+=dt;const k=b.t/b.d,cxp=200,cyp=jy(JT+40);
 b.pick.forEach((f,i)=>{const s=Math.min(1,Math.max(0,(b.t-.5-i*.03)/.9));if(s<=0)return;const e=s*s;f.x=f.fx0+(cxp-f.fx0)*e+Math.sin(b.t*20+i)*6*(1-e);f.y=f.fy0+(cyp-f.fy0)*e;f.rot+=dt*12;f.sc=1-e*.9;
  if(s>=1&&!f.dead){f.dead=1;b.gain+=FCOIN[f.t]*.5;fx(cxp,cyp,'fx_splash',40,.3)}});
 if(b.fin)finTick(b);
 if(b.t>=b.d){G.fruits=G.fruits.filter(f=>!f.dead);const c=Math.round(b.gain*(1+G.r/30))+20;G.coins+=c;G.en=Math.min(100,(G.en||0)+20);
  fx(cxp,cyp,'fx_firework',200,.8);txt(cxp,cyp-40,'과일 주스! 코인 +'+fmt(c)+' · 기력 +20','#ff9a56',18,2);SFX.jack();G.shake=.4;if(b.fin)finEnd(b);G.blend=null}}
function drawBlender(){const b=G.blend;if(!b)return;const k=b.t/b.d,cxp=200,drop=Math.min(1,b.t/.45),up=b.t>b.d-.35?(b.t-(b.d-.35))/.35:0,y0=JT-130+drop*130-up*140,sh=b.t>.5&&b.t<b.d-.35?Math.sin(b.t*60)*3:0;
 cx.save();cx.translate(cxp+sh,y0+40);cx.globalAlpha=1-up;
 // 본체(아래 받침)
 rr(-44,58,88,30,12);cx.fillStyle='#ff9a56';cx.fill();cx.lineWidth=3;cx.strokeStyle='#fff';cx.stroke();cx.beginPath();cx.arc(0,73,7,0,7);cx.fillStyle='#fff';cx.fill();
 // 유리컵
 cx.beginPath();cx.moveTo(-50,-62);cx.lineTo(50,-62);cx.lineTo(36,58);cx.lineTo(-36,58);cx.closePath();cx.fillStyle='rgba(220,245,255,.55)';cx.fill();cx.stroke();
 const fill=Math.min(1,Math.max(0,(b.t-.6)/1.5));if(fill>0){const h=110*fill;cx.save();cx.beginPath();cx.moveTo(-50,-62);cx.lineTo(50,-62);cx.lineTo(36,58);cx.lineTo(-36,58);cx.closePath();cx.clip();const gr=cx.createLinearGradient(0,58-h,0,58);gr.addColorStop(0,'#fddbb5');gr.addColorStop(1,'#ff9a56');cx.fillStyle=gr;cx.beginPath();cx.moveTo(-60,58);for(let x=-60;x<=60;x+=6)cx.lineTo(x,58-h+Math.sin(x*.15+b.t*14)*4);cx.lineTo(60,58);cx.fill();cx.restore()}
 // 칼날
 cx.save();cx.translate(0,46);cx.rotate(b.t*30);cx.fillStyle='#c9d3e0';for(let i=0;i<4;i++){cx.rotate(Math.PI/2);cx.beginPath();cx.ellipse(12,0,13,4,0,0,7);cx.fill()}cx.restore();
 // 뚜껑
 rr(-54,-74,108,14,7);cx.fillStyle='#ff9a56';cx.fill();cx.stroke();rr(-12,-86,24,14,6);cx.fill();cx.stroke();
 cx.fillStyle='rgba(255,255,255,.6)';rr(-40,-52,8,90,4);cx.fill();
 cx.restore();cx.globalAlpha=1}
function comboHit(x,y){const now=T;G.cb=G.cb||{n:0,t:-9,best:0};if(now-G.cb.t<1.3)G.cb.n++;else G.cb.n=1;G.cb.t=now;G.cb.pop=1;const n=G.cb.n;G.cb.best=Math.max(G.cb.best,n);if(n>=2&&gfxLv()>=2){const col=['#ffd23f','#ff9a3d','#ff5d8f','#a35cff','#3dc2ff'][Math.min(4,n-2)];ring(x,y,col,26+Math.min(8,n)*9,.32,3+Math.min(4,n*.6));if(n>=4)sparks(x,y,col,Math.min(12,n*2),200,3)} if(n>LIFE().combo)LIFE().combo=n; // 연쇄 손맛 (v105c, 그림만)
 if(n<2)return;const c=Math.round(n*(4+G.r*.6)*fruitComp());G.coins+=c;G.cb.c=c;
 tone(500+n*80,.08,'sine',.08);
 if(n===4){G.en=Math.min(100,(G.en||0)+8);txt(200,JT+30,'콤보 4! 기력 +8','#a35cff',18,1.4)}
 if(n===6){const i=emptyCell();if(i>=0){putUnit(i,pickDeck(GR()<.3?2:1));txt(200,JT+30,'콤보 6! 무료 소환','#ff9a56',20,1.5);SFX.coin()}}
 if(n===8&&(G.cbTk||0)<3){G.cbTk=(G.cbTk||0)+1;M.tk.n++;saveMeta();banner('대단해요! 8 콤보 · 뽑기권 +1','#ffd23f');SFX.win()}}
function drawCombo(){const c=G.cb;if(!c||c.n<2||T-c.t>1.3)return;c.pop=Math.max(0,(c.pop||0)-.05);const s=1+c.pop*.5,by=M.fup?JB-64:JT+26;
 // W-03: 콤보는 보상 연출이라 흐리게 하지 않음 → 간식이 가리는 자리면 빈 자리(오른쪽→왼쪽→가운데)로 옮겨 그대로 강조. 자리는 한 번 정하면 그 콤보 동안 유지(깜빡임 방지)
 const free=x=>!G.fruits.some(f=>!f.dead&&Math.abs(f.x-x)<40+f.r&&Math.abs(jy(f.y)-by)<16+f.r);if(c.bx==null||c.bn!==c.n){c.bx=[338,62,200].find(free)||338;c.bn=c.n}const bx=c.bx,a=Math.min(1,(1.3-(T-c.t))/.3);
 cx.save();cx.globalAlpha=a;cx.translate(bx,by);cx.scale(s,s);rr(-40,-16,80,32,16);cx.fillStyle='#ff9a56';cx.fill();cx.lineWidth=3;cx.strokeStyle='#fff';cx.stroke();label(c.n+' 콤보',0,-1,17,'#fff','center',0);label('+'+fmt(c.c||0),0,24,13,'#ffd23f','center','#a86548');
 cx.restore();cx.globalAlpha=1;rr(bx-40,by+18,80*(1-(T-c.t)/1.3),4,2);cx.fillStyle='#ff9a56';cx.fill()}
/* ---------- 수박게임 ---------- */
function dropFruit(){if(G.sorting||G.blend)return;if(G.dropCd>0){G.qDrop=G.aimX;return}G.qDrop=null;G.st.drops=(G.st.drops||0)+1;const t=G.next,r=FD[t].r,x=Math.max(JL+r,Math.min(JR-r,G.aimX));G.fruits.push({t,x,y:DY,vx:0,vy:0,r,age:0,ov:0,sq:0});G.next=G.next2;G.next2=rnd5();G.dropCd=.32;SFX.drop()}
function suikaTick(dt){
 if(G.sorting){const s=G.sorting;s.t+=dt;const e=Math.min(1,s.t/s.d),q=1-(1-e)*(1-e);for(const f of G.fruits)if(f.tx!=null){f.x=f.fx0+(f.tx-f.fx0)*q;f.y=f.fy0+(f.ty-f.fy0)*q-Math.sin(e*Math.PI)*30}if(e>=1){G.fruits.forEach(f=>{delete f.tx;f.age=Math.max(f.age,1.3);f.ov=0});G.sorting=null}return}
 if(G.finDue>0&&(G.finDue-=dt)<=0){G.finDue=0;blendBig()} // 최종 간식 피날레 예약: 실제 시간 타이머 대신 간식 통 시계(일시정지 중엔 멈춤, 시뮬에서도 발동)
 if(G.blend){blendTick(dt);return}G.fruitT=(G.fruitT||0)+dt;
 G.dropCd=Math.max(0,G.dropCd-dt);if(G.dropCd<=0&&G.qDrop!=null){G.aimX=G.qDrop;dropFruit()}const F=G.fruits,N=5,h=dt/N;
 for(let s=0;s<N;s++){
  for(const f of F){f.vy+=1500*h;f.x+=f.vx*h;f.y+=f.vy*h;f.ang=((f.ang||0)+f.vx*h/f.r*.9)%6.2832;f.vx*=.995;if(f.x-f.r<JL){f.x=JL+f.r;f.vx=Math.abs(f.vx)*.3}if(f.x+f.r>JR){f.x=JR-f.r;f.vx=-Math.abs(f.vx)*.3}if(f.y+f.r>JB){f.y=JB-f.r;if(f.vy>65&&!f.lnd){f.lnd=1;snackLand(f,f.vy)}if(f.vy>0)f.vy*=-.15;f.vx*=.96}}
  for(let i=0;i<F.length;i++){const a=F[i];if(a.dead)continue;for(let j=i+1;j<F.length;j++){const b=F[j];if(b.dead)continue;const dx=b.x-a.x,dy=b.y-a.y,rr=a.r+b.r,d2=dx*dx+dy*dy,same=a.t===b.t&&!(a.t===10&&(G.finPend||G.blend)),rm=same?rr+Math.max(3,rr*.08):rr;if(d2>=rm*rm)continue;
   const d=Math.sqrt(d2)||.01,nx=dx/d,ny=dy/d;if(same&&a.age>.03&&b.age>.03){a.dead=b.dead=1;mergeFruit(a,b);break}if(d>=rr)continue;
   const ov=rr-d,ma=a.r*a.r,mb=b.r*b.r,tot=ma+mb;a.x-=nx*ov*mb/tot;a.y-=ny*ov*mb/tot;b.x+=nx*ov*ma/tot;b.y+=ny*ov*ma/tot;
   const vn=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(vn<-150){if(!a.lnd&&a.age<2){a.lnd=1;snackLand(a,-vn)}if(!b.lnd&&b.age<2){b.lnd=1;snackLand(b,-vn)}}if(vn<0){const im=-1.02*vn/(1/ma+1/mb);a.vx-=im/ma*nx;a.vy-=im/ma*ny;b.vx+=im/mb*nx;b.vy+=im/mb*ny}}}
  if(F.some(f=>f.dead))for(let i=F.length-1;i>=0;i--)if(F[i].dead)F.splice(i,1)}
 let worst=0;for(const f of F){f.age+=dt;f.sq=Math.max(0,f.sq-dt);if(f.age>1.5&&f.y-f.r*.85<DANGER-2&&Math.abs(f.vy)<80&&Math.abs(f.vx)<80){if(!aiming)f.ov+=dt}else f.ov=Math.max(0,f.ov-dt*2);worst=Math.max(worst,f.ov)}G.warnJar=worst;
 if(worst>OVF_CFG.t){F.sort((a,b)=>(a.y-a.r)-(b.y-b.r));F.splice(0,Math.min(4,F.length)).forEach(f=>fx(f.x,jy(f.y),'fx_puff',f.r*2.4,.5));const lose=Math.floor(G.coins*OVF_CFG.lose);G.coins-=lose;G.st.ovN=(G.st.ovN||0)+1;G.st.ovLoss=(G.st.ovLoss||0)+lose;toast('통이 넘쳤어요! 코인 -'+fmt(lose));txt(150,40,'-'+fmt(lose),'#ff4d4d',18,1.4);G.shake=Math.max(G.shake||0,.3);vib([60,40,60]);SFX.warn()}
}
function mergeFruit(a,b){const x=(a.x+b.x)/2,y=(a.y+b.y)/2,vy=jy(y);G.st.merges++;comboHit(x,vy);snackFx('merge',x,vy,FD[Math.min(10,a.t+1)].r,a.t+1);
 if(G.B&&G.B.mm)G.cells.forEach(c=>{if(c&&U[c.k].sk)c.mana=Math.min(100,c.mana+8*fruitComp())});
 if(a.t===10){const c=Math.round((150+G.r*10)*(1+decoV('fruit'))*fruitComp());G.coins+=c;coinFly(x,vy,8);fx(x,vy,'fx_firework',160,1);txt(x,vy-30,FD[10].n+' 잭팟! +'+fmt(c),'#ffd23f',20,1.8);SFX.jack();vib([50,30,50]);for(const m of G.mons)hurt(m,m.boss?m.mh*.08:m.mh*.5,null);return}
 const t=a.t+1,r=FD[t].r;if(t>=8)setTimeout(()=>fruitReward(t),0);if(t===10){G.basketN=(G.basketN||0)+1;LIFE().basketRun=Math.max(LIFE().basketRun,G.basketN)}if(t===10){G.finPend=1;G.finDue=.7}G.fruits.push({t,x,y,vx:(a.vx+b.vx)/2,vy:-80,r,age:0,ov:0,sq:.25,pop:1});if(!M.lowfx)ring(x,vy,'#fff6d8',r*1.25,.28,4); // 말랑 팝인·합체 고리(v105f, 그림만)
 const c=Math.round(FCOIN[t]*.4*(1+G.r/40)*(1+decoV('fruit')+themeV('fruit'))*fruitComp());G.coins+=c;coinFly(x,vy,t>=6?3:1);SFX.pop(t);fx(x,vy,'fx_spark',r*2.2,.4);if(t>=6){fx(x,vy,'fx_firework',r*2.6,.6);G.shake=Math.max(G.shake||0,.15+t*.05);if(t>=8)vib(25)}txt(x,vy-r,'+'+fmt(c),'#ffd23f',13+Math.min(t,8),.9);
 if(G.boss){const bb=G.boss,[bx,by]=ppos(bb.p);G.shots.push({x,y:vy,t:bb,tx:bx,ty:by,cannon:bb.mh*BOSSHIT[t]*fruitComp(),spd:560,sz:Math.min(56,r*1.3),img:'f'+t})}
}

/* ---------- 진행 ---------- */
// 배속 (v105): 판정은 1배속과 똑같이 1/30초씩 여러 번 계산(배속 횟수만큼), 간식 물리·연출·안내는 실제 시간으로 한 번만
// → 같은 게임 시간이면 배속과 상관없이 공격·이동·충돌 판정이 같음. 간식 합성 기회는 실제 시간 기준(검증체크리스트 부록 A-7)
function update(dt){
 if(G.hs>0){G.hs-=dt;T+=dt;return}
 T+=dt;notifyTick(dt);G.flash=Math.min(.45,Math.max(0,G.flash-dt));if(G.ult){G.ult.t+=dt;if(G.ult.t>1.35)G.ult=null}if(G.cutin){G.cutin.t+=dt;if(G.cutin.t>1.1)G.cutin=null}G.bwarn=Math.max(0,(G.bwarn||0)-dt);G.shake=Math.max(0,(G.shake||0)-dt*2.2);
 tutTick(dt);if(G.bolts){G.bolts.forEach(b=>{if(!Number.isFinite(b.seed))b.t-=dt});G.bolts=G.bolts.filter(b=>Number.isFinite(b.seed)||b.t>0)}if(G.met){G.met.t-=dt;if(G.met.t<=0)G.met=null}
 // 전투력이 1초 사이에 10% 넘게 오르면 전투력 버튼 위에 상승량 표시 (합성·조합·소환의 결과를 바로 보이게)
 G.pwT=(G.pwT||0)-dt;if(G.pwT<=0&&G.B){G.pwT=1;const bp=battlePower();if(G.pw0&&bp>G.pw0*1.1&&!G.bench){const b=BAR.find(x=>x.id==='syn');if(b)txt(b.x+b.w/2,b.y-14,'전투력 +'+Math.round((bp/G.pw0-1)*100)+'%','#ff7a3d',14,1.2)}else if(G.pw0&&bp<G.pw0*.9&&!G.bench&&!G.blend){const b=BAR.find(x=>x.id==='syn');if(b)txt(b.x+b.w/2,b.y-14,'전투력 -'+Math.round((1-bp/G.pw0)*100)+'%','#5a8cff',14,1.2)}G.pw0=bp}
 suikaTick(dt);
 for(const f of G.fx){f.t+=dt;f.y+=f.vy*dt}G.fx=G.fx.filter(f=>f.t<f.d);for(const t of G.txt){t.t+=dt;t.y-=26*dt}G.txt=G.txt.filter(t=>t.t<t.d);
 const n=Math.max(1,Math.round(speed));if(G.finPause)return;for(let k=0;k<n;k++){if(state!=='play'||!G)return;logicStep(dt)}
}
function logicStep(dt){G.ct=(G.ct||0)+dt; // 전투 시계(장식 레이어용, 피날레 정지·일시정지 때 멈춤)
 G.buffT=Math.max(0,(G.buffT||0)-dt);G.goldT=Math.max(0,(G.goldT||0)-dt);G.focusT=Math.max(0,(G.focusT||0)-dt);G.msT=(G.msT||0)-dt;if(G.msT<=0){G.msT=.5;checkMissions()}
 G.bt-=dt;if(G.bt<=0||!G.B){G.bt=.25;calcBuffs()}
 if(G.cmT>0){G.cmT-=dt;if(G.cmT<=0)G.cm=0}
 G.waitT=(G.waitT||0)-dt;G.waitArr=(G.waitArr||0)-dt;if(G.waitT<=0){G.waitT=.5;waitTick()}   // 공간 부족 대기 유닛 배치   // 처치 콤보 시간도 게임 시간 (예전엔 실제 시간이라 배속이 높을수록 콤보 코인이 늘었음)
 {const sd=dt;G.en=Math.min(100,(G.en||0)+sd*1.1*(1+hval('en')+eqv('en')));heroTick(sd);autoTick(sd);if(G.pcd)for(const k in G.pcd)G.pcd[k]=Math.max(0,G.pcd[k]-sd);}
 const sdt=dt;G.wt-=sdt;
 // 시간차 효과는 실제 시계가 아니라 게임 시간으로 처리 (일시정지·배속·저사양 프레임과 무관하게 같은 결과)
 if(G.later&&G.later.length){for(const q of G.later)q.t-=sdt;const due=G.later.filter(q=>q.t<=0);if(due.length){G.later=G.later.filter(q=>q.t>0);due.forEach(q=>{try{q.fn()}catch(e){console.error(e)}})}}
 if(G.phase==='pre'){if(G.wt<=0)startRound()}
 else{if(G.spawnLeft>0){G.spawnT-=sdt;if(G.spawnT<=0){spawnOne();G.spawnLeft--;G.spawnT=isBoss(G.r)?1.4:Math.min(.75,((G.r-(G.startR||1))<10?11:14)/Math.max(10,G.spawnLeft+8))}}
  // (v104 실험) 다 잡으면 대기 시간 단축 → 신규 판에서 간식 코인 시간이 줄어 첫 판이 약해져서 되돌림 (검증체크리스트 부록 A-4)
  if(G.wt<=0&&G.mode==='tower'){if(G.boss){endRun(false);return}startRound();return}
  if(G.wt<=0){if(isBoss(G.r)&&G.boss)toast('보스가 남았어요! (20마리 몫)',2.2);if(G.r>=1000&&!G.boss){endRun(true);return}startRound()}}
 unitTick(sdt);monTick(sdt);
 for(const s of G.shots){const live=s.t.hp>0;if(live){const p=ppos(s.t.p);s.tx=p[0];s.ty=p[1]}const dx=s.tx-s.x,dy=s.ty-s.y,d=Math.hypot(dx,dy),st=s.spd*sdt;s.ang=Math.atan2(dy,dx);
  if(d<=st+4){s.done=1;if(live){if(s.cannon!=null){hurt(s.t,s.cannon,null,null,true);fx(s.tx,s.ty,'fx_firework',90,.5);SFX.boom()}else if(s.raw){hurt(s.t,s.dm,U[s.k],s.i);fx(s.tx,s.ty,'fx_heart',40,.3)}else hitShot(s)}}else{s.x+=dx/d*st;s.y+=dy/d*st}}
 G.shots=G.shots.filter(s=>!s.done);
 const w=monWeight();if(w>=100){endRun(false);return}if(w>=80&&Math.floor(T*2)!==Math.floor((T-dt)*2))SFX.warn();
}
function monWeight(){let c=0;for(const m of G.mons)c+=m.boss?20:1;return c}

/* ---------- 그리기 ---------- */
function rr(x,y,w,h,r){cx.beginPath();cx.roundRect?cx.roundRect(x,y,w,h,r):cx.rect(x,y,w,h)}
function fitImg(n,x,y,box,a){const i=IM[n];if(!i||!i.width)return;const s=box/Math.max(i.width,i.height);if(a!=null)cx.globalAlpha=a;cx.drawImage(i,x-i.width*s/2,y-i.height*s/2,i.width*s,i.height*s);cx.globalAlpha=1}
function cell(n,col,row,cols,rows,x,y,size,flip,rot,bottom){const i=IM[n];if(!i||!i.width)return;const cw=i.width/cols,ch=i.height/rows;cx.save();cx.translate(x,y);if(rot)cx.rotate(rot);if(flip)cx.scale(-1,1);cx.drawImage(i,col*cw,row*ch,cw,ch,-size/2,bottom?-size:-size/2,size,size);cx.restore()}
// ---------- 캔버스 글자 캐시 (v103: 메모리 예산 + 숫자 아틀라스) ----------
// 예전: 글자마다 캔버스를 만들어 600개까지 보관 → 고해상도 폰에서 100MB 넘게 사용
// 지금: ① 숫자(피해량·코인 등)는 미리 그려 둔 흰색 숫자 묶음(아틀라스)에서 조립 → 글자를 매번 새로 그리지 않음
//       ② 2초 넘게 안 그린 글자는 비우고 캔버스를 재사용 ③ 총량 상한 → 보이는 것만 남음
const _lb=new Map(),_lbPool=[];let _lbBytes=0,_lbSweep=0,_lbNow=0;const LB_MAX=9e6,LB_IDLE=800;var LB_DIG=2.2e6;let _lbDig=0;
var LB_OLD=false; // 비교 검사용: true면 예전 방식 그대로
function _lbFree(k,e){_lb.delete(k);_lbBytes-=e.by;if(e.dig)_lbDig-=e.by;if(_lbPool.length<16){e.cv.width=e.cv.height=1;_lbPool.push(e.cv)}}
function _lbClear(){_lb.forEach((e,k)=>_lbFree(k,e));_lb.clear();_lbBytes=0;_lbDig=0;_DA=null;DA_S=2}
if(document.fonts){document.fonts.ready.then(_lbClear);document.fonts.addEventListener&&document.fonts.addEventListener('loadingdone',_lbClear)}
function _lbCanvas(w,h){const c=_lbPool.pop()||document.createElement('canvas');c.width=w;c.height=h;return c}
function _lbStat(){let d=0,o=0;_lb.forEach(e=>e.dig?d++:o++);return {n:_lb.size,MB:+(_lbBytes/1e6).toFixed(2),digit:d,other:o,pool:_lbPool.length,atlasMB:_DA?+(_DA.cv.width*_DA.cv.height*4/1e6).toFixed(2):0}}
// 숫자 아틀라스: 32px 기준, 최대 배율 3.5로 흰색 글자 두 줄(테두리용·채움용)
const DA_CH='0123456789.+-KMBT',DA_RE=/^[0-9.+\-KMBT]+$/,DA_B=30;let DA_S=2,_DA=null,_DAscr=null;
function _daBuild(){const f=DA_B+'px Jua,sans-serif',m=document.createElement('canvas').getContext('2d');m.font=f;
 const pad=DA_B/8+1.2,adv={},cw={};let x=0;for(const ch of DA_CH){adv[ch]=m.measureText(ch).width;cw[ch]=Math.ceil(adv[ch]+pad*2)}
 const H=Math.ceil(DA_B*1.15+pad*2),W=DA_CH.split('').reduce((a,c)=>a+cw[c],0),cv=document.createElement('canvas');cv.width=Math.ceil(W*DA_S);cv.height=Math.ceil(H*2*DA_S);
 const q=cv.getContext('2d');q.scale(DA_S,DA_S);q.font=f;q.textAlign='left';q.textBaseline='middle';q.lineJoin='round';q.fillStyle=q.strokeStyle='#fff';const pos={};
 for(const ch of DA_CH){pos[ch]=x;q.lineWidth=DA_B/4;q.strokeText(ch,x+pad,H/2);q.fillText(ch,x+pad,H*1.5);q.lineWidth=DA_B*.055;q.strokeText(ch,x+pad,H*1.5);x+=cw[ch]}
 _DA={cv,adv,cw,pos,pad,H};return _DA}
function _daCompose(s,sz,col,stroke,sc){const cap=Math.min(sc,_lbBase());if(_DA&&cap>DA_S+.01)_DA=null;if(!_DA)DA_S=Math.max(DA_S,cap);const A=_DA||_daBuild(),k=sz/DA_B;let w=0;for(const ch of s)w+=A.adv[ch];w*=k;
 const pad=Math.max(1.5,sz/8)+1.5,W2=w+pad*2,H2=sz*1.2+pad*2,cv=_lbCanvas(Math.max(1,Math.ceil(W2*sc)),Math.max(1,Math.ceil(H2*sc))),q=cv.getContext('2d');
 q.setTransform(sc,0,0,sc,0,0);q.clearRect(0,0,W2,H2);q.imageSmoothingQuality='high';
 const lay=(row,c,ctx)=>{let x=pad;for(const ch of s){const sx=A.pos[ch]*DA_S,sw=A.cw[ch]*DA_S;ctx.drawImage(A.cv,sx,row*A.H*DA_S,sw,A.H*DA_S,x-A.pad*k,H2/2-A.H/2*k,A.cw[ch]*k,A.H*k);x+=A.adv[ch]*k}
  ctx.globalCompositeOperation='source-in';ctx.fillStyle=c;ctx.fillRect(0,0,W2,H2);ctx.globalCompositeOperation='source-over'};
 if(stroke!==0)lay(0,stroke||'rgba(86,56,44,.85)',q);
 // 채움은 따로 물들여 위에 얹음 (테두리 위에 채움이 오도록 — 예전 그리기 순서와 같음)
 const S=_DAscr||(_DAscr=document.createElement('canvas'));if(S.width<cv.width||S.height<cv.height){S.width=Math.max(S.width,cv.width);S.height=Math.max(S.height,cv.height)}
 const r=S.getContext('2d');r.setTransform(1,0,0,1,0,0);r.clearRect(0,0,S.width,S.height);r.setTransform(sc,0,0,sc,0,0);r.imageSmoothingQuality='high';lay(1,col||'#fff',r);
 q.setTransform(1,0,0,1,0,0);q.drawImage(S,0,0,cv.width,cv.height,0,0,cv.width,cv.height);
 return {cv,w:W2,h:H2,pad,dig:1}}
function _lbText(s,sz,col,stroke,sc){const f=sz+'px Jua,sans-serif';cx.font=f;const w=cx.measureText(s).width,pad=LB_OLD?Math.max(3,sz/4)+2:Math.max(1.5,sz/8)+1.5,W2=w+pad*2,H2=LB_OLD?sz*1.5+pad*2:sz*1.25+pad*2,cv=LB_OLD?document.createElement('canvas'):_lbCanvas(Math.max(1,Math.ceil(W2*sc)),Math.max(1,Math.ceil(H2*sc)));if(LB_OLD){cv.width=Math.max(1,Math.ceil(W2*sc));cv.height=Math.max(1,Math.ceil(H2*sc))}const q=cv.getContext('2d');q.setTransform(sc,0,0,sc,0,0);q.clearRect(0,0,W2,H2);q.font=f;q.textAlign='left';q.textBaseline='middle';const tx=pad,ty=H2/2;
  if(stroke!==0){q.lineWidth=Math.max(3,sz/4);q.strokeStyle=stroke||'rgba(86,56,44,.85)';q.lineJoin='round';q.strokeText(s,tx,ty)}q.fillStyle=col||'#fff';q.fillText(s,tx,ty);q.lineWidth=Math.max(.7,sz*.055);q.strokeStyle=col||'#fff';q.strokeText(s,tx,ty);
  return {cv,w:W2,h:H2,pad,dig:0}}
// 글자 배율: 평소 화면 배율이면 그대로, 확대 연출 중이면 0.5 단위로 올려 종류 수를 줄임 (작게 그려 늘리는 일은 없음)
function _lbBase(){return Math.round(cv.width/W*20)/20}
function _lbScale(raw){const base=cv.width/W;if(Math.abs(raw-base)<base*.04)return Math.round(base*20)/20;return Math.ceil(raw*2-.01)/2}
function label(s,x,y,sz,col,align,stroke){s=String(s);if(sz<11&&!/^[★✓]+$/.test(s))sz=11;if(M&&M.big)sz*=1.1;const raw=_tsc(),sc=LB_OLD?raw:_lbScale(raw),k=s+'|'+sz+'|'+col+'|'+stroke+'|'+sc;let e=_lb.get(k);_lbNow=performance.now();
 if(!e){e=(!LB_OLD&&sz>=11&&DA_RE.test(s))?_daCompose(s,sz,col,stroke,sc):_lbText(s,sz,col,stroke,sc);e.by=e.cv.width*e.cv.height*4;_lbBytes+=e.by;
  if(LB_OLD){if(_lb.size>600){const k0=_lb.keys().next().value;_lbBytes-=_lb.get(k0).by;_lb.delete(k0)}}
  else if(_lbBytes>LB_MAX){for(const [k0,e0] of _lb){if(_lbBytes<=LB_MAX*.8)break;_lbFree(k0,e0)}}
  if(e.dig&&!LB_OLD){_lbDig+=e.by;if(_lbDig>LB_DIG){for(const [k0,e0] of _lb){if(_lbDig<=LB_DIG*.8)break;if(e0.dig&&e0!==e)_lbFree(k0,e0)}}}
  _lb.set(k,e)}
 else if(!LB_OLD){_lb.delete(k);_lb.set(k,e)} // 최근 사용 순서 유지
 e.t=_lbNow;
 // 피해 숫자는 한 번 사라지면 다시 안 쓰므로 0.3초, 나머지 글자는 1.5초 동안 안 그리면 비움
 if(!LB_OLD&&_lbNow-_lbSweep>250){_lbSweep=_lbNow;for(const [k0,e0] of _lb){const id=_lbNow-e0.t;if(id<300)break;if(e0.dig||id>=LB_IDLE)_lbFree(k0,e0)}}
 const a=align||'center',ax=a==='left'||a==='start'?x-e.pad:a==='right'||a==='end'?x-e.w+e.pad:x-e.w/2;cx.drawImage(e.cv,ax,y-e.h/2,e.w,e.h)}
function drawToken(k,x,y,s){const u=U[k];cx.save();cx.translate(x,y);const g=cx.createRadialGradient(-s*.2,-s*.25,s*.1,0,0,s*.55);g.addColorStop(0,'#fff');g.addColorStop(1,GC[u.g]);cx.beginPath();cx.arc(0,0,s*.45,0,7);cx.fillStyle=g;cx.fill();cx.lineWidth=3;cx.strokeStyle='#fff';cx.stroke();
 label(u.n.replace(/\s/g,'').slice(0,2),0,-2,s*.3,'#fff',null,'rgba(60,42,30,.6)');fitImg(TAGS[u.t].ic,s*.3,s*.3,s*.3);cx.restore()}
function drawBg(){const mp=MAPS[mapOf(Math.max(1,G?G.r:1))];
 const gr=cx.createLinearGradient(0,0,0,H);gr.addColorStop(0,mp.bg[0]);gr.addColorStop(1,mp.bg[1]);cx.fillStyle=gr;cx.fillRect(-200,-200,W+400,H+400);
 // 50R 환경 변화(연출만): 맵 후반 50라운드는 노을빛 → 같은 맵 안에서도 진행감
 if(G&&G.r%100>=50){const k=Math.min(1,(G.r%100-50)/8),sg=cx.createLinearGradient(0,0,0,H);sg.addColorStop(0,'rgba(255,140,60,'+(.28*k)+')');sg.addColorStop(.6,'rgba(255,190,120,'+(.12*k)+')');sg.addColorStop(1,'rgba(120,60,140,'+(.18*k)+')');cx.fillStyle=sg;cx.fillRect(-200,-200,W+400,H+400)}
 rr(6,60,388,368,26);cx.fillStyle=mp.in;cx.fill();cx.lineWidth=4;cx.strokeStyle='#fff';cx.stroke();
 cx.save();cx.lineJoin='round';cx.lineWidth=36;cx.strokeStyle=mp.road;rr(24,74,352,346,18);cx.stroke();cx.lineWidth=2;cx.setLineDash([3,9]);cx.strokeStyle='rgba(0,0,0,.12)';rr(24,74,352,346,18);cx.stroke();cx.setLineDash([]);cx.restore();
 for(const p of G.pools){const[a,b]=ppos(p.p);cx.globalAlpha=Math.min(1,p.t)*.6;cx.beginPath();cx.ellipse(a,b+6,26,10,0,0,7);cx.fillStyle='#ffc23d';cx.fill();cx.globalAlpha=1}
 for(let i=0;i<NC();i++){const[x,y]=cellR(i);rr(x-CW/2+3,y-CH/2+3,CW-6,CH-6,14);cx.fillStyle=(i+Math.floor(i/GCOL))%2?'rgba(255,255,255,.55)':'rgba(255,255,255,.8)';cx.fill()}
 fitImg('d_sd_shell',376,74,26);fitImg('d_sd_coral1',24,74,28);
}
function drawLegend(){return; // 교차검토 P1-7(2026-12-09): 전투 등급 범례 삭제(카드 등급 띠로 대체) · W-03: 왼쪽 아래 캐릭터에 가리지 않게 오른쪽으로 모으고, 설명이 필요 없는 평범·비범은 생략
 cx.font=(11*(M&&M.big?1.1:1))+'px Jua,sans-serif';let tw=0;for(let gi=2;gi<GN.length;gi++)tw+=cx.measureText(GN[gi]).width+14;let x=Math.max(100,392-tw);for(let gi=2;gi<GN.length;gi++){const w=cx.measureText(GN[gi]).width;if(gi===HID)taeguk(cx,x+3.5,419,4,T*1.2);else{cx.beginPath();cx.arc(x+3.5,419,3.5,0,7);cx.fillStyle=GC[gi];cx.fill();if(gi>=5){cx.globalAlpha=.35+.25*Math.sin(T*4+gi);cx.beginPath();cx.arc(x+3.5,419,5.5,0,7);cx.fill();cx.globalAlpha=1}}cx.save();try{label(GN[gi],x+9,419,9.5,gi>=5?GC[gi]:'#7a675a','left',0)}finally{cx.restore()}x+=w+14}}
// 거대 유닛 그리기 (v105c): 전투 중에는 바닥 문양·오라, 배치 편집 중(끌기·정리 직후)에만 칸 테두리. 원화는 점유 칸을 채우는 크기
function unitSc(c){const w=c.w||1,h=c.h||1,base=Math.min(1,CW*1.08/59.2,CH*1.1/72.5);if(w*h===1)return base;return Math.min(w*CW*.82,h*CH*1.22)/59.2}
function giantFloor(c,i){const w=c.w||1,h=c.h||1;if(w*h<2)return;const[x,y]=cellC(i),rx=w*CW*.46,ry=Math.min(h*CH*.3,22+h*6),col=GC[U[c.k].g],yy=y+h*CH*.32;
 cx.save();cx.globalAlpha=.22;cx.beginPath();cx.ellipse(x,yy,rx,ry,0,0,7);cx.fillStyle=col;cx.fill();cx.globalAlpha=1;
 const mc=uElem(c.k)&&gxIm('fx_circle_'+uElem(c.k));if(mc){cx.translate(x,yy);cx.scale(1,ry/rx);if(!M.lowfx&&gfxLv()>=2)cx.rotate(T*.25);cx.globalAlpha=(M.lowfx||gfxLv()<=1)?.4:.62;cx.drawImage(mc,-rx*1.05,-rx*1.05,rx*2.1,rx*2.1)}
 else if(!M.lowfx&&gfxLv()>=2){cx.globalCompositeOperation='lighter';cx.translate(x,yy);cx.scale(1,ry/rx);cx.rotate(T*.35);cx.strokeStyle=col;cx.lineWidth=2;cx.globalAlpha=.45;cx.beginPath();cx.arc(0,0,rx*.92,0,7);cx.stroke();
  cx.setLineDash([6,8]);cx.beginPath();cx.arc(0,0,rx*.72,0,7);cx.stroke();cx.setLineDash([]);for(let k=0;k<6;k++){cx.rotate(Math.PI/3);cx.beginPath();cx.arc(rx*.82,0,3,0,7);cx.fillStyle=col;cx.fill()}}
 cx.restore()}
function editFrames(){if(!(drag&&drag.moved)&&!(G.editT>0))return;G.cells.forEach((c,i)=>{if(!c||(c.w||1)*(c.h||1)<2)return;const x0=GX+(i%GCOL)*CW,y0=GY+Math.floor(i/GCOL)*CH;cx.save();cx.globalAlpha=Math.min(1,drag&&drag.moved?1:G.editT);rr(x0+3,y0+3,c.w*CW-6,c.h*CH-6,14);cx.lineWidth=3;cx.strokeStyle=GC[U[c.k].g];cx.setLineDash([8,6]);cx.stroke();cx.restore()})}
// 조합 가능 강조(v105d): 만들 수 있는 동안 재료 유닛 바닥에 금빛 고리 + 재료끼리 잇는 선(0.5초마다 계산, 잠금 제외). 목표 조합은 더 진하게
function readyScan(){if(M.rdyOff)return{cells:new Map(),links:[]};const now=T;if(G.rdyT&&now-G.rdyT<.5)return G.rdy;G.rdyT=now;const out={cells:new Map(),links:[]};if(G.blend){G.rdy=out;return out}const ch=goalChain();
 RECIPES.filter(r=>(!r.hid||M.found.includes(r.k))).forEach(r=>{const u=canCraftFree(r,null);if(!u)return;const goal=ch.has(r.k);u.forEach(i=>{const p=out.cells.get(i);if(!p||goal)out.cells.set(i,{goal,col:GC[U[r.k].g]})});if(out.links.length<4)out.links.push({u,goal,col:GC[U[r.k].g]})});
 G.rdy=out;return out}
function drawReady(){const R0=readyScan();if(!R0.cells.size)return;const low=!!M.lowfx||gfxLv()<=1,pul=low?1:.7+.3*Math.sin(T*6);cx.save();
 R0.links.forEach(l=>{if(l.u.length<2)return;cx.strokeStyle=l.col;cx.globalAlpha=.45*pul;cx.lineWidth=l.goal?4:2.5;cx.setLineDash([6,6]);cx.lineDashOffset=low?0:-T*30;cx.beginPath();l.u.forEach((i,j)=>{const[x,y]=cellC(i);j?cx.lineTo(x,y+CH*.28):cx.moveTo(x,y+CH*.28)});cx.stroke()});cx.setLineDash([]);
 R0.cells.forEach((v,i)=>{const[x,y]=cellC(i),c=G.cells[i];if(!c)return;const rx=CW*.5*(c.w||1),ry=CH*.2,yy=y+CH*.3+((c.h||1)-1)*CH*.5;cx.globalAlpha=(v.goal?.5:.35)*pul;cx.fillStyle=v.goal?'#ffd23f':v.col;cx.beginPath();cx.ellipse(x,yy,rx,ry,0,0,7);cx.fill();cx.globalAlpha=(v.goal?.95:.8)*pul;cx.strokeStyle=v.goal?'#ffd23f':v.col;cx.lineWidth=v.goal?4:3;cx.stroke()});cx.restore()}
function drawReadyTop(){const R0=G.rdy;if(!R0||!R0.cells.size||G.blend)return;const low=!!M.lowfx||gfxLv()<=1;cx.save();R0.cells.forEach((v,i)=>{const c=G.cells[i];if(!c)return;const[x,y]=cellC(i),bx=x+CW*.3*(c.w||1),by=y-CH*.34-((c.h||1)-1)*CH*.5+(low?0:Math.sin(T*5+i)*2);cx.beginPath();cx.arc(bx,by,8,0,7);cx.fillStyle=v.goal?'#ffd23f':'#ff9a00';cx.fill();cx.lineWidth=2;cx.strokeStyle='#fff';cx.stroke();label('+',bx,by,12,'#fff','center',0)});cx.restore()} // 재료 유닛 위 작은 조합 표시
function drawUnits(){if(staleBoardDrag())cancelBoardInput();drawLegend();G.editT=Math.max(0,(G.editT||0)-1/60);editFrames();drawReady();G.cells.forEach((c,i)=>{if(c&&!(drag&&drag.i===i&&drag.moved))giantFloor(c,i)});
 G.cells.forEach((c,i)=>{if(!c||(drag&&drag.i===i&&drag.moved))return;const[x,y]=cellC(i),k=unitSc(c);if(c.flip==null)c.flip=x>200;if(Math.abs(k-1)<.01){drawUnit(c,x,y,1,i);return}
  const big=(c.w||1)*(c.h||1)>1,oy=big?((c.h||1)-1)*CH*.22:0;cx.save();cx.translate(x,y+oy);cx.scale(k,k);cx.translate(-x,-y);drawUnit(c,x,y,1,i);cx.restore()});
 if(G.wait&&G.wait.length){label('대기 '+G.wait.length,GX+4,GY-8,11,'#a35cff')}
 if(drag&&drag.moved){const c=G.cells[drag.i];if(c){const ti=cellAt(drag.x,drag.y);if(ti>=0&&ti!==drag.i){const w=c.w||1,h=c.h||1;if(w*h>1){const rc=Math.floor(ti/GCOL),cc=ti%GCOL,r0=Math.max(0,Math.min(GROW-h,rc-Math.floor((h-1)/2))),c0=Math.max(0,Math.min(GCOL-w,cc-Math.floor((w-1)/2))),t=r0*GCOL+c0,okk=spanFree(t,w,h,drag.i);rr(GX+c0*CW+3,GY+r0*CH+3,w*CW-6,h*CH-6,14);cx.lineWidth=3;cx.strokeStyle=okk?'#3cc7a8':'#e8475a';cx.stroke()}else{const[x,y]=cellR(ti);const ow=ownerAt(ti),o=ow>=0?G.cells[ow]:null;rr(x-CW/2+3,y-CH/2+3,CW-6,CH-6,14);cx.lineWidth=3;cx.strokeStyle=o&&(o.w||1)*(o.h||1)>1?'#e8475a':o&&o.k===c.k&&U[c.k].g<LEG?'#ffb000':'#3cc7a8';cx.stroke()}}cx.save();cx.translate(drag.x,drag.y-10);const k=unitSc(c)*1.1;cx.scale(k,k);drawUnit(c,0,0,1);cx.restore()}}}
const PED=['pd_00','pd_01','pd_02','pd_03','pd_06','pd_09','pd_08','pd_11'];
const _ped={};function _tsc(){const m=cx.getTransform();return Math.max(.5,Math.round(Math.hypot(m.a,m.b)*20)/20)}
function pedDraw(g,hue,x,y){const sc=_tsc(),key=g+'|'+hue+'|'+sc;let cv=_ped[key];
 if(!cv){cv=document.createElement('canvas');cv.width=Math.ceil(64*sc);cv.height=Math.ceil(30*sc);const q=cv.getContext('2d');q.scale(sc,sc);const X=32,Y=-11;const u={hue};
 {const pc=GC[g];q.beginPath();q.ellipse(X,Y+27,27,10,0,0,7);q.fillStyle='rgba(86,56,44,.18)';q.fill();
  const pg=q.createLinearGradient(0,Y+15,0,Y+33);pg.addColorStop(0,'#fff');pg.addColorStop(.45,pc);pg.addColorStop(1,pc);
  q.beginPath();q.ellipse(X,Y+24,26,9,0,0,7);if(g>LEG){const rb=q.createLinearGradient(X-26,0,X+26,0);['#ff9a56','#ffd23f','#6fe3c0','#7ab8ff','#c48cff'].forEach((c2,j)=>rb.addColorStop(j/4,c2));q.fillStyle=rb}else q.fillStyle=pg;q.fill();
  q.lineWidth=2;q.strokeStyle='#fff';q.stroke();q.beginPath();q.ellipse(X-6,Y+21,12,3,0,0,7);q.fillStyle='rgba(255,255,255,.55)';q.fill()}
 q.beginPath();q.ellipse(X,Y+24,25,8,0,0,7);q.strokeStyle='hsl('+u.hue+',85%,55%)';q.lineWidth=3;q.stroke();
 q.beginPath();q.ellipse(X,Y+24,23,7,0,0,7);if(g>LEG){const gr=q.createLinearGradient(X-24,0,X+24,0);['#ff9a56','#ffd23f','#6fe3c0','#7ab8ff','#c48cff'].forEach((c2,j)=>gr.addColorStop(j/4,c2));q.fillStyle=gr}else q.fillStyle=GC[g];q.globalAlpha=.25;q.fill();q.globalAlpha=1;
  _ped[key]=cv}
 cx.drawImage(cv,x-32,y+11,64,30)}
const UDECO={u65:['#ff8a1a','sun'],u64:['#b06bff','planet'],u63:['#ffd23f','dango'],u62:['#ffc21a','honey'],u61:['#ffffff','snow'],u60:['#e0782a','yakgwa'],u59:['#4fc3ff','bubble'],u57:['#c06bff','grape'],u58:['#ff9ad5','cube'],u56:['#8fd4ff','scoop'],u53:['#bfe8ff','snow'],u55:['#8fd16a','leaf'],u54:['#ff6b7a','petal'],u41:['#e8364f','sakura'],u44:['#ffb347','ember'],u43:['#ff3a3a','obsid'],u42:['#c06bff','bolt'],u45:['#2fe0d0','pearl'],u23:['#ff3a1a','chili'],u51:['#20d6a0','gemcandy']};
function decoItem(c,ty,col,k,s,t){c.fillStyle=col;c.strokeStyle=col;
 if(ty==='grape'){[[0,0],[-3,-3],[3,-3],[0,-6]].forEach(p=>{c.beginPath();c.arc(p[0]*s,p[1]*s+3*s,2.6*s,0,7);c.fillStyle='#9b3fe0';c.fill();c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(p[0]*s-.8*s,p[1]*s+2*s,.8*s,0,7);c.fill()});c.fillStyle='#8fd16a';c.beginPath();c.ellipse(0,-5*s,3*s,1.3*s,.5,0,7);c.fill()}
 else if(ty==='cube'){const cs=['#ffa66b','#ffd84d','#8fe39a','#8fc8ff','#c79bff'][k%5];c.fillStyle=cs;c.beginPath();c.roundRect(-3.6*s,-3.6*s,7.2*s,7.2*s,2*s);c.fill();c.fillStyle='rgba(255,255,255,.55)';c.fillRect(-2.4*s,-2.6*s,4*s,1.3*s)}
 else if(ty==='scoop'){c.fillStyle=['#fee3c5','#c8f4e4','#fff1c4','#d9c8ff'][k%4];c.beginPath();c.arc(0,0,3.6*s,0,7);c.fill();c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(-1.2*s,-1.3*s,1*s,0,7);c.fill();c.fillStyle='#e8a85c';c.beginPath();c.moveTo(-2.6*s,1.8*s);c.lineTo(2.6*s,1.8*s);c.lineTo(0,6*s);c.fill()}
 else if(ty==='snow'){c.rotate(t);c.strokeStyle='#fff';c.lineWidth=1.2*s;c.beginPath();for(let i=0;i<3;i++){const a=i*Math.PI/3;c.moveTo(Math.cos(a)*4*s,Math.sin(a)*4*s);c.lineTo(-Math.cos(a)*4*s,-Math.sin(a)*4*s)}c.stroke()}
 else if(ty==='leaf'||ty==='petal'){c.rotate(t*1.5+k);c.fillStyle=ty==='leaf'?'#7cc45a':col;c.beginPath();c.ellipse(0,0,4*s,1.9*s,0,0,7);c.fill();c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.ellipse(-1*s,-.4*s,2*s,.6*s,0,0,7);c.fill()}
 else if(ty==='ember'){c.globalCompositeOperation='lighter';c.beginPath();c.arc(0,0,3.2*s,0,7);c.fill();c.fillStyle='#fff6c8';c.beginPath();c.arc(0,0,1.4*s,0,7);c.fill()}
 else if(ty==='bolt'){c.lineWidth=1.6*s;c.lineJoin='round';c.beginPath();c.moveTo(-1*s,-5*s);c.lineTo(2*s,-1*s);c.lineTo(-1.5*s,.5*s);c.lineTo(1.5*s,5*s);c.stroke()}
 else if(ty==='yakgwa'){c.rotate(t*.8+k);c.fillStyle='#d9661c';for(let p=0;p<8;p++){const a=p*Math.PI/4;c.beginPath();c.arc(Math.cos(a)*2.6*s,Math.sin(a)*2.6*s,1.6*s,0,7);c.fill()}c.fillStyle='#f0a040';c.beginPath();c.arc(0,0,2.2*s,0,7);c.fill();c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.arc(-.8*s,-.8*s,.7*s,0,7);c.fill()}
 else if(ty==='honey'&&k%2===0){c.rotate(t*.6+k);c.fillStyle='#ffb000';c.strokeStyle='#c97a00';c.lineWidth=.9*s;c.beginPath();for(let p=0;p<6;p++){const a=p*Math.PI/3;c[p?'lineTo':'moveTo'](Math.cos(a)*3.6*s,Math.sin(a)*3.6*s)}c.closePath();c.fill();c.stroke();c.fillStyle='rgba(255,240,170,.8)';c.beginPath();c.arc(-.9*s,-.9*s,1*s,0,7);c.fill()}
 else if(ty==='drop'||ty==='honey'){if(ty==='honey')col='#ffc21a';c.fillStyle=col;c.beginPath();c.moveTo(0,-4.5*s);c.quadraticCurveTo(3.4*s,0,0,3.4*s);c.quadraticCurveTo(-3.4*s,0,0,-4.5*s);c.fill();c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(-1*s,.4*s,.9*s,0,7);c.fill()}
 else if(ty==='dango'){const cs=['#4a8cff','#ffffff','#e8364f','#2a2a33','#ffd23f'][k%5];c.fillStyle=cs;c.beginPath();c.arc(0,0,3.3*s,0,7);c.fill();c.strokeStyle='rgba(0,0,0,.15)';c.lineWidth=.6*s;c.stroke();c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(-1*s,-1*s,1*s,0,7);c.fill()}
 else if(ty==='planet'){const cs=['#ff8fd0','#6fe0d0','#b06bff','#ffd23f'][k%4];c.fillStyle=cs;c.beginPath();c.arc(0,0,2.8*s,0,7);c.fill();c.strokeStyle='#ffd23f';c.lineWidth=.8*s;c.beginPath();c.ellipse(0,0,5*s,1.6*s,-.4,0,7);c.stroke()}
 else if(ty==='sun'){if(k%2===0){c.rotate(t);c.fillStyle='#ffb21a';for(let p=0;p<8;p++){c.rotate(Math.PI/4);c.beginPath();c.moveTo(-1.2*s,-3.2*s);c.lineTo(0,-5.4*s);c.lineTo(1.2*s,-3.2*s);c.fill()}c.fillStyle='#ff7a00';c.beginPath();c.arc(0,0,3.2*s,0,7);c.fill();c.fillStyle='#ffe58a';c.beginPath();c.arc(-.9*s,-.9*s,1.1*s,0,7);c.fill()}else{c.rotate(t*1.4+k);c.globalCompositeOperation='lighter';c.fillStyle='#ff6a1a';c.beginPath();c.moveTo(0,-4.5*s);c.lineTo(2.2*s,0);c.lineTo(0,4.5*s);c.lineTo(-2.2*s,0);c.closePath();c.fill();c.fillStyle='#ffe08a';c.beginPath();c.moveTo(0,-2.4*s);c.lineTo(1*s,0);c.lineTo(0,2.4*s);c.lineTo(-1*s,0);c.fill()}}
 else if(ty==='obsid'){c.rotate(t*.7+k);c.fillStyle=k%2?'#2a1f2e':'#3a2228';c.beginPath();c.moveTo(0,-4.6*s);c.lineTo(2.6*s,-.5*s);c.lineTo(1.4*s,3.8*s);c.lineTo(-2*s,3*s);c.lineTo(-2.8*s,-1*s);c.closePath();c.fill();c.strokeStyle='#ff4a3a';c.lineWidth=.8*s;c.stroke();c.fillStyle='rgba(255,120,100,.6)';c.beginPath();c.moveTo(0,-3.6*s);c.lineTo(1.2*s,-.6*s);c.lineTo(-.6*s,-.4*s);c.fill()}
 else if(ty==='sakura'){if(k%2===0){c.rotate(t*1.5+k);c.fillStyle='#ffb3c8';for(let p=0;p<5;p++){c.rotate(Math.PI*2/5);c.beginPath();c.ellipse(0,-2.2*s,1.4*s,2.2*s,0,0,7);c.fill()}c.fillStyle='#ffe27a';c.beginPath();c.arc(0,0,.9*s,0,7);c.fill()}else{c.globalCompositeOperation='lighter';c.fillStyle='rgba(40,220,150,.9)';c.beginPath();c.arc(0,0,2.8*s,0,7);c.fill();c.fillStyle='#e8fff4';c.beginPath();c.arc(-.8*s,-.8*s,1*s,0,7);c.fill()}}
 else if(ty==='pearl'){if(k%2===0){c.fillStyle='#2a2340';c.beginPath();c.arc(0,0,3*s,0,7);c.fill();c.fillStyle='rgba(190,170,255,.8)';c.beginPath();c.arc(-1*s,-1*s,1.1*s,0,7);c.fill()}else{c.fillStyle='rgba(47,224,208,.9)';c.beginPath();c.moveTo(0,-4*s);c.quadraticCurveTo(3*s,0,0,3*s);c.quadraticCurveTo(-3*s,0,0,-4*s);c.fill();c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(-.8*s,.3*s,.8*s,0,7);c.fill()}}
 else if(ty==='gemcandy'){c.rotate(t*.9+k);c.fillStyle=k%2?'#1fc79a':'#3a6bff';c.beginPath();c.moveTo(0,-4.2*s);c.lineTo(3*s,0);c.lineTo(0,4.2*s);c.lineTo(-3*s,0);c.closePath();c.fill();c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.moveTo(0,-3*s);c.lineTo(1.2*s,-.4*s);c.lineTo(-.4*s,-.4*s);c.fill()}
 else if(ty==='chili'){if(k%2===0){c.rotate(Math.sin(t*2+k)*.5+.6);c.fillStyle='#e8241a';c.beginPath();c.moveTo(-1.6*s,-2.8*s);c.quadraticCurveTo(2.4*s,-2.2*s,1*s,4.4*s);c.quadraticCurveTo(-.6*s,1*s,-2.2*s,-1.6*s);c.closePath();c.fill();c.fillStyle='#5cb82a';c.beginPath();c.ellipse(-1.8*s,-2.8*s,1.2*s,.7*s,-.4,0,7);c.fill();c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(-.3*s,-1.2*s,.5*s,1.2*s,-.3,0,7);c.fill()}else{c.globalCompositeOperation='lighter';c.fillStyle='#ff7a1a';c.beginPath();c.arc(0,0,2.4*s,0,7);c.fill();c.fillStyle='#fff3a0';c.beginPath();c.arc(0,0,1*s,0,7);c.fill()}}
 else if(ty==='bubble'){c.lineWidth=1.1*s;c.strokeStyle='rgba(200,240,255,.9)';c.beginPath();c.arc(0,0,3.4*s,0,7);c.stroke();c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.arc(-1.2*s,-1.2*s,.9*s,0,7);c.fill()}}
function unitDeco(c,k,x,y,s,seed,t){const sid=skinOf(k),sd=sid&&SKINS.find(z=>z.id===sid);const D=sd&&sd.deco||UDECO[k];if(!D||M.lowfx)return;const TT=t==null?T:t,n=D[1]==='dango'?5:4;c.save();
 for(let i=0;i<n;i++){const a=TT*.9+i*Math.PI*2/n+seed,sn=Math.sin(a),px=x+Math.cos(a)*26*s,py=y+sn*8*s-6*s+Math.sin(TT*2.3+i)*3*s;
  c.save();c.translate(px,py);c.globalAlpha=sn<0?.45:.95;decoItem(c,D[1],D[0],i,s*(sn<0?.8:1),TT);c.restore()}
 c.restore()}
const _aur={};
function auraCol(g){return g===HID?'#ffd23f':g===7?'#ffa23d':g===6?'#5fc4ff':'#ff4f7f'}
function taeguk(c,x,y,r,rot){c.save();c.translate(x,y);c.rotate(rot||0);c.fillStyle='#d8323c';c.beginPath();c.arc(0,0,r,Math.PI,0);c.arc(r/2,0,r/2,0,Math.PI,true);c.arc(-r/2,0,r/2,0,Math.PI);c.fill();c.fillStyle='#1f4fb8';c.beginPath();c.arc(0,0,r,0,Math.PI);c.arc(-r/2,0,r/2,Math.PI,0,true);c.arc(r/2,0,r/2,Math.PI,0);c.fill();c.restore()}
function gnFill(c,g,x0,x1){if(g===HID){const q=c.createLinearGradient(x0,0,x1,0);q.addColorStop(0,'#e0303c');q.addColorStop(.5,'#ffd23f');q.addColorStop(1,'#2556c8');return q}if(g>=5){const q=c.createLinearGradient(x0,0,x1,0),b=GC[g];q.addColorStop(0,b);q.addColorStop(.5,g===7?'#ffe08a':g===6?'#c8f0ff':'#ffb3c8');q.addColorStop(1,b);return q}return GC[g]}
function unitAura(c,x,y,g,seed,s,t){const TT=t==null?T:t;const col=auraCol(g),key=g;let cv=_aur[key];
 if(!cv){cv=document.createElement('canvas');cv.width=cv.height=128;const q=cv.getContext('2d'),gr=q.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,col+'aa');gr.addColorStop(.5,col+'44');gr.addColorStop(1,col+'00');q.fillStyle=gr;q.fillRect(0,0,128,128);_aur[key]=cv}
 const R=(g>=7?52:44)*s*(1+.07*Math.sin(TT*3+seed));c.save();c.globalAlpha=g>=7?.85:.7;c.drawImage(cv,x-R,y-R,R*2,R*2);c.globalCompositeOperation='lighter';c.globalAlpha=.35;c.drawImage(cv,x-R*.7,y-R*.7,R*1.4,R*1.4);c.globalCompositeOperation='source-over';
 if(!M.lowfx){const n=g>=7?6:4;for(let k=0;k<n;k++){const ph=(TT*.6+k/n+seed*.37)%1,px=x+Math.sin(k*2.4+seed)*R*.55,py=y+R*.5-ph*R*1.4;c.globalAlpha=(1-ph)*(g>=7?.9:.7);c.fillStyle=k%2?'#fff':col;c.beginPath();c.arc(px,py,(g>=7?2.4:1.8)*s*(1-ph*.5),0,7);c.fill()}
  if(g>=7){c.globalAlpha=.35+.2*Math.sin(TT*4+seed);c.strokeStyle=col;c.lineWidth=2*s;c.beginPath();c.ellipse(x,y+R*.55,R*.8,R*.22,0,0,7);c.stroke()}}
 c.restore()}
// 유닛 성격별 움직임: 묵직(heavy)·날렵(swift)·우아(grace)·부유(float)·기계(mech)·통통(bouncy)
const MOVE={};[['heavy','u06 u13 u15 u26 u27 u29 u33 u40 u42 u45 u47 u55 u60 u61'],['swift','u01 u04 u05 u11 u19 u21 u24 u25 u30 u41 u51 u53 u57'],['grace','u14 u32 u39 u48 u56 u58 u63'],['float','u08 u16 u23 u28 u43 u44 u46 u52 u54 u59 u62 u64 u65'],['mech','u09 u12 u18 u35 u37 u49 u50']].forEach(([t,l])=>l.split(' ').forEach(k=>MOVE[k]=t));
const MV={heavy:{bs:1.6,ba:.028,wu:.66,lu:7,hv:0,sw:0},swift:{bs:4.4,ba:.02,wu:.9,lu:15,hv:0,sw:0},grace:{bs:2.2,ba:.03,wu:.8,lu:8,hv:0,sw:.035},float:{bs:1.9,ba:.022,wu:.8,lu:9,hv:5,sw:.02},mech:{bs:7,ba:0,wu:.84,lu:7,hv:0,sw:0,step:1},bouncy:{bs:3.4,ba:.045,wu:.82,lu:9,hv:0,sw:0}};
// ---------- 동작 상태 → 그림 칸 (스프라이트 교체 대응) ----------
// 지금: us_<유닛>(가로4×세로2)에서 대기 0번, 공격 1번, 큰 공격 3번 칸을 씀
// 나중: ua_<유닛>.webp(가로 8칸 × 세로 5줄 = 대기·준비·타격·반동·궁극기)를 a/ 또는 b/에 넣기만 하면 코드 수정 없이 그 동작으로 바뀜
// 칸 수가 다르면 ANIM_OV에만 적기: ANIM_OV.u63={cols:6,rows:5,n:{idle:6,strike:4}}
const ANIM_ROWS=['idle','windup','strike','recoil','cast'],ANIM_IDLE_FPS=8,ANIM_OV={},LEGACY_FR={idle:0,windup:1,strike:1,recoil:1,cast:3};
// 동작 그림(ua_) 메모리 예산 (P-4, v105b): 판 위 유닛만, 그래픽 단계별 상한(MB), 넘으면 오래 안 쓴 것부터 해제. 홈에서는 모두 해제
const UA_BUDGET={hi:48,mid:32,lo:16},UA_USE=new Map();
function uaMB(){let s=0;for(const k of UA_USE.keys()){const i=IMRAW['ua_'+k];if(i&&i.naturalWidth)s+=i.naturalWidth*i.naturalHeight*4}return s/1048576}
function uaAllow(k){if(UA_USE.has(k))return true;const lv=gfxLv?(gfxLv()>=3?'hi':gfxLv()>=2?'mid':'lo'):'mid',cap=UA_BUDGET[lv];
 if(G&&!G.cells.some(c=>c&&c.k===k))return false;
 while(UA_USE.size&&uaMB()>cap*.85){let old=null,t=1e18;for(const[kk,tt]of UA_USE)if(tt<t&&!(G&&G.cells.some(c=>c&&c.k===kk))){t=tt;old=kk}if(!old)break;UA_USE.delete(old);delete IMRAW['ua_'+old]}
 return uaMB()<cap}
function unitAnim(k,awk){const ov=ANIM_OV[k]||{};
 if(window.AV&&(AV['a/ua_'+k+'.webp']||AV['b/ua_'+k+'.webp'])&&uaAllow(k)){const im=IM['ua_'+k];if(im&&im.width){UA_USE.set(k,T);return{im,cols:ov.cols||8,rows:ov.rows||5,seq:1,n:ov.n||{}}}}
 const im=(awk&&IM['us_'+k+'L']&&IM['us_'+k+'L'].width)?IM['us_'+k+'L']:IM['us_'+k];return{im,cols:4,rows:2,seq:0}}
function unitState(c,A){if(!(c.at>0))return['idle',0];const p=c.at/.42;if(c.big)return['cast',1-p];if(p>A.wu)return['windup',(1-p)/(1-A.wu)];const q=(A.wu-p)/A.wu;return q<.45?['strike',q/.45]:['recoil',(q-.45)/.55]}
function animRect(AN,st,ph,seed){const cw=AN.im.width/AN.cols,ch=AN.im.height/AN.rows;let col,row;
 if(AN.seq){row=Math.max(0,ANIM_ROWS.indexOf(st));const n=AN.n[st]||AN.cols;col=st==='idle'?Math.floor(T*ANIM_IDLE_FPS+(seed||0))%n:Math.min(n-1,Math.floor(ph*n))}
 else{const f=LEGACY_FR[st];col=f%4;row=f>>2}
 return[col*cw,row*ch,cw,ch]}
function drawUnit(c,x,y,sc,i){const u=U[c.k],g=u.g;if(!c.pf){c.pf=1;if(g>=4)prefetchUnit(c.k)}
 if(i!=null&&drag&&drag.moved){const dc=G.cells[drag.i];if(dc&&dc.k===c.k&&drag.i!==i&&g<LEG&&(g<2||(dc.st||1)===(c.st||1))){cx.beginPath();cx.arc(x,y,32+Math.sin(T*10)*3,0,7);cx.strokeStyle='#ffb000';cx.lineWidth=4;cx.stroke()}}
 pedDraw(g,u.hue,x,y);
 if(g>=5)unitAura(cx,x,y-14,g,i||0,1);
 if(g>=LEG){cx.beginPath();cx.ellipse(x,y+24,27+Math.sin(T*4)*2,9,0,0,7);cx.strokeStyle=GC[g];cx.lineWidth=2;cx.globalAlpha=.55;cx.stroke();cx.globalAlpha=1}
 if(g>=LEG&&!M.lowfx){cx.save();cx.translate(x,y);cx.globalCompositeOperation='lighter';
  const n=g>=6?10:g===5?8:6,col=g===HID?'hsl('+((T*120)%360)+',90%,60%)':g>LEG?'hsl('+((T*60)%360)+',90%,60%)':GC[g];
  cx.rotate(T*(g>=6?.9:.5));for(let k=0;k<n;k++){cx.rotate(Math.PI*2/n);cx.beginPath();cx.moveTo(0,0);cx.lineTo(-5,-34-g*2);cx.lineTo(5,-34-g*2);cx.closePath();cx.fillStyle=col;cx.globalAlpha=.10+.05*Math.sin(T*3+k);cx.fill()}
  cx.restore();cx.globalAlpha=1;
  const pn=g>=6?5:g===5?4:2;for(let k=0;k<pn;k++){const a=T*1.6+k*Math.PI*2/pn,rx=x+Math.cos(a)*26,ry=y+4+Math.sin(a)*10-(k%2)*6;fitImg(g>=6?'fx_star':'fx_spark',rx,ry,g>=6?11:9,.8)}
  if(g>=6){cx.beginPath();cx.ellipse(x,y+2,30,13,0,0,7);cx.strokeStyle='rgba(180,160,255,'+(.35+.2*Math.sin(T*5))+')';cx.lineWidth=2;cx.stroke()}}
 const A=MV[MOVE[c.k]||'bouncy'],born=c.born>0?Math.max(.2,1-c.born*1.6):1,atk=c.at>.18,bob=A.hv?Math.sin(T*A.bs+x)*A.hv-A.hv:A.step?(Math.sin(T*A.bs+x)>.3?-1.2:0):Math.sin(T*3+x)*1.2,pulse=1;
 const s=58*(1+Math.max(0,g-3)*.04)*(sc||1)*born*(atk?1.06:1);if(c.dis>0)cx.globalAlpha=.55;
 {const aw=c.awk>0||c.awkV>0,AN=unitAnim(c.k,aw),im=AN.im,pm=AN.seq?.35:1;if(aw)awkFx(c,x,y,g);if(UART.has(c.k)&&im&&im.width){
  if(c.flip==null)c.flip=x>200;
  const p=c.at/.42,wu=c.at>0&&p>A.wu,wk=wu?(1-p)/(1-A.wu):0,sk2=c.at>0&&!wu?(A.wu-p)/A.wu:0,lun=(c.at>0?(wu?-wk*A.lu*.35:Math.sin(sk2*Math.PI)*A.lu*(c.big?1.35:1)):0)*pm,ox=(c.lx||0)*lun,oy=(c.ly||0)*lun*.6;
  const br=Math.sin(T*A.bs+x*.07),pk=sk2>0?Math.sin(Math.min(1,sk2*2)*Math.PI):0,sy=1+pm*((wu?1-.11*wk:c.at>0?1+.07*pk-(MOVE[c.k]==='heavy'?.05*Math.max(0,sk2-.5)*2:0):1+br*A.ba)-1),sx=1+pm*((wu?1+.09*wk:c.at>0?1-.05*pk:1-br*A.ba*.85)-1),rt=pm*((A.sw?Math.sin(T*A.bs*.5+x)*A.sw:0)+(MOVE[c.k]==='heavy'&&c.at>0&&!wu?Math.sin(sk2*Math.PI)*.06*(c.flip?-1:1):0));
  if(c.at>0&&!wu&&!c.dust&&i!=null){c.dust=1;if(MOVE[c.k]==='heavy'&&!M.lowfx){sparks(x+ox,y+26,'#c9a57a',g>=5?8:4,110,3);if(g>=6)G.shake=Math.max(G.shake||0,.06)}}
  const [st,ph]=unitState(c,A),[rx0,ry0,cw,ch]=animRect(AN,st,ph,i||0),sz=s*pulse;
  if(MOVE[c.k]==='swift'&&c.at>0&&!wu&&sk2<.6&&!M.lowfx){cx.save();cx.translate(x+ox*.3,y+28+bob+oy*.3);cx.scale(c.flip?-1:1,1);cx.globalAlpha=.3*(1-sk2/.6);cx.drawImage(im,rx0,ry0,cw,ch,-s/2,-s,s,s);cx.restore();cx.globalAlpha=1}
  if(AN.seq||!globalThis.P01?.body(c,x,y,aw,s,i)){cx.save();cx.translate(x+ox,y+28+bob+oy);if(rt)cx.rotate(rt);cx.scale((c.flip?-1:1)*sx,sy);
  if(g>=LEG){const gl=glowOf(c.k,IM['us_'+c.k]&&IM['us_'+c.k].width?IM['us_'+c.k]:im,atk?1:0,UDECO[c.k]?UDECO[c.k][0]:g>LEG?'hsl('+(Math.floor(T*1.5)%8)*45+',90%,65%)':GC[g]);cx.globalAlpha=.75+Math.sin(T*4)*.25;cx.drawImage(gl,-sz*.6,-sz*1.1,sz*1.2,sz*1.2);cx.globalAlpha=1}
  if(c.k!=="u59"||AN.seq||!Ocean18.body(cx,c,sz))cx.drawImage(im,rx0,ry0,cw,ch,-sz/2,-sz,sz,sz);
  if(c.k!=="u59"&&c.at>.36){cx.globalCompositeOperation='lighter';cx.globalAlpha=(c.at-.36)*8;cx.drawImage(im,rx0,ry0,cw,ch,-sz/2,-sz,sz,sz);cx.globalCompositeOperation='source-over';cx.globalAlpha=1}
  cx.restore()}unitDeco(cx,c.k,x,y+6+bob,1,i||0);
  if(c.at>.34&&c.lx!=null){const fx2=x+ox+c.lx*26,fy2=y-6+oy+c.ly*18;cx.globalAlpha=(c.at-.34)*10;fitImg('fx_spark',fx2,fy2,22+g*3);cx.globalAlpha=1}
 }else drawToken(c.k,x,y+bob,s*.9)}
 if(i!=null){const hc='hsl('+u.hue+',80%,50%)';cx.beginPath();cx.arc(x-22,y-20,9,0,7);cx.fillStyle=hc;cx.fill();cx.lineWidth=2;cx.strokeStyle='#fff';cx.stroke();label(u.n.replace(/\s/g,'')[0],x-22,y-20,10,'#fff',null,0);
  if(c.st>1){label('★★',x,y-34,11,'#ffcf2e',null,'#a0602a')}if(c.lock){const li=icoImg('lock');if(li&&li.complete)cx.drawImage(li,x+12,y+12,15,15)}
  if(g<LEG&&G.cells.some((o,j)=>o&&j!==i&&o.k===c.k&&(g<2||(o.st||1)===(c.st||1)))){const a=.6+.4*Math.sin(T*6);cx.globalAlpha=a;cx.beginPath();cx.arc(x+22,y-20,8,0,7);cx.fillStyle='#ffb000';cx.fill();cx.strokeStyle='#fff';cx.stroke();label('+',x+22,y-21,13,'#fff',null,0);cx.globalAlpha=1}}
 cx.globalAlpha=1;
 if(u.hasMana&&i!=null){rr(x-16,y+30,32,4,2);cx.fillStyle='rgba(0,0,0,.18)';cx.fill();rr(x-16,y+30,32*c.mana/100,4,2);cx.fillStyle=GC[g];cx.fill()}
 if(c.dis>0)fitImg('fx_star',x+Math.cos(T*6)*10,y-26,16);if(c.web>0)fitImg('web',x,y,50,.75);
}
// 깊이 정렬에 쓰는 경로 좌표는 몬스터당 한 번만 계산한다. 피격 밀림은 그림에만 적용한다.
function drawMons(){const em=globalThis.NyamEnemyMotionR2,low=gfxLv()<=1;em?.drawDeaths(cx,G,k=>IM[k],(x,y)=>globalThis.NyamAdaptiveCombat?.beginBillboard?.(x,y),t=>globalThis.NyamAdaptiveCombat?.endBillboard?.(t),low);const ms=G.mons.map(m=>({m,pos:ppos(m.p)})).sort((a,b)=>a.pos[1]-b.pos[1]);
 for(const {m,pos} of ms){if(em?.active(low)&&m.hp<=0)continue;const pose=em?.live(G,m,low);const kb=pose?pose.back:(m.hit>0&&!m.boss&&gfxLv()>=2)?m.hit/.15*5:0;let[x,y,sg]=kb?ppos(m.p-kb):pos;const fsk=m.fs>0?m.fs*m.fs:0;if(fsk){x+=(200-x)*fsk+Math.sin(m.t*30)*4*(1-fsk);y+=(jy(JT+40)-y)*fsk}const hj=m.hj>0?Math.sin(m.hj/.4*Math.PI)*16:0,wob=Math.sin(m.t*9)*1.5;
  const ab=globalThis.NyamAdaptiveCombat?.beginBillboard?.(x,y);try{
  let a=1;if(m.inv>0)a=.35;if(m.hid>0)a=G.B&&G.B.reveal?.5:.12;cx.globalAlpha=a;
  const hit=(m.hit>0&&!m.boss)||m.stun>0,fr=Math.floor(m.t*4)%2,sz=m.sz*1.45*(1-.75*fsk);
  if(m.rev>0){}
  const posed=!!(pose&&em.drawBody(cx,em.descriptor(m,x,y,sg,MART.has(m.img)||!!BOSS[m.img],!!IM[m.img+'_h']),pose,k=>IM[k]));
  if(!posed){if(MART.has(m.img)||BOSS[m.img]){const row=sg===1?1:sg===3?2:0,flip=sg===2;cell('ms_'+m.img,hit?2:fr,row,3,3,x,y+sz*.42-hj+wob*.3,sz,flip,0,true)}
  else{cx.save();cx.translate(x,y-hj);if(sg===2)cx.scale(-1,1);fitImg(hit&&IM[m.img+'_h']?'m_'+m.img+'_h':'m_'+m.img,0,0,m.sz*1.15);cx.restore()}}
  if(!posed&&m.hit>.08&&gfxLv()>=2&&!m.boss){cx.save();cx.globalCompositeOperation='lighter';cx.globalAlpha=(m.hit-.08)/.07*.35;cx.beginPath();cx.arc(x,y,m.sz*.5,0,7);cx.fillStyle='#fff6e0';cx.fill();cx.restore()} // 피격 번쩍임·밀림(그림만, 판정 위치 m.p 그대로) v105c
  cx.globalAlpha=1;
  if(m.frz){cx.beginPath();cx.arc(x,y,m.sz*.55,0,7);cx.fillStyle='rgba(160,220,255,.45)';cx.fill()}
  if(m.slow>0){cx.beginPath();cx.ellipse(x,y+m.sz*.45,m.sz*.45,5,0,0,7);cx.fillStyle='rgba(120,200,255,.5)';cx.fill()}
  if(m.boss&&m.boss)fitImg('u_rw_crown',x,y-sz*.62-hj,sz*.4);
  if(m.shield>0){cx.beginPath();cx.arc(x,y-sz*.25,sz*.62,0,7);cx.strokeStyle='rgba(120,210,255,'+(.4+.4*m.shield/(m.shMax||1))+')';cx.lineWidth=4;cx.stroke();cx.fillStyle='rgba(160,230,255,.15)';cx.fill()}
  if(m.ar>0)label('▼',x+m.sz*.45,y-m.sz*.3,11,'#b07cff',null,'#fff');if(m.burn>0)fitImg('fx_fire',x-m.sz*.4,y-m.sz*.2,14);if(m.psn>0)fitImg('fx_bubble',x+m.sz*.4,y-m.sz*.2,14);
  if(m.stun>0&&!m.frz)fitImg('fx_star',x+Math.cos(T*8)*8,y-m.sz*.62,12);
  if(!m.boss&&m.hp<m.mh){const w=m.sz*.8;cx.fillStyle='rgba(60,42,30,.5)';cx.fillRect(x-w/2,y-m.sz*.68,w,4);cx.fillStyle='#ff9147';cx.fillRect(x-w/2,y-m.sz*.68,w*Math.max(0,m.hp/m.mh),4)}
 }finally{globalThis.NyamAdaptiveCombat?.endBillboard?.(ab)}}}
function drawShots(){for(const s of G.shots){if(s.img)fitImg(s.img,s.x,s.y,s.sz);else cell('us_'+s.k,2,1,4,2,s.x,s.y,s.sz*1.3,false,s.ang)}}
function drawParts(dt){const P=G.parts||[],Rg=G.rings||[];if(!P.length&&!Rg.length)return;cx.save();cx.globalCompositeOperation='lighter';
 for(const r of Rg){r.t+=dt;const k=r.t/r.d;cx.globalAlpha=Math.max(0,1-k);cx.beginPath();cx.arc(r.x,r.y,r.r1*(.15+.85*Math.sqrt(k)),0,7);cx.lineWidth=r.w*(1-k)+1;cx.strokeStyle=r.col;cx.stroke()}
 for(const p of P){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt;p.vx*=.97;const k=p.t/p.d;cx.globalAlpha=Math.max(0,1-k);cx.fillStyle=p.col;cx.beginPath();cx.arc(p.x,p.y,p.s*(1-k*.5),0,7);cx.fill()}
 cx.restore();cx.globalAlpha=1;G.parts=P.filter(p=>p.t<p.d);G.rings=Rg.filter(r=>r.t<r.d)}
// 시전 결과는 기존 banner/알림 대기열로 안내. G.ult 수명과 컷인 중복 억제는 유지한다.
function drawUlt(){const u=G.ult;if(!u||u.t>=.9||G.ncur)return;
 cx.save();cx.globalAlpha=Math.max(0,Math.min(1,u.t/.1,(.9-u.t)/.2));
 label('궁극기 · '+u.s.n+'!',200,88,16,'#fff','center',u.s.c);cx.restore()}
function drawCutin(){const c=G.cutin;if(!c)return;const t=c.t,k=t<.18?t/.18:t>.85?1-(t-.85)/.25:1;const u=U[c.k];if(!u)return;const col=u.g>LEG?'hsl('+((T*200)%360)+',90%,65%)':GC[u.g];
 cx.save();cx.globalAlpha=Math.max(0,k);cx.fillStyle='rgba(38,20,12,.55)';cx.beginPath();cx.moveTo(0,190);cx.lineTo(W,150);cx.lineTo(W,300);cx.lineTo(0,340);cx.fill();
 const gr=cx.createLinearGradient(0,0,W,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,col);gr.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=gr;cx.fillRect(0,236,W,6);cx.fillRect(0,190,W,3);
 for(let i=0;i<8;i++){const yy=170+i*20,xx=((t*900+i*137)%(W+200))-100;cx.fillStyle='rgba(255,255,255,.35)';cx.fillRect(W-xx,yy,60,2)}
 const sx=60+(1-Math.min(1,t/.18))*-160+t*30;if(u.g>=5){const ac=auraCol(u.g),cxp=sx+85,cyp=255;const rg=cx.createRadialGradient(cxp,cyp,10,cxp,cyp,150);rg.addColorStop(0,ac+'ee');rg.addColorStop(.5,ac+'55');rg.addColorStop(1,ac+'00');cx.save();cx.globalCompositeOperation='lighter';cx.fillStyle=rg;cx.beginPath();cx.arc(cxp,cyp,150,0,7);cx.fill();cx.translate(cxp,cyp);cx.rotate(T*.8);for(let r=0;r<12;r++){cx.rotate(Math.PI/6);cx.fillStyle=ac+'55';cx.beginPath();cx.moveTo(0,0);cx.lineTo(-10,-170);cx.lineTo(10,-170);cx.fill()}cx.restore();if(u.g===HID){cx.save();cx.globalAlpha=.5*Math.max(0,k);taeguk(cx,cxp,cyp,95,T*1.5);cx.restore()}}const uc=IM['uc_'+c.k],im=IM['us_'+c.k];if(uc&&uc.width){cx.drawImage(uc,sx-15,155,200,200)}else if(im&&im.width){const cw=im.width/4,ch=im.height/2;cx.drawImage(im,cw,0,cw,ch,sx,170,170,170)}
 label(((()=>{const s=skinOf(c.k),z=s&&SKINS.find(q=>q.id===s);return z?z.n:c.n})())+'!',250+(1-Math.min(1,t/.18))*200,250,28,'#fff','center',col);{const s=GN[u.g]+' '+u.n;cx.font='16px Jua';cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle='#fff';cx.strokeText(s,250,284);const tw=cx.measureText(s).width;cx.fillStyle=gnFill(cx,u.g,250-tw/2,250+tw/2);cx.fillText(s,250,284);if(u.g===HID){taeguk(cx,250-tw/2-14,279,8,T*2);taeguk(cx,250+tw/2+14,279,8,-T*2)}}cx.restore();cx.globalAlpha=1}
// 이펙트는 위쪽 정보 막대(라운드·코인·버튼)를 덮지 않도록 그 아래에만 그림
function drawFx(){cx.save();cx.beginPath();cx.rect(0,58,W,H-58);cx.clip();try{drawFx0()}finally{cx.restore()}}
function drawFx0(){const pdt=Math.min(.05,Math.max(0,T-(G.lpT==null?T:G.lpT)));G.lpT=T;if(G.black>0){G.black-=pdt;cx.fillStyle='rgba(0,0,0,.92)';cx.fillRect(0,0,W,H)}drawVoids(pdt);drawPillars(pdt);drawBolts(pdt);drawBeams(pdt);drawAnims(state==='play'&&paused?0:pdt);heroShots(pdt);drawEqFly(pdt);drawParts(pdt);for(const original of G.fx){let f=original;
 if(f.sz>=115&&f.y<=PT+30){
  const span=(f.an?1.41:1.21)*(f.rot||f.ang||f.an==='implode'?Math.SQRT2:1);
  const d=Math.min(f.sz,(Math.min(W-4,PT-62))/span),[x,y]=auditFit(f.x,f.y,d*span);
  f={...f,x,y,sz:d};
 }
 const k=f.t/f.d;let sz=f.sz*(.6+k*.6);const dimF=G.focusT>0&&!f.big&&!M.lowfx?.4:1;cx.globalAlpha=(1-k*k)*dimF*(f.al||1);
 if(f.an){const im=IM[f.img];if(!im||!im.width){cx.globalAlpha=1;continue}const p=Math.min(1,f.t/.22),pop=p<1?.35+.8*(1-Math.pow(1-p,3))+.12*Math.sin(p*Math.PI):1+.03*Math.sin(f.t*9);sz=f.sz*pop;const fa=k>.7?1-(k-.7)/.3:1;cx.save();cx.translate(f.x,f.y);if(f.ang)cx.rotate(f.ang);
  if(f.an==='wipe'){const w=Math.min(1,f.t/.2);cx.save();cx.beginPath();cx.moveTo(0,0);cx.arc(0,0,sz,-Math.PI*1.05,-Math.PI*1.05+w*Math.PI*2.1);cx.closePath();cx.clip();cx.globalAlpha=fa;fitImg(f.img,0,0,sz);cx.restore();if(w<1&&!M.lowfx){cx.globalCompositeOperation='lighter';cx.globalAlpha=.5*fa;fitImg(f.img,0,0,sz*1.06)}}
  else if(f.an==='twist'){const gy=Math.min(1,f.t/.3),sx=.9+.12*Math.sin(f.t*14);cx.translate(0,sz*.5);cx.scale(sx,gy);cx.translate(0,-sz*.5);cx.globalAlpha=fa;fitImg(f.img,0,0,sz);if(!M.lowfx){cx.scale(-1,1);cx.globalCompositeOperation='lighter';cx.globalAlpha=.32*fa*(.6+.4*Math.sin(f.t*14));fitImg(f.img,0,0,sz*.96)}}
  else if(f.an==='implode'){const q=f.t/f.d,sc=q<.55?.55+.75*Math.min(1,q/.12)-.15*q:Math.max(.05,1.05-(q-.55)*2.1);cx.rotate(f.t*(1.2+q*5));cx.globalAlpha=q<.85?1:(1-q)/.15;fitImg(f.img,0,0,f.sz*sc);if(!M.lowfx){cx.globalCompositeOperation='lighter';cx.globalAlpha=.25+.35*q;cx.rotate(-f.t*3);fitImg(f.img,0,0,f.sz*sc*.8)}}
  else{if(f.rot)cx.rotate(f.t*f.rot);cx.globalAlpha=fa;fitImg(f.img,0,0,sz);if(!M.lowfx&&p<1){cx.globalCompositeOperation='lighter';cx.globalAlpha=(1-p)*.6;fitImg(f.img,0,0,sz*1.08)}}
  cx.restore();cx.globalAlpha=1;continue}
 if(f.rot){cx.save();cx.translate(f.x,f.y);cx.rotate(f.t*f.rot);const a0=cx.globalAlpha;fitImg(f.img,0,0,sz,a0);cx.restore();cx.globalAlpha=1;continue}if(f.cell!=null)cell(f.img,f.cell%4,Math.floor(f.cell/4),4,2,f.x,f.y,sz);else fitImg(f.img,f.x,f.y,sz);cx.globalAlpha=1}
 for(const t of G.txt){const k=t.t/t.d;cx.globalAlpha=(1-Math.max(0,k-.6)/.4)*(G.focusT>0?.45:1);label(t.s,t.x,t.y,t.sz,t.c);cx.globalAlpha=1}}
// HUD NAVY R01 — display colors only, shared with the operation-panel palette.
const HUD_NAVY=Object.freeze({
 bgStart:'#ffffff',bgEnd:'#e4f6ff',gold:'#3fb6ff',text:'#1d3557',number:'#ff7a1a',
 track:'#cfe8fb',timer:'#ff9a1a',bossTimer:'#ffad68',warning:'#ffad68',danger:'#ff796d',
 dangerOutline:'#ffffff',button:'#35a4f5',buttonAlt:'#7fdcff'
});
function drawHud(){const P=HUD_NAVY;rr(6,6,388,48,18);
 // Canvas equivalent of CSS linear-gradient(160deg,#162a4c,#0c182e).
 const dx=Math.sin(160*Math.PI/180),dy=-Math.cos(160*Math.PI/180),half=(388*Math.abs(dx)+48*Math.abs(dy))/2;
 const grad=cx.createLinearGradient(200-dx*half,30-dy*half,200+dx*half,30+dy*half);
 grad.addColorStop(0,P.bgStart);grad.addColorStop(1,P.bgEnd);
 cx.save();try{cx.fillStyle=grad;cx.fill();cx.strokeStyle=P.gold;cx.lineWidth=1.5;cx.stroke()}finally{cx.restore()}
 if(G.mode==='tower'){label('보스 탑 '+Math.max(1,G.r)+'층',16,20,16,P.number,'left',0);label(G.boss?'남은 시간 '+Math.ceil(Math.max(0,G.wt))+'초':'다음 층 준비 '+Math.ceil(Math.max(0,G.wt)),16,40,11,G.boss&&G.wt<10?P.warning:P.text,'left',0)}else{label(G.phase==='pre'?'준비':'라운드 '+G.r,16,20,16,P.number,'left',0);label(MAPS[mapOf(Math.max(1,G.r))].n,16,40,11,P.text,'left',0)}
 const tot=isBoss(G.r)&&G.phase!=='pre'?35:G.phase==='pre'?3:(G.r<=10?14:18);/* W-04 상단 배치: 마릿수(위험 시 18px)와 코인(18px 고정)이 모두 들어가도록 자리가 모자라면 마릿수 묶음을 왼쪽으로 당기고 라운드 시간 막대를 그만큼 짧게 */
 const w=monWeight(),wsz=w>=80?18:16,cs0=w+'/100',bigK=(M&&M.big?1.1:1);cx.font=(wsz*bigK)+'px Jua,sans-serif';const cw0=Math.max(cx.measureText(cs0).width,cs0.length*wsz*.62*bigK);
 const cs=fmt(G.coins);cx.font=(18*bigK)+'px Jua,sans-serif';const coinW=Math.max(cx.measureText(cs).width,cs.length*18*.62*bigK);const sh=Math.max(0,Math.min(18,162+cw0+28+coinW-(TOPB[0].x-4)));
 const tbw=40-sh;rr(90,36,tbw,6,3);cx.fillStyle=P.track;cx.fill();rr(90,36,Math.max(0,tbw*G.wt/tot),6,3);cx.fillStyle=isBoss(G.r)?P.bossTimer:P.timer;cx.fill();
 cell('ms_bean',0,1,3,3,148-sh,30,30);label(cs0,162-sh,30,wsz,w>=90?P.danger:w>=80?P.warning:P.number,'left',w>=80?P.dangerOutline:0);const cxw=G._cxw=Math.max(226-sh,162-sh+cw0+14);/* W-04: 위험(80 이상)은 경고색·어두운 외곽선으로 읽히게(평소 16px, 패배 직전 18px) */ // 마릿수(경고 표시)가 1px 양보 → 보상인 코인 숫자는 18px 유지 // 글꼴이 늦게 로드돼 폭이 작게 재져도 겹치지 않게 최소 폭 보장 // W-03: 세 자리 수(100/100)에서도 코인 표시와 겹치지 않게
 if(w>=80){rr(6,6,388,48,18);cx.strokeStyle='rgba(255,173,104,'+(.5+.5*Math.sin(T*10))+')';cx.lineWidth=3;cx.stroke()}
 fitImg('u_rw_coin',cxw,30,24*(1+(G.cpulse||0)*1.2));{G._cfs=18;label(cs,cxw+14,30,18,P.number,'left',0)} // 코인 숫자는 보상 표시라 줄이지 않음(fmt가 큰 수를 K·M으로 줄여 폭이 한정됨)
 for(const b of TOPB){{const ui=b.id==='pau'?'ui_pause':'ui_ff',im=IM[ui];if(im&&im.width){const s=Math.min(b.w,b.h)*1.12;fitImg(ui,b.x+b.w/2,b.y+b.h/2,s);if(b.id!=='pau'){cx.font='900 11px sans-serif';cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle=P.dangerOutline;cx.strokeText(speed+'x',b.x+b.w/2+s*.3,b.y+b.h/2+s*.36);cx.fillStyle=P.number;cx.fillText(speed+'x',b.x+b.w/2+s*.3,b.y+b.h/2+s*.36)}continue}}rr(b.x,b.y,b.w,b.h,12);cx.fillStyle=b.id==='pau'?P.button:P.buttonAlt;cx.fill();cx.lineWidth=2;cx.strokeStyle=P.gold;cx.stroke();label(b.id==='pau'?'Ⅱ':speed+'x',b.x+b.w/2,b.y+b.h/2,b.id==='pau'?16:14,b.id==='spd'&&speed>1?P.number:P.text,'center',0)}
}
function drawBossBar(){
 if(G.boss){const b=G.boss;label(b.boss.n.slice(0,9),172,442,11,'#b66a4a','left',0);rr(172,450,218,10,5);cx.fillStyle='#f3cdb0';cx.fill();rr(172,450,218*Math.max(0,b.hp/b.mh),10,5);cx.fillStyle='#ff8838';cx.fill();label('기력 '+Math.floor(G.en||0),390,442,10,'#7a5aa0','right',0)}
}
function drawPuzzle(){rr(6,PT,388,276+EX,24);cx.fillStyle='#ffe9b8';cx.fill();cx.lineWidth=4;cx.strokeStyle='#fff';cx.stroke();
 if(!G.boss){label('다음',318,449,13,'#a0704a','left',0);fitImg('f'+G.next2,362,449,22);label('기력 '+Math.floor(G.en||0),172,449,12,'#7a5aa0','left',0);rr(220,444,88,9,5);cx.fillStyle='#efe2f7';cx.fill();rr(220,444,88*Math.min(1,(G.en||0)/100),9,5);cx.fillStyle='#a35cff';cx.fill()}
 drawPSkills();
 rr(JL-4,JT-4,JR-JL+8,JB-JT+8,18);cx.fillStyle='#d79a5b';cx.fill();rr(JL,JT,JR-JL,JB-JT,14);const gr=cx.createLinearGradient(0,JT,0,JB);gr.addColorStop(0,'#fffdf7');gr.addColorStop(1,'#fff1d6');cx.fillStyle=gr;cx.fill();
 // 넘침 사전 경고(v105d): 남은 시간과 넘치면 잃는 실제 코인을 미리 표시
 if(G.warnJar>OVF_CFG.warn&&!G.blend){const left=Math.max(0,OVF_CFG.t-G.warnJar),lose=Math.floor(G.coins*OVF_CFG.lose),yy=jy(DANGER)+30,pul=.88+.12*Math.sin(T*14);cx.save();cx.globalAlpha=pul;rr(64,yy-14,272,28,14);cx.fillStyle='rgba(220,40,40,.88)';cx.fill();cx.font='15px Jua,sans-serif';cx.textAlign='center';cx.fillStyle='#fff';cx.fillText('넘치기 직전 '+left.toFixed(1)+'초 · 넘치면 코인 -'+fmt(lose),200,yy+5);cx.restore();
  if(!G.ovWarned){G.ovWarned=1;vib([25]);SFX.warn&&SFX.warn()}}else if(G.warnJar<=0)G.ovWarned=0;
 cx.setLineDash([8,6]);cx.strokeStyle=G.warnJar>0?'rgba(255,117,24,'+(.5+.5*Math.sin(T*14))+')':'rgba(255,153,84,.35)';cx.lineWidth=2;cx.beginPath();cx.moveTo(JL+6,jy(DANGER));cx.lineTo(JR-6,jy(DANGER));cx.stroke();cx.setLineDash([]);
 const r=FD[G.next].r,ax=Math.max(JL+r,Math.min(JR-r,G.aimX));cx.strokeStyle='rgba(160,112,74,.25)';cx.lineWidth=2;cx.beginPath();cx.moveTo(ax,jy(DY+r));cx.lineTo(ax,jy(JB));cx.stroke();
 cx.globalAlpha=G.dropCd>0?.4:1;drawFruit({t:G.next,x:ax,y:DY,r,sq:0},jy(DY));cx.globalAlpha=1;for(const f of G.fruits)drawFruit(f,jy(f.y));drawSnackFx();
 cx.fillStyle='rgba(255,255,255,.35)';rr(JL+8,JT+10,10,JB-JT-30,5);cx.fill();drawBlender();drawFinale();drawCombo();
 // 성장도
 const sy=JB+17,sx0=22,stp=31.2;rr(14,JB+5,372,24,12);cx.fillStyle='rgba(255,255,255,.75)';cx.fill();
 for(let t=0;t<11;t++){const xx=sx0+t*stp+6;if(t>0)label('›',xx-stp/2,sy,12,'#d79a5b',null,0);
  const top=t>=8,made=G.made&&G.made[t];if(top){cx.beginPath();cx.arc(xx,sy,12+(made?0:Math.sin(T*4)),0,7);cx.fillStyle=made?'#ffd23f':['','','','','','','','','#ffe1a6','#fdefd2','#e8d4ff'][t];cx.fill()}
  fitImg('f'+t,xx,sy,top?21:17);if(top&&!made)label(['','','','','','','','','★','★★','★★★'][t],xx,sy-13,8,'#ff7a3d',null,'#fff');if(made)label('✓',xx+9,sy+7,9,'#22a06b',null,'#fff')}
 cx.beginPath();cx.arc(373,sy,9,0,7);cx.fillStyle='#ffb347';cx.fill();cx.lineWidth=2;cx.strokeStyle='#fff';cx.stroke();label('!',373,sy,12,'#fff',null,0)}
// 간식 그림 크기 보정 (v105b): 그림의 실제 면적 반지름이 물리 반지름과 같도록 테마·단계별 배율(측정값, ±8% 안). 판정은 그대로
const FRUIT_VIS={"fruit": [1.008, 1.03, 1.08, 0.992, 1.018, 0.974, 0.965, 0.943, 1.067, 0.94, 1.024], "sea": [1.043, 0.955, 1.08, 1.052, 1.08, 1.08, 1.08, 1.076, 1.08, 1.08, 1.08], "cook": [0.94, 0.98, 0.945, 1.012, 0.993, 0.948, 0.953, 1.007, 0.99, 1.08, 1.053]};
function fvis(t){const a=FRUIT_VIS[(M&&M.theme)||'fruit'];return(a&&a[t])||1}
function drawFruit(f,yy){const s=1+Math.sin(f.sq*25)*.12*(f.sq/.25);let pk=1;if(f.pop>0){f.pop=Math.max(0,f.pop-1/60/.22);const k=1-f.pop;pk=M.lowfx?1:(k<.55?.72+.5*k/.55*1.0:1.22-.22*(k-.55)/.45);if(pk>1.22)pk=1.22}cx.save();cx.translate(f.x,yy==null?f.y:yy);if(f.bl){cx.rotate(f.rot||0);cx.scale(f.sc==null?1:f.sc,f.sc==null?1:f.sc)}cx.scale(s*pk,pk/s);if(!M.fup){cx.beginPath();cx.ellipse(0,f.r*.82,f.r*.8,f.r*.22,0,0,7);cx.fillStyle='rgba(120,70,30,.12)';cx.fill()}if(f.ang&&gfxLv()>=2)cx.rotate(f.ang);fitImg('f'+f.t,0,0,f.r*2.25*fvis(f.t));cx.restore()}
function drawBar(){for(const b of BAR){rr(b.x,b.y,b.w,b.h,16);const can=b.id==='sum'?(G.coins>=sumCost()||mergeCount()>0):b.id==='myth'?RECIPES.some(r=>recipeOK(r)&&!r.hid&&canCraft(r)):true;
  cx.fillStyle=b.id==='auto'?(G.auto?'#3cc7a8':'#fff'):b.id==='sum'?(can?'#ff9a56':'#fccf9c'):b.id==='all'?(mergeCount()?'#3cc7a8':'#bfe3d9'):b.id==='myth'&&can?'#ffbf2f':'#fff';cx.fill();cx.lineWidth=3;cx.strokeStyle=b.id==='sum'?'#ff6701':'#fdddb8';cx.stroke();
  if(b.id==='myth'&&can&&!M.rdyOff){const n=RECIPES.filter(r=>recipeOK(r)&&!r.hid&&canCraft(r)).length,low=!!M.lowfx;cx.save();cx.globalAlpha=low?.9:.55+.45*Math.sin(T*6);rr(b.x-3,b.y-3,b.w+6,b.h+6,18);cx.lineWidth=3;cx.strokeStyle='#ff9a00';cx.stroke();cx.restore();if(n){cx.beginPath();cx.arc(b.x+b.w-6,b.y+6,9,0,7);cx.fillStyle='#ff5a1a';cx.fill();label(String(n),b.x+b.w-6,b.y+6,11,'#fff','center',0)}} // 조합 가능 동안 버튼 강조·개수(v105d)
  if(b.id==='sum'){const n=mergeCount();fitImg('u_rw_gift',b.x+24,b.y+21,28);label('뽑기 · 합성',b.x+b.w/2+12,b.y+14,17,'#fff','center',0);fitImg('u_rw_coin',b.x+b.w/2-8,b.y+31,12);label(String(sumCost())+(n?'  ·  합칠 짝 '+n:''),b.x+b.w/2,b.y+31,11,'#fff','left',0);if(n){cx.beginPath();cx.arc(b.x+b.w-8,b.y+7,8,0,7);cx.fillStyle='#3cc7a8';cx.fill();label(String(n),b.x+b.w-8,b.y+7,10,'#fff','center',0)}}
  if(b.id==='all'){const n=mergeCount();label('모두 합성',b.x+b.w/2,b.y+15,16,n?'#fff':'#fddab3','center',n?'#ff6701':0);label(n?n+'쌍 · 자동 배치':'짝 없음',b.x+b.w/2,b.y+31,10,n?'#fff':'#fddab3','center',0);if(n){cx.beginPath();cx.arc(b.x+b.w-5,b.y+5,7,0,7);cx.fillStyle='#ff7417';cx.fill();label(String(n),b.x+b.w-5,b.y+5,9,'#fff','center',0)}}
  if(b.id==='auto'){label('자동',b.x+b.w/2,b.y+14,14,G.auto?'#fff':'#b66a4a','center',0);label(G.auto?'켜짐 ●':'꺼짐',b.x+b.w/2,b.y+30,10,G.auto?'#fff':'#b8a69a','center',0);if(G.auto){cx.beginPath();cx.arc(b.x+b.w/2,b.y+b.h/2,24+Math.sin(T*6)*1.5,0,7);cx.strokeStyle='rgba(60,199,168,.35)';cx.lineWidth=2;cx.stroke()}}
  if(b.id==='upg'){fitImg('u_ic2_star',b.x+12,b.y+14,16);label('강화',b.x+b.w/2,b.y+31,12,'#b66a4a','center',0)}
  if(b.id==='myth'){fitImg('u_rw_crown',b.x+b.w/2,b.y+13,18);label(goalRecipe()?'연성 '+Math.floor(G.fg||0)+'%':'조합',b.x+b.w/2,b.y+31,12,can?'#fff':'#b66a4a','center',0);if(G.fg>0){rr(b.x+8,b.y+b.h-6,(b.w-16)*Math.min(1,G.fg/100),3,1.5);cx.fillStyle='#a35cff';cx.fill()}if(can){cx.beginPath();cx.arc(b.x+b.w-6,b.y+6,6,0,7);cx.fillStyle='#ff7417';cx.fill()}}
  if(b.id==='syn'){const n=G.B?Object.values(G.B.syn).filter(s=>s.l>0).length:0;label('전투력',b.x+b.w/2,b.y+13,10,'#b66a4a','center',0);label(fmt(battlePower()),b.x+b.w/2,b.y+29,15,'#ff8838','center',0);if(n){cx.beginPath();cx.arc(b.x+b.w-6,b.y+6,7,0,7);cx.fillStyle='#ff7a3d';cx.fill();label(String(n),b.x+b.w-6,b.y+6,9,'#fff','center',0)}}
  if(b.id==='spd')label(speed+'x',b.x+b.w/2,b.y+22,15,speed>1?'#ff7214':'#9a8474','center',0);if(b.id==='pau')label('Ⅱ',b.x+b.w/2,b.y+22,17,'#9a8474','center',0)}
 for(const b of BAR)if(b.pr>0){b.pr-=.016;rr(b.x,b.y,b.w,b.h,16);cx.fillStyle='rgba(255,255,255,'+Math.min(.5,b.pr*4)+')';cx.fill()}}
function draw(){BattleArt.tick();globalThis.P01?.tick();if(globalThis.NyamAdaptiveCombat?.render?.())return;const idle=!G||state!=='play'&&state!=='over';if(idle&&idlePainted)return;
 cx.setTransform(1,0,0,1,0,0);cx.fillStyle='#fdf1d8';cx.fillRect(0,0,cv.width,cv.height);idlePainted=idle;if(idle)return;
 const shk=G.shake>0&&!M.lowfx&&!M.noShake,shx=shk?(VR()-.5)*G.shake*14:0,shy=shk?(VR()-.5)*G.shake*14:0;cx.setTransform(DPR*S,0,0,DPR*S,DPR*(OX+shx*S),DPR*(OY+shy*S));drawBg();drawHud();drawUltDeco();drawUnits();drawReadyTop();drawMons();drawMonVfx();drawShots();drawPSFx();if(G.boss){const cw=G._cxw||226;rr(cw-14,14,TOPB[0].x-4-(cw-14),32,14);cx.fillStyle='rgba(255,255,255,.92)';cx.fill();fitImg('u_rw_coin',cw,30,22*(1+(G.cpulse||0)*1.2));label(fmt(G.coins),cw+14,30,G._cfs||17,'#d48a00','left',0)}drawPuzzle();drawBossBar();drawFx();cx.save();cx.beginPath();cx.rect(0,58,W,PT-58);cx.clip();try{FoodFX.explosions(cx);HomeFX.draw(cx);Stage16.paint(cx);Ocean18.draw(cx)}finally{cx.restore()}drawCutin();drawMinis(Math.min(.05,Math.max(0,T-(G.mnT==null?T:G.mnT))));G.mnT=T;drawUlt();drawBar();drawCoinFly(Math.min(.05,Math.max(0,T-(G.cfT==null?T:G.cfT))));G.cfT=T;
 if(G.flash>0&&!M.lowfx&&!M.noFlash){cx.fillStyle='rgba(255,255,255,'+G.flash*.8+')';cx.fillRect(0,0,W,H)}
 if(G.bwarn>0){const k=G.bwarn,a=Math.min(1,k/.4,(2.2-k)/.2),pl=.5+.5*Math.sin(T*14);cx.save();cx.globalAlpha=a;
  for(const[x0,y0,x1,y1]of[[0,0,W,0],[0,H,W,H]]){}const gv=cx.createRadialGradient(W/2,H*.32,H*.25,W/2,H*.32,H*.75);gv.addColorStop(0,'rgba(255,0,0,0)');gv.addColorStop(1,'rgba(220,20,30,'+(.5+.3*pl)+')');cx.fillStyle=gv;cx.fillRect(0,0,W,H);
  const by=150;cx.fillStyle='rgba(30,0,0,.78)';cx.fillRect(0,by,W,58);cx.save();cx.beginPath();cx.rect(0,by,W,58);cx.clip();cx.fillStyle='rgba(255,200,40,.9)';const off=(T*80)%28;for(let x=-28;x<W+28;x+=28){cx.beginPath();cx.moveTo(x+off,by);cx.lineTo(x+off+14,by);cx.lineTo(x+off+4,by+6);cx.lineTo(x+off-10,by+6);cx.fill();cx.beginPath();cx.moveTo(x-off,by+58);cx.lineTo(x-off+14,by+58);cx.lineTo(x-off+4,by+52);cx.lineTo(x-off-10,by+52);cx.fill()}cx.restore();
  label('WARNING',W/2,by+25,30,pl>.5?'#ff3b3b':'#ffd23f','center','#300');label((G.bwarnN||'보스')+' 등장!',W/2,by+46,13,'#fff','center',0);cx.restore();cx.globalAlpha=1}
 drawUltPres();drawNotify();
 
 if(G.phase==='pre')label(Math.ceil(G.wt)||'',200,250,60,'#ff8838','center','#fff');
 if(G.mode==='tower'&&!G.boss&&G.wt>0&&state==='play'){cx.globalAlpha=.88;rr(95,250,210,52,20);cx.fillStyle='rgb(106,92,255)';cx.fill();cx.globalAlpha=1;label('다음 층까지 '+Math.ceil(G.wt)+'초',200,268,18,'#ffd23f','center',0);label('지금 소환·합성으로 준비!',200,289,12,'#fff','center',0)}
 drawTut();
 if(G.cnt>0){cx.fillStyle='rgba(57,33,23,.25)';cx.fillRect(0,0,W,H);label(Math.ceil(G.cnt/.5)+'',200,300,90-((G.cnt%.5)/.5)*20,'#fff','center','#ff8838')}}

/* ---------- 입력 ---------- */
let drag=null,aiming=false;
const toL=e=>globalThis.NyamAdaptiveCombat?.active?.()?globalThis.NyamAdaptiveCombat.toWorld(e):[(e.clientX-OX)/S,(e.clientY-OY)/S];const inR=(x,y,b)=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h;
// 작은 화면 선택 보정 (v105c): 칸 주인(거대 유닛) 찾기 + 빈 칸을 눌렀으면 가까운 유닛을 0.6칸 안에서 고름
function pickUnitAt(x,y){const i=cellAt(x,y);if(i>=0){const o=ownerAt(i);if(o>=0)return o}let best=-1,bd=Math.min(CW,CH)*.6+6;G.cells.forEach((c,j)=>{if(!c)return;const[a,b]=cellC(j),d=Math.hypot(a-x,b-y)-(Math.max(c.w||1,c.h||1)-1)*Math.min(CW,CH)*.5;if(d<bd){bd=d;best=j}});return best}
function cellAt(x,y){const c=Math.floor((x-GX)/CW),r=Math.floor((y-GY)/CH);if(c<0||c>=GCOL||r<0||r>=GROW)return-1;return r*GCOL+c}
// 여러 손가락 (U-3, v105b): 조준·끌기 중인 첫 손가락만 따라가고, 두 번째 손가락은 무시
let PID=null;
cv.addEventListener('pointerdown',e=>{au();if(state!=='play'||paused)return;if(PID!=null&&(aiming||drag)&&e.pointerId!==PID)return;const[x,y]=toL(e);
 for(const b of BAR)if(x>=b.x-2&&x<=b.x+b.w+2&&y>=b.y-12&&y<=b.y+b.h+14){/* W-04: 눌리는 높이 확장(그림은 그대로) */if(b.id==='sum'||b.id==='all'){barTap(b.id);b.pr=.12}else barDown={id:b.id,x,y};return}
 for(const b of TOPB)if(x>b.x-2&&x<b.x+b.w+2&&y>b.y-12&&y<b.y+b.h+12){barTap(b.id);return}
 if(y>PT&&y<PT+36&&psTap(x,y))return;
 if(y>=JB+6&&y<PT+276+EX){if(Math.hypot(x-373,y-(JB+17))<16)fruitPanel();return}
 if(y>PT&&y<JB+6){aiming=true;PID=e.pointerId;G.aimX=x;return}
 const i=pickUnitAt(x,y);if(i>=0&&G.cells[i]){PID=e.pointerId;drag={i,x,y,sx:x,sy:y,moved:false,unit:G.cells[i]};cv.setPointerCapture&&cv.setPointerCapture(e.pointerId)}});
cv.addEventListener('pointermove',e=>{if(state!=='play')return;if(PID!=null&&e.pointerId!==PID)return;const[x,y]=toL(e);if(drag){drag.x=x;drag.y=y;if(Math.hypot(x-drag.sx,y-drag.sy)>8)drag.moved=true}else if((aiming||e.pointerType==='mouse')&&y>PT-40)G.aimX=x});
let barDown=null;
function cancelBoardInput(){PID=null;drag=null;aiming=false;barDown=null}
function staleBoardDrag(){return drag&&(paused||state!=='play'||!G||G.cells[drag.i]!==drag.unit)}
addEventListener('blur',cancelBoardInput);
addEventListener('resize',cancelBoardInput);
cv.addEventListener('lostpointercapture',e=>{if(e.pointerId===PID)cancelBoardInput()});
cv.addEventListener('pointerup',e=>{if(PID!=null&&e.pointerId!==PID)return;if(state!=='play'||paused||staleBoardDrag()){cancelBoardInput();return}PID=null;const[x,y]=toL(e);
  if(barDown){const bd=barDown;barDown=null;const b=BAR.find(q=>q.id===bd.id);if(b&&x>b.x-6&&x<b.x+b.w+6&&y>b.y-10&&y<b.y+b.h+8&&Math.hypot(x-bd.x,y-bd.y)<36&&!paused)barTap(b.id);return}if(aiming){aiming=false;G.aimX=x;dropFruit()}
 if(drag){const d=drag;drag=null;G.editT=1.2;if(!d.moved){unitInfo(d.i);return}const raw=cellAt(x,y);if(raw<0)return;const own=ownerAt(raw),ti=own>=0?own:raw;if(ti===d.i)return;const a=G.cells[d.i],b=G.cells[ti];
  if((a.w||1)*(a.h||1)>1||(b&&(b.w||1)*(b.h||1)>1)){if(b&&b.k===a.k){toast('전설 이상은 합성 대신 조합 재료예요');return}moveGiant(d.i,raw);return}if(b&&(a.lock||b.lock)&&b.k&&(b.k===a.k||U[a.k].g===LEG-1)){toast('잠긴 유닛은 합성하지 않아요 · 눌러서 잠금을 풀 수 있어요',1.8);return}
  if(b&&b.k!==a.k&&U[a.k].g===LEG-1&&U[b.k].g===LEG-1&&(a.st||1)===2&&(b.st||1)===2){mergeAt(d.i,ti,'drag')}else if(b&&U[a.k].g===LEG-1&&U[b.k].g===LEG-1&&b.k!==a.k){toast('영웅은 ★2끼리면 서로 달라도 합쳐져요 (지금 ★'+(a.st||1)+' / ★'+(b.st||1)+')',2)}else if(b&&b.k===a.k&&U[a.k].g<LEG){const ug=U[a.k].g,sa=a.st||1,sb=b.st||1;if(ug<2)mergeAt(d.i,ti,'drag');else if(sa!==sb)toast('같은 별끼리 합쳐요 (★'+sa+' / ★'+sb+')');else if(sa===1){G.cells[d.i]=null;b.st=2;b.born=.4;const[x,y]=cellC(ti);fx(x,y,'fx_firework',80,.6);txt(x,y-42,U[b.k].n+' ★2!',GC[ug],17,1.2);SFX.merge();G.st.merges++}else mergeAt(d.i,ti,'drag')}else if(b&&b.k===a.k)toast('전설 이상은 합성 대신 조합 재료예요');else{G.cells[ti]=a;G.cells[d.i]=b}}});
// 거대 유닛 옮기기: 놓은 칸이 가운데가 되게 자리 잡고, 자리가 비어 있으면 이동. 막혀 있으면 그대로 두고 안내(돌려서 들어가면 돌림)
function moveGiant(from,raw){const a=G.cells[from];if(!a)return;let w=a.w||1,h=a.h||1;const rc=Math.floor(raw/GCOL),cc=raw%GCOL;
 for(const[ww,hh] of (w===h?[[w,h]]:[[w,h],[h,w]])){const r0=Math.max(0,Math.min(GROW-hh,rc-Math.floor((hh-1)/2))),c0=Math.max(0,Math.min(GCOL-ww,cc-Math.floor((ww-1)/2))),t=r0*GCOL+c0;
  if(spanFree(t,ww,hh,from)){G.cells[from]=null;a.w=ww;a.h=hh;if(ww*hh===1){delete a.w;delete a.h}G.cells[t]=a;a.flip=null;if(ww!==w)toast('돌려서 놓았어요',1);return}}
 toast('그 자리는 막혀 있어요 · 자동 정리(모두 합성 버튼)로 자리를 만들 수 있어요',1.8)}
['touchstart','touchmove','touchend'].forEach(ev=>cv.addEventListener(ev,e=>{if(e.cancelable)e.preventDefault()},{passive:false}));addEventListener('contextmenu',e=>e.preventDefault());addEventListener('selectstart',e=>e.preventDefault());
cv.addEventListener('pointercancel',e=>{if(PID!=null&&e.pointerId!==PID)return;cancelBoardInput()});
function barTap(id){if(id==='auto'){G.auto=!G.auto;G.autoT=0;G.autoSkip=G.auto?RECIPES.filter(r=>recipeOK(r)&&canCraft(r)).map(r=>r.k):[];toast(G.auto?'자동 뽑기 켜짐 · 조합할 수 있으면 알아서 멈춰요':'자동 뽑기 꺼짐',1.4);return}if(id==='sum')smartSum();if(id==='all')mergeAll();if(id==='myth')recipePanel();if(id==='syn')synPanel();if(id==='spd')cycleSpeed();if(id==='pau')pausePanel()}

/* ---------- 저장 ---------- */
// W-02: 소모된 간식 제외. 피날레가 이미 정산(영수증)됐으면 그 대형 간식도 제외 → 재접속해도 같은 피날레 재실행 없음
function finDone(id){return !!id&&(G.st.finRc||[]).includes(id)}
function saveFruits(){const done=finDone(G.st.finCur);return G.fruits.filter(f=>(!f.dead||f.bl)&&!(done&&f.t>=10))}
function runMissionState(ms,spd){
 const flags=Object.create(null),valid=ms&&typeof ms==='object'&&!Array.isArray(ms);let cap=0;
 for(const m of MISSIONS){if(valid&&Object.prototype.hasOwnProperty.call(ms,m.id)&&ms[m.id]===1){flags[m.id]=1;const v=m.rw&&m.rw.spd;if(Number.isFinite(v)&&v>0)cap+=v}}
 return {ms:flags,msSpd:Number.isFinite(spd)&&spd>=0&&spd<=cap?spd:0};
}
let resumeProbe=null;
function traceRound(tag){
 try{console.info('[round-probe]',JSON.stringify({tag,r:G.r,wt:G.wt??0,ph:G.phase,sl:G.spawnLeft??0,coins:G.coins,paused,ms:Math.round(performance.now())}))}catch{}
}
function probeFrame(){
 const p=resumeProbe;if(!p)return;
 if(G!==p.run||state!=='play'){resumeProbe=null;return}
 if(p.at===null){p.at=performance.now();traceRound('resume-first')}
 else if(performance.now()-p.at>=4000){traceRound('resume-4s');resumeProbe=null}
}
function saveRun(){if(!G||state!=='play'||G.r<1||G.mode==='tower'||G.mode==='daily')return false;
 // W-02: 메타(보상·영수증) 저장이 실패한 상태면 메타를 먼저 다시 저장하고, 그래도 실패하면 판 저장도 멈춤 → 판 진행이 지급 기록보다 앞서 저장되지 않음(보상 손실 방지)
 if(SAVE.metaFail&&saveMeta()===false)return false;
 const mission=runMissionState(G.ms,G.msSpd);traceRound('before-save');return store.set(KR(),{r:G.r,startR:G.startR,coins:G.coins,ms:mission.ms,msSpd:mission.msSpd,en:Number.isFinite(G.en)&&G.en>=0&&G.en<=100?G.en:0,cost:G.cost,nsum:G.nsum,upg:G.upg,kills:G.kills,bc:GCOL,br:GROW,wait:G.wait||[],cells:G.cells.map(c=>c&&(c.st>1||c.lock||(c.w||1)*(c.h||1)>1?[c.k,c.st||1,c.lock?1:0,c.w||0,c.h||0]:c.k)),fg:G.fg||0,dye:G.dye||0,paid:G.paid||0,paidCl:G.paidCl||0,fruits:saveFruits().map(f=>[f.t,Math.round(f.x),Math.round(f.y)]),next:G.next,next2:G.next2,st:G.st,
  v:2,ph:G.phase,wt:+(G.wt||0).toFixed(2),sl:G.spawnLeft||0,sT:+(G.spawnT||0).toFixed(2),gs:_gs>>>0,ct:+(G.ct||0).toFixed(2),
  mons:G.mons.filter(m=>!m.boss&&m.hp>0).slice(0,90).map(m=>[m.k,Math.round(m.p),Math.round(m.hp),Math.round(m.mh)]),boss:G.boss&&G.boss.hp>0?[Math.round(G.boss.p),G.boss.hp,G.boss.mh,G.boss.boss]:null})}
// W-02 P0-1: 저장된 라운드를 되감지 않고 그대로 복원(startRound 재실행 없음 → 라운드 뽑기권·보스 소환·웨이브 재소환 없음)
// 예전 저장(v 없음): 진행 중이던 라운드로 보고 남은 몬스터만 복원, 남은 소환 0, 짧은 대기 뒤 다음 라운드
function loadRun(r){newRun(1);resumeProbe={run:G,at:null};const v2=r.v>=2,mission=runMissionState(r.ms,r.msSpd);Object.assign(G,{r:r.r,startR:r.startR,coins:r.coins,ms:mission.ms,msSpd:mission.msSpd,en:Number.isFinite(r.en)&&r.en>=0&&r.en<=100?r.en:0,cost:r.cost,nsum:r.nsum,upg:r.upg,kills:r.kills,next:r.next,next2:r.next2,st:r.st||G.st,
  phase:v2?(r.ph==='pre'?'pre':'wave'):'wave',wt:v2?Math.max(1,+r.wt||0):(isBoss(r.r)?20:8),spawnLeft:v2?Math.max(0,r.sl|0):0,spawnT:v2?Math.max(.3,+r.sT||0):1,ct:v2?+r.ct||0:0,resumed:1});
 if(!G.st.runTag)G.st.runTag='L'+hashStr(JSON.stringify([r.startR,r.r,r.kills,r.st])).toString(36); // 예전 판: 같은 저장본이면 같은 ID(판 저장이 계속 실패해도 영수증이 이어짐)
 if(v2&&r.gs)seedGR(r.gs);else seedGR(hashStr(G.st.runTag+':'+r.r));calcBuffs();
 {const oc=r.bc||5,orow=r.br||4;boardSetup(...(r.bc?[r.bc,r.br]:boardDims()));} // 예전 판(5×4)은 같은 행·열 자리로 옮기고, 새 칸은 비움
 G.cells=Array(NC()).fill(null);G.wait=(r.wait||[]).filter(w=>w&&U[w.k]);G.fg=r.fg||0;G.dye=r.dye||0;G.paid=r.paid||0;G.paidCl=r.paidCl||0;const ocol=r.bc||5;const pend=[];
 r.cells.forEach((k0,i)=>{const k=Array.isArray(k0)?k0[0]:k0,st=Array.isArray(k0)?k0[1]:1,lk=Array.isArray(k0)&&k0[2]?1:0,sw=Array.isArray(k0)&&k0[3]||0,sh=Array.isArray(k0)&&k0[4]||0;if(!k||!U[k])return;
  const rr0=Math.floor(i/ocol),cc0=i%ocol,ni=rr0*GCOL+cc0;const c={k,st,lock:lk,cd:0,at:0,dir:'f',flip:false,dis:0,web:0,born:0,mana:0};
  const[w0,h0]=sw?[sw,sh]:shapeOf(k);if(rr0<GROW&&cc0<GCOL&&w0*h0===1&&!G.cells[ni]&&ownerAt(ni)<0){G.cells[ni]=c}else pend.push([ni,c,w0,h0])});
 pend.forEach(([ni,c,w0,h0])=>{const sp=w0*h0>1?findSpan(w0,h0,ni):(ownerAt(ni)<0&&ni<NC()?{i:ni,w:1,h:1}:findSpan(1,1,ni));if(sp){c.w=sp.w;c.h=sp.h;if(sp.w*sp.h===1){delete c.w;delete c.h}G.cells[sp.i]=c}else G.wait.push({k:c.k,st:c.st})});
 G.fruits=r.fruits.map(([t,x,y])=>({t,x,y,vx:0,vy:0,r:FD[t].r,age:2,ov:0,sq:0}));{const fc=G.st.finCur||(G.st.finSeq&&G.st.runTag?G.st.runTag+':'+G.st.finSeq:null); // 예전 저장(finCur 없음)은 마지막 피날레 번호로 판단
  if(finDone(fc)){G.fruits=G.fruits.filter(f=>f.t<10);G.st.finCur=null} // 이미 정산된 피날레의 대형 간식은 소모된 것으로 처리
  if(G.fruits.some(f=>f.t>=10)){G.finPend=1;G.finDue=1.8;G.finResume=G.st.finCur&&!finDone(G.st.finCur)?G.st.finCur:null}} // 피날레 도중 종료·재접속: 바구니가 남아 있으면 다시(이미 소탕했으면 영수증으로 처치·보상 생략)
 G.mons=(r.mons||[]).filter(x=>MT[x[0]]).map(([k,p,hp,mh])=>{const d=MT[k],m=mkMon(k,mh,d.spd,d.sz);m.p=p;m.hp=hp;return m});
 if(r.boss&&r.boss[1]>0){const b=r.boss[3];const m=mkMon(b.img,r.boss[2],30,62);m.p=r.boss[0];m.hp=r.boss[1];m.boss=b;m.skT=5;m.fly=false;G.mons.push(m);G.boss=m}}
function hashStr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
const autoPause=()=>{if(state==='play'&&G){saveRun();saveMeta();if(!paused)pausePanel()}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause()});
addEventListener('pagehide',autoPause);addEventListener('blur',autoPause);document.addEventListener('freeze',autoPause);
setInterval(()=>{if(state==='play'&&G&&!paused)saveRun()},8000);

/* ---------- 루프 ---------- */
let last=performance.now();
const PF={n:0,s:0};
// ---------- 실기기 성능 진단 (설정 > 성능 측정) : 켰을 때만 기록, 게임 수치·저장과 무관 ----------
const PERF={on:false,fr:[],up:[],dr:[],di:0,frames:0,hud:null,t:0};
function perfRec(f,u,d){const P=PERF;if(P.fr.length>=600){P.fr.shift();P.up.shift();P.dr.shift()}P.fr.push(f);P.up.push(u);P.dr.push(d);P.frames++;
 if(P.hud&&performance.now()-P.t>500){P.t=performance.now();const s=perfStats(120);P.hud.textContent=`${s.fps}fps · 최저1% ${s.low}fps · 프레임 ${s.f50}/${s.f95}ms · 계산 ${s.u50} · 그리기 ${s.d50}ms · 그림호출 ${s.di}`}}
function _q(a,p){if(!a.length)return 0;const b=a.slice().sort((x,y)=>x-y);return b[Math.min(b.length-1,Math.floor(b.length*p))]}
function perfStats(n){const P=PERF,fr=P.fr.slice(-n),up=P.up.slice(-n),dr=P.dr.slice(-n),avg=fr.reduce((a,b)=>a+b,0)/(fr.length||1),r=x=>Math.round(x*10)/10;
 return {fps:r(1000/(avg||1)),low:r(1000/(_q(fr,.99)||1)),f50:r(_q(fr,.5)),f95:r(_q(fr,.95)),u50:r(_q(up,.5)),u95:r(_q(up,.95)),d50:r(_q(dr,.5)),d95:r(_q(dr,.95)),di:Math.round(P.di/Math.max(1,P.frames))}}
function perfOn(on){PERF.on=on;PERF.fr=[];PERF.up=[];PERF.dr=[];PERF.di=0;PERF.frames=0;const C=CanvasRenderingContext2D.prototype;
 if(on&&!C._di0){C._di0=C.drawImage;C.drawImage=function(){PERF.di++;return C._di0.apply(this,arguments)}}if(!on&&C._di0){C.drawImage=C._di0;delete C._di0}
 if(on&&!PERF.hud){const h=document.createElement('div');h.id='perfhud';document.body.appendChild(h);PERF.hud=h}if(!on&&PERF.hud){PERF.hud.remove();PERF.hud=null}}
function imgMB(){let s=0,n=0;for(const k of Object.keys(IMRAW)){const i=IMRAW[k];if(i&&i.naturalWidth){s+=i.naturalWidth*i.naturalHeight*4;n++}}let l=0;_lb.forEach(e=>l+=e.cv.width*e.cv.height*4);if(_DA)l+=_DA.cv.width*_DA.cv.height*4;if(_DAscr)l+=_DAscr.width*_DAscr.height*4;_lbPool.forEach(c=>l+=c.width*c.height*4);return {img:Math.round(s/1e6),n,label:+(l/1e6).toFixed(1)}}
function devInfo(){const n=navigator;return {ua:n.userAgent,mem:n.deviceMemory||'?',cpu:n.hardwareConcurrency||'?',dpr:devicePixelRatio,scr:screen.width+'x'+screen.height,canvas:cv.width+'x'+cv.height,gfx:M.gfx+(M.autoLite?'(가볍게 전환됨)':''),gq:M.gq,heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6)+'MB':'측정불가'}}
// 표준 측정: 같은 장면(60R · 유닛 16 · 몬스터 40 · 간식 30 · 2초마다 궁극기)을 20초 돌림. 끝나면 측정 전 상태로 되돌리고 저장하지 않음
function benchRun(done,sec){sec=sec||20;const snap=JSON.stringify(M),runSnap=localStorage.getItem(KR());SAVE.suspend++;perfOn(true);const was=PERF.hud;
 newRun(60);G.bench=1;const pool=['u63','u64','u65','u62','u59','u58','u57','u55','u45','u42','u41','u23','u53','u60','u61','u56'];pool.forEach((k,i)=>{if(U[k])putUnit(i,k,1)});
 G.wt=1e9;G.phase='wave';G.spawnLeft=0;for(let i=0;i<40;i++){const m=mkMon('bean',9e12,22,40);m.p=40+i*14;G.mons.push(m)}for(let i=0;i<30;i++)G.fruits.push({t:i%7,x:40+(i*37)%320,y:560+Math.floor(i/9)*30,vx:0,vy:0,r:FD[i%7].r,age:2,ov:0,sq:0});
 hide();state='play';paused=false;G.cnt=0;const t0=performance.now();let k=0;
 const tick=()=>{if(!G||!G.bench||paused||state!=='play'){end(true);return}const el=(performance.now()-t0)/1000;if(el>k*2){k++;for(let j=0;j<2;j++){const i=Math.floor(VR()*16);if(G.cells[i])try{castSkill(i)}catch(e){}}}
  if(el<sec)setTimeout(tick,100);else end(false)};
 const end=(cancel)=>{const st=perfStats(9999),mb=imgMB(),dv=devInfo();try{M=JSON.parse(snap)}catch(e){}if(runSnap!=null&&r02CanWrite())try{localStorage.setItem(KR(),runSnap)}catch(e){}applyGfx();fit();G=null;state='home';paused=true;SAVE.suspend--;perfOn(false);done&&done({cancel,st,mb,dv,sec})};
 setTimeout(()=>{PERF.fr=[];PERF.up=[];PERF.dr=[];PERF.di=0;PERF.frames=0;tick()},1500)}
// 간식 방향: 아래에서 쏘아 올리기 = 통을 위아래로 뒤집어 그리기만 함 (물리·판정·밸런스 그대로)
function jy(y){return M.fup?JT+JB-y:y}function loop(now){probeFrame();const raw=(now-last)/1000,dt=Math.min(.05,raw);last=now;if(state==='play'&&!paused&&raw<.2){PF.n++;PF.s+=raw;if(PF.n>=120){if(M.autoq!==false){const fps=PF.n/PF.s;if(fps<38&&DPRMAX>1.75&&(devicePixelRatio||1)>2){DPRMAX-=.5;fit()}else if(fps<26&&M.gfx==='auto'&&!M.lowfx){M.lowfx=true;M.autoLite=true}else if(fps>52&&M.autoLite){M.lowfx=false;M.autoLite=false}else if(fps>55&&DPRMAX<3){DPRMAX=Math.min(3,DPRMAX+.5);fit()}}PF.n=PF.s=0}}const _t0=PERF.on?performance.now():0;if(state==='play'&&!paused&&G){if(G.cnt>0){G.cnt-=dt;T+=dt}else update(dt)}else T+=dt;const _t1=PERF.on?performance.now():0;try{draw()}catch(e){console.error(e)}if(PERF.on)perfRec(raw*1000,_t1-_t0,performance.now()-_t1);requestAnimationFrame(loop)}

const BattleArt=(()=>{
 const groups={u23:'breath basalt jet ember eruption14',u45:'back front surf abyss18',u59:'roar18 tide18',u61:'fault rift14',cookie:'wild crumb'};
 const slots=new Map(),used=new Map();let next=0;
 function slot(k){if(!slots.has(k))slots.set(k,new Image());return slots.get(k)}
 function touch(k,now=performance.now()){
  if(!groups[k])return;
  used.set(k,now);
  for(const n of groups[k].split(' ')){const im=slot(n);if(!im.hasAttribute('src'))im.src='motion/'+n+'.webp'}
  if(k==='u61'&&skinOf(k)==='u61s1')touch('cookie',now)
 }
 function tick(){
  const now=performance.now();if(now<next)return;next=now+350;
  if((state==='play'||state==='over')&&G?.cells)for(const c of G.cells)if(c)touch(c.k,now);
  for(const [k,t] of used)if(now-t>4500){for(const n of groups[k].split(' '))slot(n).removeAttribute('src');used.delete(k)}
 }
 return {slot,touch,tick,stats:()=>Array.from(slots,([n,i])=>[n,i.naturalWidth*i.naturalHeight*4]).filter(x=>x[1])}
})();globalThis.BattleArt=BattleArt;
const Ocean18=(()=>{
 const frames={},events=[],poses=new WeakMap(),count={arms:0,waves:0,body:0};
 for(const k of ['abyss','roar','tide']){frames[k]=BattleArt.slot(k+'18')}
 function sprite(g,k,t,x,y,w){let i=frames[k],n=i.naturalWidth/6;if(!n)return;let f=Math.min(23,Math.max(0,Math.round(t*23)));g.drawImage(i,f%6*n,(f/6|0)*n,n,n,x,y,w,w)}
 function add(e){events.push({...e,game:G,start:performance.now()});if(events.length>16)events.shift()}
 return {count,cast(c){if(c?.k==='u59')poses.set(c,performance.now())},
 body(g,c,z){let t=(performance.now()-poses.get(c))/1000;if(!(t>=0&&t<1)||!frames.roar.naturalWidth)return false;count.body++;sprite(g,'roar',t,-z/2,-z,z);return true},
 prepare(pick){pick.forEach((o,k)=>add({o,k}))},
 hit(o,k,x,y){let e=events.find(e=>e.game===G&&e.o===o&&e.k===k&&!e.hit);if(e){e.hit=performance.now();e.x=x;e.y=y;count.arms++}},
 wave(x,y,sx,sy,targets){add({x,y,sx,sy,targets,wave:true});count.waves++},
 draw(g){let now=performance.now();for(let j=events.length-1;j>=0;j--){let e=events[j],age=now-e.start;if(e.game!==G||age>2500){events.splice(j,1);continue}
 if(e.wave){
 const t=(age-255)/1170;if(t<0)continue;if(t>=1){events.splice(j,1);continue}
 const sat=x=>Math.min(1,Math.max(0,x)),p=sat(t/.58),u=p*p*(3-2*p),dx=e.x-e.sx,dy=e.y-e.sy;
 const angle=Math.atan2(dy,dx),side=(Math.cos(angle)*(e.y-211)-Math.sin(angle)*(e.x-200)>0?1:-1);
 const x=e.sx+dx*u,y=e.sy+dy*u,w=(M.lowfx?170:216)*(.34+.66*sat(t/.32));
 g.save();g.translate(...auditFit(x,y,w,angle,1,side,.635,.67));g.rotate(angle);g.scale(1,side);sprite(g,'tide',t,-w*.635,-w*.67,w);g.restore();
 if(t<.32)sprite(g,'tide',.565+t*1.32,e.sx-53,e.sy-56,84);
 for(let k=0;k<e.targets.length;k++){if(M.lowfx&&k%2)continue;let [a,b]=e.targets[k],f=t-.49-k*.021;if(f<0||f>.31)continue;let z=58+12*(k%3);{let [xx,yy]=auditFit(a,b,z,0,1,1,.635,.67);sprite(g,'tide',.565+f*1.39,xx-z*.635,yy-z*.67,z)}}
 continue}
 let [x,y]=e.hit?[e.x,e.y]:ppos(e.o.p),t=e.hit?.5+(now-e.hit)/920:Math.max(0,.5-(e.k*180/Math.max(1,speed)-age)/650);
 if(t>1){events.splice(j,1);continue}if(t<=0)continue;
 let dir=x<200?-1:1,w=M.lowfx?108:145;
 g.save();g.translate(...auditFit(x,y,w,0,dir,y<91?-1:1,.62,.77));g.scale(dir,y<91?-1:1);sprite(g,'abyss',t,-w*.62,-w*.77,w);g.restore()
 }}
 }
})();globalThis.Ocean18=Ocean18;

function auditFit(x,y,w,a=0,sx=1,sy=1,px=.5,py=.5){
 const c=Math.cos(a),s=Math.sin(a),r=w*(Math.abs(c)+Math.abs(s))/2;
 const dx=w*((.5-px)*sx*c-(.5-py)*sy*s),dy=w*((.5-px)*sx*s+(.5-py)*sy*c);
 return [Math.max(2+r,Math.min(W-2-r,x+dx))-dx,Math.max(60+r,Math.min(PT-2-r,y+dy))-dy]
}

'use strict';
// Trial only. Position belongs to this run, never the save or deck.
const pilotRuns=new WeakMap();
function pilotActive(){return !!(G&&state==='play'&&!paused&&globalThis.NyamAdaptiveCombat?.active?.())}
function pilotState(){
 let s=pilotRuns.get(G);
 if(!s){s={manual:false,scan:0,x:30,target:30,id:null,axis:0};pilotRuns.set(G,s)}
 return s;
}
function pilotX(){return G&&globalThis.NyamAdaptiveCombat?.active?.()?pilotState().x:PSX[0]}
function pilotStop(){if(!G)return;const s=pilotState();s.id=null;s.axis=0;s.target=s.x}
function pilotStep(dt){
 if(!pilotActive()){pilotStop();return}
 const s=pilotState(),r=(s.manual?185:105)*dt;
 if(!s.manual){
  s.scan-=dt;
  if(s.scan<=0){
   s.scan=.2;
   let lead=null;
   for(const m of G.mons)if(m.hp>0&&targetable(m)&&(!lead||m.p>lead.p))lead=m;
   if(lead){const x=Math.max(30,Math.min(355,ppos(lead.p)[0]));if(Math.abs(x-s.target)>15)s.target=x}
  }
 }
 s.x=Math.max(30,Math.min(355,s.x+(s.id!==null?s.axis*r:Math.max(-r,Math.min(r,s.target-s.x)))));
 if(s.id!==null)s.target=s.x;
}
function pilotPoint(e){
 const a=NyamAdaptiveCombat.fromWorld(0,0),b=NyamAdaptiveCombat.fromWorld(400,484);
 return a&&b?[(e.clientX-a.x)*400/(b.x-a.x),(e.clientY-a.y)*484/(b.y-a.y)]:[-1,-1];
}
function pilotBar(){
 if(!pilotActive()){pilotStop();return}
 const s=pilotState();if(!s.manual)return;cx.save();
 cx.strokeStyle='#80522088';cx.lineWidth=2;cx.beginPath();cx.moveTo(30,475);cx.lineTo(355,475);cx.stroke();
 cx.fillStyle='#59361e';cx.font='bold 11px sans-serif';cx.textAlign='center';
 if(s.id===null){const side=s.x<200?295:105;cx.save();cx.translate(side,459);const a=NyamAdaptiveCombat.fromWorld(0,0),b=NyamAdaptiveCombat.fromWorld(100,100);cx.scale((b.y-a.y)/(b.x-a.x),1);cx.fillText('탭 이동 · 좌우 드래그',0,0);cx.restore()}
 cx.fillStyle='#ec8723';cx.beginPath();cx.arc(s.target,475,5,0,7);cx.fill();
 if(s.id!==null){cx.strokeStyle='#55361c';cx.beginPath();cx.arc(s.start,458,21,0,7);cx.stroke();cx.beginPath();cx.arc(s.start+18*s.axis,458,10,0,7);cx.fill()}
 cx.restore()
}
cv.addEventListener('pointerdown',e=>{
 if(!pilotActive()||!pilotState().manual||e.button!==0)return;
 const [x,y]=pilotPoint(e);if(y<433||y>484||x<0||x>400)return;
 e.stopImmediatePropagation();e.preventDefault();const s=pilotState();if(s.id!==null)return;
 s.id=e.pointerId;s.start=x;s.axis=0;s.moved=false;s.target=s.x;
 cv.setPointerCapture?.(e.pointerId);
},true);
for(const type of ['pointermove','pointerup','pointercancel','lostpointercapture'])cv.addEventListener(type,e=>{
 if(!G||pilotState().id!==e.pointerId)return;
 e.stopImmediatePropagation();const s=pilotState();
 if(!pilotActive()||type==='pointercancel'||type==='lostpointercapture'){pilotStop();return}
 const [x,y]=pilotPoint(e),dx=x-s.start;
 if(Math.abs(dx)>6)s.moved=true;
 if(type==='pointermove'){s.axis=Math.sign(dx)*Math.min(1,Math.max(0,Math.abs(dx)-5)/30);return}
 s.id=null;s.axis=0;s.target=!s.moved&&y>=433&&y<=484?Math.max(30,Math.min(355,x)):s.x;
},true);
for(const event of ['blur','resize','pagehide'])addEventListener(event,pilotStop);
