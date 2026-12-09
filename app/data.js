// 냠냠 디펜스 데이터: 유닛 50종, 몬스터, 보스, 맵, 시너지, 꾸미기, 퀘스트
const GN=['평범','비범','진귀','영웅','전설','신수','천상','개천','태극'];
const GC=['#8f9cab','#3d9bff','#22b573','#a35cff','#ffb000','#f0386b','#2aa8ff','#ff8a1a','#c8323c'];
const gnH=(g,x)=>`<span class="gnt g${g}"${x||''}>${GN[g]}</span>`;
const LEG=4,HID=8; // 전설 등급 번호, 최고 등급(태초) — 비밀 조합으로 발견
const TAGS={
 fruit:{n:'과일',ic:'ic_tag_fruit',c:'#ff6b8a',th:[2,4,6],d:['공격력 +10%','공격력 +25%','공격력 +45%'],v:[.1,.25,.45]},
 magic:{n:'마법',ic:'ic_tag_magic',c:'#a35cff',th:[2,4,6],d:['스킬 충전 +25%','스킬 충전 +50%','스킬 충전 +100%'],v:[.25,.5,1]},
 mecha:{n:'메카',ic:'ic_tag_mecha',c:'#3d9bff',th:[2,4,6],d:['공격속도 +10%','공격속도 +20%','공격속도 +35%'],v:[.1,.2,.35]},
 wild:{n:'야생',ic:'ic_tag_wild',c:'#f0a000',th:[2,4,6],d:['치명타 확률 +8%','치명타 확률 +15%','치명타 확률 +25%'],v:[.08,.15,.25]},
 sky:{n:'하늘',ic:'ic_tag_sky',c:'#22b8a0',th:[2,3,4],d:['비행 몬스터 피해 +50%','비행 몬스터 피해 +100%','비행 피해 +200%, 모두 비행 감소 무시'],v:[.5,1,2]}
};
// sp: 기본 공격 방식 / pas: 패시브 / sk: 스킬(전설 이상, 마나 100 차면 자동 발동)
const UD=[
 // 일반
 {id:'u01',n:'딸기 펜서',g:0,t:'fruit',dmg:12,rate:1.1,sp:'single',p:'f0',d:'빠른 찌르기'},
 {id:'u02',n:'체리 쌍둥이',g:0,t:'fruit',dmg:6,rate:2.2,sp:'single',p:'fx_heart',d:'쌍권총 연사'},
 {id:'u03',n:'블루베리 궁수',g:0,t:'fruit',dmg:6,rate:1,sp:'multi',n2:3,p:'u_ic2_drop',d:'화살 3발 동시 발사'},
 {id:'u04',n:'완두콩 저격수',g:0,t:'wild',dmg:24,rate:.5,rng:330,sp:'snipe',p:'fx_spark',d:'체력 가장 많은 적 저격'},
 {id:'u05',n:'바나나 부메랑',g:0,t:'fruit',dmg:9,rate:.9,sp:'pierce',p:'fx_spark',d:'부메랑 관통'},
 {id:'u06',n:'물뿌리개 코끼리',g:0,t:'wild',dmg:7,rate:1,sp:'slow',p:'fx_drop',d:'물줄기 · 느리게'},
 {id:'u07',n:'호두까기 수달',g:0,t:'wild',dmg:8,rate:.9,sp:'aoe',r:38,p:'u_jbc0',d:'호두 파편 · 작은 범위'},
 {id:'u08',n:'프로펠러 비둘기',g:0,t:'sky',dmg:9,rate:.8,sp:'aoe',r:40,aa:1,p:'fx_bubble',d:'블루베리 폭탄 · 비행 정상 피해'},
 {id:'u09',n:'냄비뚜껑 병아리',g:0,t:'mecha',dmg:7,rate:1,sp:'stun',ch:.12,p:'fx_star',d:'쨍! 가끔 기절'},
 {id:'u10',n:'우쿨렐레 개구리',g:0,t:'magic',dmg:6,rate:1,sp:'single',pas:'auraSpd',pv:.12,p:'fx_heart',d:'패시브: 붙어 있는 칸 공격속도 +12%'},
 // 희귀
 {id:'u11',n:'고추 닌자',g:1,t:'wild',dmg:18,rate:1.2,sp:'burn',p:'fx_fire',d:'화상 · 3초간 추가 피해'},
 {id:'u12',n:'옥수수 개틀링',g:1,t:'mecha',dmg:9,rate:3.5,sp:'single',p:'u_jbc0',d:'팝콘 초연사'},
 {id:'u13',n:'아보카도 방패곰',g:1,t:'fruit',dmg:30,rate:.8,sp:'push',p:'fx_puff',d:'방패 밀치기 · 뒤로 밀어냄'},
 {id:'u14',n:'민트초코 펭귄',g:1,t:'magic',dmg:20,rate:1,sp:'freeze',ch:.15,p:'u_ic2_drop',d:'얼음 결정 · 가끔 빙결'},
 {id:'u15',n:'수박바 곰돌이',g:1,t:'fruit',dmg:34,rate:.7,sp:'aoe',r:55,p:'f10',d:'내려찍기 · 범위 피해'},
 {id:'u16',n:'꿀단지 날다람쥐',g:1,t:'sky',dmg:16,rate:1,sp:'pool',aa:1,p:'u_st_drop',d:'꿀 웅덩이 · 밟으면 느려짐'},
 {id:'u17',n:'버블티 오리',g:1,t:'mecha',dmg:14,rate:1.8,sp:'pierce',p:'u_jbc0',d:'펄 연사 · 관통'},
 {id:'u18',n:'토스터 강아지',g:1,t:'mecha',dmg:28,rate:.9,sp:'pen',p:'f6',d:'불 식빵 · 방어 무시'},
 {id:'u19',n:'캔디케인 여우',g:1,t:'wild',dmg:16,rate:1.1,sp:'chain',n2:3,p:'fx_spark',d:'튕기는 사탕 · 3마리 연쇄'},
 {id:'u20',n:'클로버 아기양',g:1,t:'magic',dmg:14,rate:1,sp:'single',pas:'coinKill',pv:1,p:'fx_star',d:'패시브: 처치 코인 +1'},
 // 영웅
 {id:'u21',n:'바나나 쌍검 원숭이',g:2,t:'fruit',dmg:60,rate:1.3,sp:'aoe',r:46,p:'fx_spark',d:'초승달 참격 · 범위'},
 {id:'u22',n:'파인애플 록스타',g:2,t:'wild',dmg:55,rate:1,sp:'chain',n2:4,p:'fx_spark',d:'번개 음파 · 4마리 연쇄'},
 {id:'u23',n:'칠리 아기용',g:2,t:'wild',dmg:45,rate:1.2,sp:'burnAoe',r:50,p:'fx_fire',d:'패시브: 용암 모드 — 스킬을 쓰면 8초간 용암 화룡으로 변신 (공격력 ×2 · 공속 +40% · 주변 적 화상) · 불덩이 브레스 · 범위 화상'},
 {id:'u24',n:'사이보그 사마귀',g:2,t:'mecha',dmg:80,rate:.9,sp:'armorBreak',p:'fx_spark',d:'X자 베기 · 방어력 파괴'},
 {id:'u25',n:'선인장 건슬링거',g:2,t:'wild',dmg:30,rate:3,sp:'single',p:'fx_star',d:'가시 총알 난사'},
 {id:'u26',n:'장수풍뎅이 기사',g:2,t:'wild',dmg:110,rate:.7,sp:'pierce',push:30,p:'fx_puff',d:'뿔창 돌진 · 관통+밀치기'},
 {id:'u27',n:'도넛 바퀴 고릴라',g:2,t:'mecha',dmg:22,rate:4,sp:'multi',n2:2,p:'fx_star',d:'스프링클 난사'},
 {id:'u28',n:'연금술사 까마귀',g:2,t:'magic',dmg:50,rate:.9,sp:'poison',p:'fx_bubble',d:'독구름 · 지속 피해, 회복 막음'},
 {id:'u29',n:'드릴 두더지',g:2,t:'mecha',dmg:85,rate:.8,sp:'under',p:'fx_puff',d:'땅속 공격 · 숨은 적도 때림'},
 {id:'u30',n:'종이비행기 생쥐',g:2,t:'sky',dmg:60,rate:1.1,sp:'multi',n2:2,aa:1,air:1,p:'fx_fire',d:'크레용 미사일 · 비행 피해 2배'},
 // 전설 (스킬)
 {id:'u31',n:'장미 백조 검객',g:3,t:'magic',dmg:190,rate:1,sp:'aoe',r:50,sk:'storm',sm:6,p:'fx_heart',d:'스킬: 장미 꽃잎 폭풍 (넓은 범위 큰 피해)'},
 {id:'u32',n:'달빛 여우 무녀',g:3,t:'magic',dmg:230,rate:.9,sp:'single',pas:'gCrit',pv:0.04,sk:'beam',sm:15,p:'fx_star',d:'패시브: 모든 유닛 치명타 +4% · 스킬: 달빛 광선 (가장 강한 적에게 초강력)'},
 {id:'u33',n:'단풍 쿵푸 판다',g:3,t:'wild',dmg:170,rate:1.1,sp:'pierce',sk:'wave',sm:5,p:'fx_fire',d:'스킬: 단풍 파도 (한 줄 전체 피해+밀어냄)'},
 {id:'u34',n:'번개구름 천사',g:3,t:'sky',dmg:150,rate:1.1,sp:'chain',n2:3,aa:1,sk:'thunder',sm:5,p:'fx_spark',d:'스킬: 낙뢰 10줄기'},
 {id:'u35',n:'인형뽑기 골렘',g:3,t:'mecha',dmg:160,rate:.9,sp:'single',sk:'claw',sm:4,p:'fx_star',d:'스킬: 선두 적 3마리를 집어 출발점으로'},
 {id:'u36',n:'오르골 토끼',g:3,t:'magic',dmg:120,rate:1,sp:'single',pas:'auraDmg',pv:.25,sk:'dome',sm:2,p:'fx_heart',d:'패시브: 붙은 칸 공격력 +25% · 스킬: 모든 적 2초 정지'},
 {id:'u37',n:'믹서기 탱크',g:3,t:'mecha',dmg:200,rate:.8,sp:'aoe',r:60,sk:'vortex',sm:4,p:'f8',d:'스킬: 과즙 소용돌이 (적을 한곳에 모아 갈아버림)'},
 {id:'u38',n:'오로라 북극여우',g:3,t:'magic',dmg:140,rate:1,sp:'aoe',r:45,pas:'reveal',sk:'aurora',sm:3,p:'fx_star',d:'패시브: 숨은 적 노출 · 스킬: 오로라 (전체 피해+느리게)'},
 {id:'u39',n:'모래시계 부엉이',g:3,t:'magic',dmg:150,rate:1,sp:'single',pas:'gSlow',pv:.08,sk:'stop',sm:3,p:'fx_star',d:'패시브: 모든 적 8% 느리게 · 스킬: 시간 정지 3초'},
 {id:'u51',n:'수정 꼬리여우',g:3,t:'magic',dmg:170,rate:1,sp:'aoe',r:45,pas:'bossDmg',pv:0.15,sk:'crystal',sm:5,p:'fx_star',d:'패시브: 보스 피해 +15% · 스킬: 수정 회오리 (넓은 범위 피해+느리게)'},
 {id:'u54',n:'딸기 아기주작',g:5,t:'sky',dmg:900,rate:1.3,sp:'burn',r:45,pas:'auraDmg',pv:0.2,sk:'berry',sm:4,p:'fx_fire',d:'패시브: 붙은 칸 공격력 +20% · 스킬: 딸기 불꽃 (가장 강한 적 셋에게 불꽃 딸기 + 화상)'},
 {id:'u55',n:'말차떡 현무',g:6,t:'magic',dmg:1500,rate:.8,sp:'aoe',r:50,pas:'gSlow',pv:.08,sk:'matcha',sm:3,p:'fx_splash',d:'패시브: 모든 적 8% 느리게 · 스킬: 말차 방벽 (모든 적 3초 멈춤 + 피해)'},
 {id:'u56',n:'아이스크림 천익사자',g:7,t:'sky',dmg:2400,rate:1,sp:'aoe',r:50,pas:'gDmg',pv:.06,sk:'icewing',sm:5,p:'fx_star',d:'패시브: 모든 유닛 공격력 +6% · 스킬: 천익 아이스 혜성 (적이 몰린 곳에 혜성 + 꽁꽁)'},
 {id:'u57',n:'포도젤리 궁기',g:6,t:'sky',dmg:1700,rate:1.2,sp:'single',r:45,pas:'bossDmg',pv:.2,sk:'qiongqi',sm:9,p:'fx_star',d:'패시브: 보스 피해 +20% · 스킬: 젤리 급습 (체력이 가장 많은 적에게 하늘에서 내리꽂기)'},
 {id:'u58',n:'오색양갱 기린',g:6,t:'magic',dmg:1400,rate:1,sp:'aoe',r:50,pas:'gSpd',pv:.06,sk:'kirin',sm:4,p:'fx_star',d:'패시브: 모든 유닛 공격 속도 +6% · 스킬: 오색 서광 (범위 안 모든 적에게 무지빛 피해 + 느리게)'},
 {id:'u59',n:'소다 청룡',g:7,t:'sky',dmg:2600,rate:1.1,sp:'aoe',r:55,pas:'auraSpd',pv:.1,sk:'soda',sm:5,p:'fx_star',d:'패시브: 주변 유닛 공격 속도 +10% · 스킬: 탄산 해일 (앞쪽 적 8마리에 탄산 폭발 + 밀쳐내기)'},
 {id:'u60',n:'약과 도철',g:7,t:'wild',dmg:2500,rate:.9,sp:'single',r:45,pas:'coinKill',pv:3,sk:'taotie',sm:6,p:'fx_fire',d:'패시브: 처치 코인 +3 · 스킬: 대식 (약한 적 3마리를 통째로 삼키고 코인 획득, 보스엔 큰 피해)'},
 {id:'u61',n:'먹빛 도올',g:7,t:'wild',dmg:2700,rate:.85,sp:'single',r:45,pas:'bossDmg',pv:.25,sk:'charge',sm:6,p:'fx_puff',d:'패시브: 보스 피해 +25% · 스킬: 막무가내 돌진 (앞의 적들을 들이받아 큰 피해 + 밀치기 + 기절)'},
 {id:'u62',n:'꿀비 응룡',g:7,t:'sky',dmg:2300,rate:1,sp:'aoe',r:55,pas:'gSlow',pv:.1,sk:'honeyrain',sm:5,p:'fx_star',d:'패시브: 모든 적 이동 속도 -10% · 스킬: 꿀비 폭풍 (모든 적에게 꿀비 피해 + 4초 끈적 느려짐)'},
 {id:'u63',n:'오색경단 황룡',g:8,t:'magic',dmg:4200,rate:.9,sp:'aoe',r:55,pas:'gDmg',pv:.1,sk:'dragonking',sm:5,p:'fx_star',d:'패시브: 모든 유닛 공격력 +10% · 스킬: 천제의 잔치 (언월도 일섬으로 모든 적에게 큰 피해 + 모든 친구 스킬 게이지 충전)'},
 {id:'u64',n:'은하솜사탕 혼돈',g:8,t:'magic',dmg:3800,rate:1,sp:'aoe',r:55,pas:'gCrit',pv:.08,sk:'chaos',sm:5,p:'fx_star',d:'패시브: 모든 유닛 치명타 +8% · 스킬: 태초의 혼돈 (거대한 암흑 소용돌이로 모든 적을 뒤로 끌어당기고 큰 피해)'},
 {id:'u65',n:'꿀태양 삼족오',g:8,t:'sky',dmg:4000,rate:1,sp:'aoe',r:55,pas:'bossDmg',pv:.35,sk:'sunfall',sm:5,p:'fx_fire',d:'패시브: 보스 피해 +35% · 스킬: 태양 강림 (거대한 꿀태양을 떨어뜨려 모든 적에게 큰 피해 + 화상)'},
 {id:'u53',n:'슈거스노우 백호',g:6,t:'wild',dmg:1700,rate:1.1,sp:'single',pas:'gCrit',pv:.05,r:45,sk:'sugar',sm:4,p:'fx_star',d:'패시브: 모든 유닛 치명타 +5% · 스킬: 설탕 섬광 (순간이동하며 강한 적 5마리 연속 베기)'},
 {id:'u52',n:'망고 앵무새',g:3,t:'sky',dmg:150,rate:1.2,sp:'single',aa:1,sk:'mango',sm:4,p:'f4',d:'스킬: 망고 소나기 12발 · 비행 정상 피해'},
 // 신화
 {id:'u40',n:'성기사 라이온',g:4,t:'fruit',dmg:600,rate:1,sp:'aoe',r:55,pas:'gDmg',pv:.1,sk:'cross',sm:8,p:'fx_star',d:'패시브: 모든 유닛 공격력 +10% · 스킬: 황금 십자 (전체 큰 피해)'},
 {id:'u41',n:'벚꽃 구미호',g:4,t:'magic',dmg:450,rate:1.2,sp:'single',pas:'gSpd',pv:0.05,sk:'orbs',sm:5,p:'fx_heart',d:'패시브: 모든 유닛 공격 속도 +5% · 스킬: 영혼 구슬 9발 유도 발사'},
 {id:'u42',n:'번개 해태',g:4,t:'wild',dmg:520,rate:1,sp:'chain',n2:4,pas:'bossDmg',pv:.3,sk:'heavenbolt',sm:4,p:'fx_spark',d:'패시브: 보스 피해 +30% · 스킬: 천벌 낙뢰 (하늘에서 낙뢰 8줄기가 차례로 내리꽂혀 큰 피해 + 기절)'},
 {id:'u43',n:'흑요석 아기용',g:4,t:'magic',dmg:700,rate:.8,sp:'pierce',pas:'gem',sk:'breath',sm:14,p:'fx_star',d:'패시브: 보스 처치 시 보석 +1 · 스킬: 수정 브레스 (한 줄 초강력)'},
 {id:'u44',n:'불사조 아기새',g:4,t:'sky',dmg:480,rate:1.1,sp:'burnAoe',r:55,aa:1,pas:'gDmg',pv:0.05,sk:'tornado',sm:6,p:'fx_fire',d:'패시브: 모든 유닛 공격력 +5% · 스킬: 불꽃 회오리 (넓은 범위+화상)'},
 {id:'u45',n:'해적 크라켄',g:4,t:'wild',dmg:550,rate:1,sp:'aoe',r:65,pas:'gSlow',pv:0.06,sk:'tentacle',sm:8,p:'fx_bubble',d:'패시브: 모든 적 이동 속도 -6% · 스킬: 촉수 4연타 (적이 많은 곳 강타)'},
 // 초월
 {id:'u46',n:'은하수 고래 샤먼',g:5,t:'sky',dmg:1500,rate:1,sp:'aoe',r:70,aa:1,pas:'mergeMana',sk:'meteor',sm:6,p:'fx_star',d:'패시브: 간식 합칠 때 모든 스킬 충전 · 스킬: 유성우 20발'},
 {id:'u47',n:'과수원 거신',g:5,t:'wild',dmg:2200,rate:.7,sp:'aoe',r:80,pas:'bossStun',sk:'quake',sm:10,p:'fx_puff',d:'패시브: 보스 등장 시 3초 기절 · 스킬: 대지진 (전체 피해+기절)'},
 {id:'u48',n:'찻주전자 지니',g:5,t:'magic',dmg:1300,rate:1,sp:'single',pas:'discount',pv:.25,sk:'wish',sm:8,p:'fx_heart',d:'패시브: 소환 비용 -25% · 스킬: 소원 (코인·전체 피해·빙결 중 랜덤)'},
 // 히든
 {id:'u49',n:'디스코 오렌지',g:6,t:'magic',dmg:1200,rate:1.5,sp:'chain',n2:5,pas:'gSpd',pv:.15,sk:'disco',sm:5,p:'f3',d:'패시브: 모든 유닛 공격속도 +15% · 스킬: 디스코 타임 (적이 거꾸로 걸음)'},
 {id:'u50',n:'티백 잠수부',g:6,t:'fruit',dmg:1400,rate:1,sp:'aoe',r:70,pas:'coinKill',pv:3,sk:'flood',sm:7,p:'u_st_drop',d:'패시브: 처치 코인 +3 · 스킬: 홍차 해일 (전체 피해+느리게)'}
];

// 기존 등급 번호 이동(유니크 추가): 영웅 이상 +1
UD.forEach(u=>{if(u.g>=2)u.g++});
['u16','u17','u18','u19','u20'].forEach(id=>{const u=UD.find(x=>x.id===id);u.g=2;u.dmg=Math.round(u.dmg*1.7)});
// 2026-12 생김새 기준 등급 다시 매김 (일반 → 태초). 공격력은 등급 평균에 맞춰 비례 조정
{const REG={u07:0,u09:0,u15:0,u08:0,u02:0,u06:0,u20:0,u10:0,u01:1,u03:1,u04:1,u05:1,u12:1,u14:1,u13:1,u16:1,u18:2,u19:2,u21:2,u30:2,u22:2,u25:2,u27:2,
 u11:3,u24:3,u26:3,u28:3,u29:3,u33:3,u35:4,u37:4,u39:4,u52:4,u49:4,u50:4,u48:4,u23:5,u32:5,u40:5,u47:5,u46:5,u41:6,u45:6,u51:6,u53:6,u54:5,u55:6,u56:7,u57:6,u58:6,u59:7,u60:7,u61:7,u62:7,u63:8,u64:8,u65:8,u43:7,u44:7,u42:8};
 const OLD={},cnt={};UD.forEach(u=>{OLD[u.g]=(OLD[u.g]||0)+u.dmg*u.rate;cnt[u.g]=(cnt[u.g]||0)+1});for(const g in OLD)OLD[g]/=cnt[g];
 const MEAN=[10.3,28,42,88.9,213.8,608.7,1677.7,2400,3400];
 UD.forEach(u=>{const ng=REG[u.id];if(ng==null)return;const f=MEAN[ng]/(OLD[u.g]||MEAN[u.g]);u.dmg=Math.round(u.dmg*f*10)/10;if(u.dmg>=10)u.dmg=Math.round(u.dmg);u.g=ng})
 const RN={u23:'칠리 화룡',u43:'흑요석 흑룡',u44:'신수 주작',u42:'천둥 해태 신수',u45:'심해 크라켄',u41:'벚꽃 구미호'};UD.forEach(u=>{if(RN[u.id])u.n=RN[u.id]})}
// ── 새 유닛 98종 (A01~A70 일반~영웅, L01~L28 전설~히든) ──
const REMAKE=[]; // 그림 다시 받을 유닛(지금은 게임에서 뺌)
const NEWU=[
 ['A01','사과 다람쥐',0],['A02','포도알 새총 생쥐',0],['A03','귤 원반 거북',0],['A04','레몬 물총 오리',0],['A05','키위 볼링 고슴도치',0],
 ['A06','땅콩 대포 햄스터',0],['A07','솔방울 부엉이',0],['A08','밤송이 두더지',0],['A09','블루베리 청개구리',0],['A10','수박씨 펭귄',0],
 ['A11','바나나 망치 다람쥐',0],['A12','당근 창 토끼',0],['A13','감자 너구리',0],['A14','옥수수 피리 병아리',0],['A15','체리 폭탄 다람쥐',0],
 ['A16','딸기우유 송아지',0],['A17','콩깍지총 도마뱀',0],['A18','호박씨 수리검 너구리',0],['A19','꿀 대롱 꿀벌',0],['A20','반짝 포자 버섯',0],
 ['A21','파인애플 가시 펭귄',1],['A22','자두 요요 펭귄',1],['A23','무화과 부메랑 앵무새',1],['A24','레몬 번개 아기새',1],['A25','망고 박격포 너구리',1],
 ['A26','블루베리 화살 여우',1],['A27','코코넛 볼링 너구리',1],['A28','귤껍질 부메랑 비버',1],['A29','체리 쌍절곤 병아리',1],['A30','사탕수수 창 다람쥐',1],
 ['A31','석류 수류탄 너구리',1],['A32','라임 서리 판다',1],['A33','복숭아 솜사탕 양',1],['A34','솜사탕 구름 양',1],['A35','대추 연발총 다람쥐',1],
 ['A36','블랙베리 독침 고슴도치',1],['A37','바나나 부채 원숭이',1],['A38','포도 거품 해달',1],
 ['A39','은빛 갑옷 고양이 기사',2],['A40','시계태엽 생쥐 기계공',2],['A41','별사탕 마법사 곰',2],['A42','수정 활 토끼',2],['A43','레몬 전격 여우',2],
 ['A44','딸기잼 연금술사 비버',2],['A45','구름 우산 오리',2],['A46','무지개 붓 너구리',2],['A47','코코아 대포 곰',2],['A48','쿠키 방패 생쥐',2],
 ['A49','젤리 새총 개구리',2],['A50','마카롱 폭탄 앵무새',2],['A51','거품 기관총 수달',2],['A52','포도 덩굴 카멜레온',2],['A53','아이스크림 창 펭귄',2],
 ['A54','사과 망치 대장장이',2],['A55','꿀단지 골렘 곰',2],['A56','별 망원경 미어캣',2],['A57','수박 드럼 원숭이',2],['A58','민트 회오리 거북',2],
 ['A59','체리 쌍권총 카우보이',2],['A60','단풍 부채 무희',2],
 ['A61','황금 사과 성기사 곰',3],['A62','은하 망토 마법사 고양이',3],['A63','번개 창 기사 사슴',3],['A64','얼음 왕관 펭귄 공주',3],['A65','바람 검사 앵무새',3],
 ['A66','해적 선장 앵무새',3],['A67','정령 궁수 여우',3],['A68','꽃잎 무사 고양이',3],['A69','강철 드릴 전차 두더지',3],['A70','강철 대포 두더지 대장',3],
 ['L01','삼미호 무희',4],['L02','갓파 물의 검객',4],['L03','아기 텐구',4],['L04','금두꺼비 상인',4],['L05','설녀 토끼',4],['L06','도깨비불 정령',4],
 ['L07','재주 너구리',4],['L08','해마 수호기사',4],['L09','월랑',4],
 ['L10','이무기',5],['L11','삼족오',5],['L12','봉황',5],['L13','천마',5],['L14','그리핀',5],['L15','펜리르',5],['L16','도깨비 대장',5],['L17','불가사리',5],
 ['L18','아기 키메라',5],['L19','백택',5],
 ['L20','청룡',6],['L21','백호',6],['L22','주작',6],['L23','현무',6],['L24','황룡',6],['L25','기린',6],
 ['L26','고무오리 대장',7],['L27','냥수부',7],['L28','붕어빵 물고기',7]];
// 역할: boss 보스 잘 잡음 / mob 몹 쓸기 / ctrl 묶기 / sup 지원
const ROLE_N={boss:'보스 킬러',mob:'광역 청소',ctrl:'제어',sup:'지원'};
const ROLE_FIX={L20:'boss',L21:'boss',L22:'mob',L23:'ctrl',L24:'boss',L25:'sup',L26:'mob',L27:'mob',L28:'mob',L04:'sup',L05:'ctrl',L15:'ctrl',L19:'sup',L09:'boss',L13:'boss',L11:'boss',L12:'mob',L10:'mob',L16:'mob',L17:'boss',L14:'boss',L18:'mob',L01:'mob',L02:'boss',L03:'mob',L06:'mob',L07:'sup',L08:'ctrl'};
function roleGuess(n,i){if(/저격|망원경|창|검|활|화살|기사|성기사|레이피어|쌍권총/.test(n))return'boss';if(/폭탄|박격포|대포|수류탄|드럼|연발|기관총|볼링|망치|부채|덩굴/.test(n))return'mob';
 if(/얼음|서리|꿀|우유|거품|솜사탕|독침|포자|구름|민트/.test(n))return'ctrl';if(/피리|화가|붓|연금|우산|방패|마법|상인|정령/.test(n))return'sup';return['boss','mob','ctrl','mob'][i%4]}
function tagGuess(n){if(/새|앵무|부엉|오리|메추|병아리|학|매|펭귄|꿀벌|텐구|삼족오|봉황|주작|그리핀|천마|구름/.test(n))return'sky';if(/로봇|기계|태엽|드릴|대포|전차|전격|기관총/.test(n))return'mecha';
 if(/마법|요정|별|수정|정령|무녀|여우불|도깨비|월랑|백택|기린|청룡|황룡|이무기|삼미호|설녀|무희/.test(n))return'magic';if(/사과|포도|귤|레몬|키위|땅콩|블루|수박|바나나|당근|감자|옥수수|체리|딸기|콩|호박|파인애플|자두|무화과|망고|코코넛|석류|라임|복숭아|대추|블랙베리|쿠키|마카롱|젤리|아이스크림|코코아|붕어빵/.test(n))return'fruit';return'wild'}
const DPS=[10,20,40,80,180,600,1500,1600],RRNG=[175,185,195,210,235,255,270,270];
const SP_BY={boss:['single','pen','snipe'],mob:['aoe','chain','pierce','multi'],ctrl:['slow','freeze','stun'],sup:['single']};
NEWU.forEach(([id,n,g],i)=>{const role=ROLE_FIX[id]||roleGuess(n,i),rate={boss:.62,mob:.9,ctrl:1.05,sup:.85}[role]*(.9+((i*37)%21)/100),
 mul={boss:1.2,mob:.85,ctrl:.7,sup:.6}[role],sp=SP_BY[role][(i*7)%SP_BY[role].length],t=tagGuess(n);
 const u={id,n,g,t,role,dmg:Math.round(DPS[g]*mul/rate),rate:Math.round(rate*100)/100,sp,rng:RRNG[g]+(role==='boss'?40:role==='sup'?-15:0),p:'fx_star',d:''};
 if(sp==='aoe')u.r=40+g*4;if(sp==='chain')u.n2=3+(g>>1);if(sp==='multi')u.n2=3;if(sp==='freeze'||sp==='stun')u.ch=.2+g*.02;if(t==='sky')u.aa=1;if(g>=LEG)u.sm=1;
 REMAKE.push(u)});
// 기존 유닛 역할
UD.forEach(u=>{if(u.role)return;u.role=['snipe','pen','single'].includes(u.sp)&&!u.pas?'boss':['aoe','chain','pierce','multi','burnAoe','poison','burn'].includes(u.sp)?'mob':['slow','freeze','stun','push','pool','under'].includes(u.sp)?'ctrl':u.pas?'sup':'boss';
 if(['bossDmg','bossStun','gem'].includes(u.pas))u.role='boss';if(['gDmg','gSpd','discount','coinKill','mergeMana','reveal'].includes(u.pas))u.role='sup'});
// 흰 얼굴이 지워져 다시 받을 유닛: 지금은 뺌
const BROKEN=['u17','u31','u34','u36','u38'];for(let i=UD.length-1;i>=0;i--)if(BROKEN.includes(UD[i].id))REMAKE.push(...UD.splice(i,1));
const U={};UD.forEach(u=>{u.rng=u.rng||RRNG[u.g];U[u.id]=u});
// 근거리·중거리·원거리 (생김새·무기로 판단): 가까울수록 공격력 높고 사거리 짧음
const RC_N={melee:'근거리',mid:'중거리',ranged:'원거리'};
function rangeOf(u){const n=u.n;if(u.sp==='snipe'||/궁수|저격|활|개틀링|건슬링거|부메랑|새총|종이비행기|비둘기|앵무새|천사|고래|부엉이|무녀|샤먼|지니|구미호|해태|크라켄|불사조/.test(n))return'ranged';
 if(/검|펜서|닌자|방패|기사|망치|드릴|사마귀|고릴라|판다|쿵푸|골렘|탱크|라이온|호두|냄비|수박바|두더지|원숭이|곰돌이|거신|여우$/.test(n))return'melee';return'mid'}
UD.forEach(u=>{u.rc=rangeOf(u);if(u.rc==='melee'){u.dmg=Math.round(u.dmg*1.45);u.rng=Math.min(u.rng,140)}else if(u.rc==='mid'){u.dmg=Math.round(u.dmg*1.15);u.rng=Math.max(170,Math.min(u.rng,215))}else{u.rng=Math.max(u.rng,250)}});
// 유닛 조합표: 판 위에 모두 있으면 시너지 버프
const COMBOS=[
 {id:'c1',n:'과일 삼총사',need:['u01','u02','u03'],d:'모든 유닛 공격력 +10%',b:{gd:.1}},
 {id:'c2',n:'바나나 형제',need:['u05','u21'],d:'모든 유닛 공격속도 +8%',b:{gs:.08}},
 {id:'c3',n:'밴드 결성',need:['u10','u22'],d:'스킬 게이지 +15%',b:{mana:.15}},
 {id:'c4',n:'여우 자매',need:['u19','u32','u41','u51'],min:2,d:'치명타 확률 +8% (넷 중 둘)',b:{crit:.08}},
 {id:'c5',n:'용의 피',need:['u23','u43'],d:'보스 피해 +20%',b:{boss:.2}},
 {id:'c6',n:'주방 콤비',need:['u09','u18','u27'],min:2,d:'처치 코인 +1 (셋 중 둘)',b:{coin:1}},
 {id:'c7',n:'곤충 기사단',need:['u24','u26'],d:'모든 유닛 공격력 +12%',b:{gd:.12}},
 {id:'c8',n:'하늘 순찰대',need:['u08','u30','u52'],min:2,d:'비행 몹 피해 +30% (셋 중 둘)',b:{air:.3}},
 {id:'c9',n:'메카 공장',need:['u29','u35','u37'],min:2,d:'모든 유닛 공격속도 +10% (셋 중 둘)',b:{gs:.1}},
 {id:'c10',n:'티타임',need:['u48','u50'],d:'모든 적 10% 느리게',b:{slow:.1}},
 {id:'c11',n:'곰돌이 친구들',need:['u13','u15'],d:'모든 유닛 공격력 +8%',b:{gd:.08}},
 {id:'c12',n:'달빛 수호자',need:['u32','u39'],d:'스킬 게이지 +20%',b:{mana:.2}},
 {id:'c13',n:'하늘의 새들',need:['u08','u09','u52','u28','u39','u44'],min:3,d:'공격속도 +10% (여섯 중 셋)',b:{gs:.1}},
 {id:'c14',n:'멍멍 여우단',need:['u18','u19','u32','u41','u51'],min:3,d:'공격력 +10% (다섯 중 셋)',b:{gd:.1}},
 {id:'c15',n:'바다 탐험대',need:['u07','u14','u45','u46','u50'],min:3,d:'보스 피해 +15% (다섯 중 셋)',b:{boss:.15}},
 {id:'c16',n:'정글 형제',need:['u21','u27','u10','u24'],min:3,d:'공격속도 +10% (넷 중 셋)',b:{gs:.1}},
 {id:'c17',n:'신수 강림',need:['u42','u43','u44','u41','u53','u55','u56','u57','u58','u59','u60','u61','u62','u63','u64','u65'],min:3,d:'공격력 +20% (열여섯 중 셋)',b:{gd:.2}},
 {id:'c18',n:'곰 가족',need:['u13','u15','u33'],d:'치명타 +8%',b:{crit:.08}}].map(c=>({...c,need:c.need.filter(k=>U[k])})).filter(c=>c.need.length>=2);

// ── 스킬: 등급별 개수 (일반1 희귀2 유니크3 영웅4 전설5 신화5+광역1 초월5+초월기2 히든 광역3+필살1) ──
// k: proc(맞힐 때 확률) / aura(늘 켜짐) / act(게이지 차면 발동) / ult(3번째 발동마다 큰 기술)
const PROC={boss:['bossx','exec','crit','armor'],mob:['splash','chain','burn','multi'],ctrl:['frost','stun','slow','poison'],sup:['coin','crit','mana','splash']};
const ACT={boss:['beam','line'],mob:['nova','rain'],ctrl:['freeze','pull','stunAll'],sup:['buff','rain']};
const ULT={boss:'judg',mob:'meteor',ctrl:'glacier',sup:'bless'};
const AURA={boss:'boss',mob:'atk',ctrl:'slow',sup:'spd'};
const SKN={bossx:'보스 사냥꾼',exec:'처형',crit:'급소 찌르기',armor:'갑옷 깨기',splash:'튀김 피해',chain:'연쇄 공격',burn:'불붙이기',multi:'추가 발사',frost:'얼려 버리기',stun:'쿵 기절',slow:'끈적끈적',poison:'중독',coin:'코인 줍기',mana:'빠른 충전',
 beam:'일격 광선',line:'관통 돌진',nova:'대폭발',rain:'소나기',freeze:'꼼짝 마 일격',pull:'소용돌이',stunAll:'충격파',buff:'응원가',judg:'심판의 일격',meteor:'유성 낙하',glacier:'빙하기',bless:'축복의 빛',
 aboss:'보스 약점 표시',aatk:'공격 오라',aslow:'끈적 장판',aspd:'신나는 박자'};
const SKT={proc:'공격 시',aura:'패시브',act:'스킬',ult:'광역기'};
const SKD={bossx:p=>`보스에게 피해 +${Math.round(p*100)}%`,exec:p=>`${Math.round(p*100)}% 확률로 체력 15% 이하 일반몹 즉시 처치`,crit:p=>`치명타 확률 +${Math.round(p*100)}%`,armor:p=>`${Math.round(p*100)}% 확률로 4초간 받는 피해 +25%`,
 splash:p=>`${Math.round(p*100)}% 확률로 주변에 절반 피해`,chain:p=>`${Math.round(p*100)}% 확률로 옆 적 2마리에 튕김`,burn:p=>`${Math.round(p*100)}% 확률로 3초 화상`,multi:p=>`${Math.round(p*100)}% 확률로 한 발 더`,
 frost:p=>`${Math.round(p*100)}% 확률로 0.8초 빙결`,stun:p=>`${Math.round(p*100)}% 확률로 0.5초 기절`,slow:p=>`맞으면 1.5초 느려짐`,poison:p=>`${Math.round(p*100)}% 확률로 4초 중독`,coin:p=>`${Math.round(p*100)}% 확률로 코인 +1`,mana:p=>`공격마다 게이지 +${Math.round(p*100)}%`,
 beam:p=>`가장 튼튼한 적에게 ${p}배 피해(보스 2배)`,line:p=>`같은 줄 모든 적에게 ${p}배 피해`,nova:p=>`몰린 곳에 ${p}배 범위 폭발`,rain:p=>`무작위 ${Math.round(p*3)}발 소나기`,freeze:p=>`범위 적 1.5초 얼리고 ${p}배 피해`,pull:p=>`적을 한곳에 모으고 ${p}배 피해`,
 stunAll:p=>`모든 적 0.8초 기절, ${p}배 피해`,buff:p=>`5초간 모든 유닛 공격력·공속 +${Math.round(p*10)}%`,judg:p=>`가장 강한 적 셋에게 ${p}배(보스 2.5배)`,meteor:p=>`유성 20발, 각 ${p}배`,glacier:p=>`모든 적 2초 정지, ${p}배 피해`,bless:p=>`8초간 공격력·공속 +${Math.round(p*8)}%와 폭발`,
 aboss:p=>`모든 유닛 보스 피해 +${Math.round(p*100)}%`,aatk:p=>`모든 유닛 공격력 +${Math.round(p*100)}%`,aslow:p=>`모든 적 ${Math.round(p*100)}% 느리게`,aspd:p=>`모든 유닛 공격속도 +${Math.round(p*100)}%`};
const SIGN={heavenbolt:'천벌 낙뢰',sunfall:'태양 강림',chaos:'태초의 혼돈',dragonking:'천제의 잔치',honeyrain:'꿀비 폭풍',charge:'막무가내 돌진',taotie:'대식',soda:'탄산 해일',kirin:'오색 서광',qiongqi:'젤리 급습',icewing:'천익 아이스 혜성',berry:'딸기 불꽃',matcha:'말차 방벽',sugar:'설탕 섬광',storm:'장미 폭풍',beam:'달빛 광선',wave:'단풍 파도',thunder:'낙뢰',claw:'왕집게',dome:'오르골 돔',vortex:'과즙 소용돌이',aurora:'오로라',stop:'시간 정지',cross:'황금 십자',orbs:'영혼 구슬',roar:'천둥 포효',breath:'흑염 브레스',tornado:'불꽃 회오리',tentacle:'촉수 강타',meteor:'유성우',quake:'대지진',wish:'소원',disco:'디스코 타임',flood:'홍차 해일',crystal:'수정 회오리',mango:'망고 소나기'};
// 사신수·초월 이름 있는 기술
const UNAME={u42:['낙뢰 소환','전격 구체','뇌운 장막','천벌 낙뢰'],u63:['언월도 일섬','오색 경단탄','황룡 진격','천제의 잔치'],u64:['중력 압축','소형 블랙홀','차원 균열','태초의 혼돈'],u65:['태양 압축탄','열폭발','불꽃 깃털비','태양 강림'],L20:['청룡 승천','뇌운 강림'],L21:['백호 섬광참','금강 포효'],L22:['불사의 날개','염화 강림'],L23:['현무 결계','북해 해일'],L24:['황룡 광휘','중앙의 심판'],L25:['상서로운 빛','무지개 강림'],
 u46:['은하 유성우','고래의 노래'],u47:['거신의 주먹','과수원 대지진'],u48:['세 가지 소원','램프의 폭발'],
 L26:['꽥 충격파','오리 행진','고무 폭탄','대장 꽥!!!'],L27:['거품 폭탄','작살 난사','심해 소용돌이','냥 해일'],L28:['팥 폭탄','붕어 떼','김 모락모락','황금 붕어빵'],u49:['미러볼 광선','디스코 웨이브','거꾸로 스텝','피버 타임'],u50:['홍차 소나기','티백 폭탄','우유 거품','홍차 해일']};
const UFX0={L20:'sfx_20',L21:'sfx_17',L22:'sfx_09',L23:'sfx_08',L24:'sfx_15',L25:'sfx_11',u44:'sfx_10',L12:'sfx_10',L11:'sfx_05',L15:'sfx_01',L05:'sfx_01',L06:'sfx_03'};
function seedR(id){let h=0;for(const ch of id)h=(h*31+ch.charCodeAt(0))>>>0;return()=>{h=(h*1103515245+12345)>>>0;return(h>>>8)/16777216}}
function mk(k,e,p,n){return{k,e,p,n:n||SKN[e]}}
function genSkills(u){const r=seedR(u.id),R=u.role,g=u.g,pre=u.n.split(' ')[0];
 const procs=PROC[R].slice().sort(()=>r()-.5),acts=ACT[R].slice(),other=Object.keys(ACT).filter(x=>x!==R);
 const pc=e=>mk('proc',e,{bossx:.3+g*.06,exec:.06+g*.01,crit:.06+g*.015,armor:.15+g*.02,splash:.25+g*.03,chain:.2+g*.03,burn:.25+g*.03,multi:.18+g*.03,frost:.1+g*.015,stun:.08+g*.012,slow:1,poison:.25+g*.03,coin:.08+g*.01,mana:.04+g*.01}[e]);
 const ac=(e,i)=>mk('act',e,e==='buff'?3+g:Math.round((2.5+g*.6)*10)/10,pre+' '+SKN[e]);
 const L=[];
 if(g===HID){const nm=UNAME[u.id]||[];const a=[...ACT.mob,...ACT.ctrl];for(let i=0;i<3;i++)L.push(mk('act',a[(i*2+Math.floor(r()*3))%a.length],Math.round((5+g*.6)*10)/10,nm[i]||pre+' 광역 '+(i+1)));L.push(mk('ult',ULT.boss,18,nm[3]||pre+' 필살'));L[3].t='필살기';L.forEach((s,i)=>{if(i<3)s.t='광역기'});return L}
 L.push(pc(procs[0]));if(g>=1)L.push(pc(procs[1]));
 if(g>=2)L.push(u.sk?mk('act','sig',0,SIGN[u.sk]):ac(acts[0]));
 if(g>=3)L.push(ac(g>=4&&acts[1]?acts[1]:ACT[other[Math.floor(r()*3)]][0]));
 if(g>=4){L.push(mk('aura','a'+AURA[R],{boss:.08,atk:.05,slow:.05,spd:.05}[AURA[R]]+(g-4)*.03));}
 if(g>=5){const nm=UNAME[u.id]||[];L.push(mk('ult',ULT[R],8+(g-5)*4,nm[0]||pre+' '+SKN[ULT[R]]));L[L.length-1].t=g===5?'광역기':'천상기'}
 if(g>=6&&g!==HID){const nm=UNAME[u.id]||[];const o=ULT[other[Math.floor(r()*3)]];L.push(mk('ult',o,12,nm[1]||pre+' '+SKN[o]));L[L.length-1].t='천상기'}
 return L}
UD.forEach(u=>{u.sks=genSkills(u);u.ufx=null;u.hasMana=u.sks.some(s=>s.k==='act'||s.k==='ult');
 u.bossB=0;u.critB=0;u.sks.forEach(s=>{if(s.e==='bossx')u.bossB+=s.p;if(s.e==='crit')u.critB+=s.p});
 if(!u.d)u.d=ROLE_N[u.role]+' · '+u.sks.map(s=>s.n).join(', ')});

// 조합: 신화는 전설2+영웅/희귀, 초월은 신화2+전설, 히든은 도감에 ??? (재료만 모이면 발견)
const RECIPES=[
 {k:'u40',need:['u31','u33','u26'],c:300},{k:'u41',need:['u32','u38','u19'],c:300},{k:'u42',need:['u34','u22','u36'],c:300},
 {k:'u43',need:['u35','u39','u23'],c:300},{k:'u44',need:['u31','u23','u11'],c:300},{k:'u45',need:['u37','u29','u30'],c:300},
 {k:'u46',need:['u42','u45','u38'],c:1200},{k:'u47',need:['u40','u43','u13'],c:1200},{k:'u48',need:['u41','u44','u39'],c:1200},
 {k:'u49',need:['u02','u09','u10','u22'],c:500,hid:1},{k:'u50',need:['u06','u18','u17'],c:500,hid:1},
 {k:'L10',need:['L02','L08','A63'],c:300},{k:'L11',need:['L03','u34','A65'],c:300},{k:'L12',need:['u31','L06','A66'],c:300},{k:'L13',need:['u36','L05','A62'],c:300},
 {k:'L14',need:['L03','u38','A61'],c:300},{k:'L15',need:['L09','u38','A64'],c:300},{k:'L16',need:['L06','L07','A69'],c:300},{k:'L17',need:['u35','u37','A70'],c:300},
 {k:'L18',need:['L01','u33','A67'],c:300},{k:'L19',need:['u39','L04','A68'],c:300},
 {k:'L20',need:['L10','u42','L02'],c:1200},{k:'L21',need:['L15','u40','L09'],c:1200},{k:'L22',need:['L12','u44','L06'],c:1200},{k:'L23',need:['L17','u45','L08'],c:1200},
 {k:'L24',need:['L11','u43','L04'],c:1200},{k:'L25',need:['L13','L19','L05'],c:1200},
 {k:'L26',need:['A04','A45','u17'],c:500,hid:1},{k:'L27',need:['A39','A68','A62'],c:500,hid:1},{k:'L28',need:['A13','A47','A48'],c:500,hid:1}
];
RECIPES.splice(0,RECIPES.length);
{const byG=g=>UD.filter(u=>u.g===g);const C=[0,0,0,0,0,300,600,1200,2400];const used={};
 UD.filter(u=>u.g>=5).sort((a,b)=>a.g-b.g).forEach(u=>{const pick=(g,n,skip)=>{const L=byG(g).filter(x=>!skip.includes(x.id)).sort((a,b)=>((a.t===u.t?0:1)-(b.t===u.t?0:1))||((used[a.id]||0)-(used[b.id]||0))||(a.id<b.id?-1:1));return L.slice(0,n).map(x=>{used[x.id]=(used[x.id]||0)+1;return x.id})};
  const a=pick(u.g-1,2,[u.id]),b=pick(u.g-2,1,a);RECIPES.push({k:u.id,need:[...a,...b],c:C[u.g],hid:u.g===HID?1:0})})}
for(let i=RECIPES.length-1;i>=0;i--)if(RECIPES[i].k==='u65')RECIPES.splice(i,1);
const MERGE_OK=[1,1,1,1,0,0,0,0,0]; // 등급별 합성 성공률 (영웅★2 + 아무 영웅★2 → 전설 확정)
const SUMMON_P=[70,22,5.6,2,.35,.05]; // 일반/희귀/유니크/영웅/전설/신화(%)
const DECK_SLOTS=[3,3,2,2,2]; // 덱: 일반3 희귀3 유니크2 영웅2 전설2
const START_UNLOCK=['u07','u09','u15','u08','u02','u06','u20','u10','u01','u03','u04','u05','u12','u14','u13','u16','u18','u19'];


// 몬스터 특성: fly 비행(비행 유닛 아니면 60% 피해) dig 땅속(주기적 무적) regen 회복 armor 방어 split 분열 rage 분노 hop 점프 fog 주변 보호
const MT={
 cat:{n:'꼬물이',hp:1,spd:40,sz:38,u:1,d:'평범한 애벌레'},
 bean:{n:'콩알이',hp:.4,spd:50,sz:28,cnt:3,u:3,d:'셋이 떼로 몰려옴'},
 ant:{n:'달콤개미',hp:.55,spd:56,sz:30,cnt:2,u:5,d:'둘씩 짝지어 옴'},
 mouse:{n:'찍찍이',hp:.7,spd:74,sz:36,u:7,d:'아주 빠름'},
 hop:{n:'폴짝이',hp:.9,spd:36,sz:38,hop:1,u:9,d:'가끔 크게 점프'},
 beetle:{n:'데굴풍뎅이',hp:1.5,spd:34,sz:40,armor:.2,u:11,d:'단단한 등껍질 · 방어 20%'},
 crow:{n:'파랑새',hp:.9,spd:62,sz:38,fly:1,u:13,d:'비행 · 하늘 유닛에 약함'},
 snake:{n:'용수철뱀',hp:1,spd:44,sz:38,hop:1,u:15,d:'통통 튀며 점프'},
 mole:{n:'땅땅이',hp:1.2,spd:40,sz:38,dig:1,u:18,d:'땅속에 숨으면 무적 · 드릴·오로라에 약함'},
 mosq:{n:'주스모기',hp:.6,spd:70,sz:34,fly:1,u:20,d:'빠른 비행'},
 snail:{n:'달님달팽이',hp:1.6,spd:26,sz:40,regen:1,u:22,d:'체력 회복 · 독에 약함'},
 hedge:{n:'뾰족고슴',hp:1.3,spd:42,sz:38,armor:.3,u:25,d:'방어 30% · 방어 파괴에 약함'},
 earwig:{n:'빨래집게벌레',hp:1.3,spd:50,sz:38,armor:.15,u:28,d:'빠르고 단단함'},
 bee:{n:'꿀봉이',hp:1,spd:58,sz:36,fly:1,u:30,d:'비행'},
 cham:{n:'레몬카멜레온',hp:1.2,spd:44,sz:38,stealth:1,u:33,d:'가끔 투명해짐 · 오로라에 약함'},
 imp:{n:'파배비',hp:1.5,spd:44,sz:38,rage:1,u:36,d:'체력 반 이하면 빨라짐'},
 raccoon:{n:'나뭇잎라쿤',hp:1.2,spd:66,sz:40,thief:1,u:40,d:'빠름 · 잡으면 코인 5배'},
 stink:{n:'뿡뿡노린재',hp:1.4,spd:40,sz:38,fog:1,u:43,d:'방귀 구름 · 주변 몬스터 피해 30% 감소'},
 spider:{n:'통통거미',hp:1.2,spd:46,sz:38,split:1,u:46,d:'쓰러지면 둘로 갈라짐'},
 turtle:{n:'멜론거북',hp:2.2,spd:28,sz:42,armor:.25,shell:1,u:50,d:'가끔 껍질 속에 숨어 무적'},
 rabbit:{n:'심술산토끼',hp:1.1,spd:72,sz:38,hop:1,u:55,d:'빠르게 깡충'},
 bat:{n:'박쥐돌이',hp:1,spd:70,sz:38,fly:1,u:60,d:'빠른 비행'},
 moth:{n:'솜사탕나방',hp:1.3,spd:48,sz:40,fly:1,regen:1,u:65,d:'비행 · 체력 회복'},
 goat:{n:'우적염소',hp:2.4,spd:36,sz:42,armor:.2,u:70,d:'튼튼함'},
 sheep:{n:'핑키양',hp:1.8,spd:38,sz:42,healer:1,u:75,d:'주변 몬스터 회복'},
 toucan:{n:'큰부리새',hp:2,spd:50,sz:42,fly:1,u:80,d:'튼튼한 비행'},
 monkey:{n:'망고원숭이',hp:1.4,spd:64,sz:40,dodge:.2,u:90,d:'공격 20% 회피'},
 boar:{n:'꿀꿀이',hp:2.8,spd:32,sz:44,armor:.3,u:100,d:'아주 튼튼함'},
 cupcake:{n:'컵케이크몬',hp:1.6,spd:42,sz:42,armor:.15,regen:1,u:85,d:'크림 방패 · 방어+회복'},
 sdragon:{n:'딸기 아기용',hp:2.2,spd:54,sz:44,fly:1,rage:1,u:120,d:'비행 · 화나면 빨라짐'},
 cloud:{n:'뭉게구름',hp:2,spd:38,sz:46,fly:1,fog:1,u:110,d:'비행 · 주변 몬스터 피해 감소'},
 wmole:{n:'수박두더지',hp:1.5,spd:42,sz:40,dig:1,u:125,d:'땅속 무적 · 드릴·오로라에 약함'},
 jelly:{n:'물방울해파리',hp:1.1,spd:46,sz:40,fly:1,u:130,d:'둥둥 비행'},
 cheese:{n:'치즈쥐',hp:.8,spd:82,sz:38,u:135,d:'엄청 빠름'},
 rbfly:{n:'리본나비',hp:1,spd:60,sz:40,fly:1,u:140,d:'비행'},
 choco:{n:'초코고슴도치',hp:1.7,spd:40,sz:40,armor:.35,u:150,d:'방어 35%'},
 icecream:{n:'아이스크림슬라임',hp:1.4,spd:40,sz:40,split:1,regen:1,u:160,d:'회복 · 쓰러지면 갈라짐'},
 chest:{n:'밤토끼',hp:1,spd:76,sz:40,hop:1,u:170,d:'빠르게 깡충'},
 kowl:{n:'키위부엉이',hp:1.3,spd:52,sz:40,fly:1,u:180,d:'비행'},
 ccrab:{n:'코코넛게',hp:2.2,spd:34,sz:42,armor:.35,u:190,d:'단단한 껍질'},
 lduck:{n:'레몬오리',hp:1,spd:70,sz:38,u:200,d:'빠름'},
 hbear:{n:'꿀단지곰',hp:2,spd:44,sz:42,thief:1,u:210,d:'잡으면 코인 5배'},
 corn:{n:'옥수수메뚜기',hp:1.2,spd:44,sz:40,hop:1,u:220,d:'점프'},
 tmush:{n:'토마토버섯',hp:1.6,spd:38,sz:40,fog:1,u:230,d:'포자 구름 · 주변 피해 감소'},
 mbee:{n:'민트벌',hp:1.1,spd:64,sz:38,fly:1,u:240,d:'빠른 비행'},
 pboar:{n:'감자멧돼지',hp:2.6,spd:34,sz:44,armor:.3,u:250,d:'튼튼함'},
 rsnail:{n:'레인보우달팽이',hp:2,spd:28,sz:42,regen:1,u:260,d:'빠른 회복 · 독에 약함'},
 pfox:{n:'복숭아여우',hp:1.2,spd:62,sz:40,stealth:1,u:270,d:'투명해짐'},
 bfairy:{n:'블루베리요정',hp:1.2,spd:56,sz:38,fly:1,healer:1,u:280,d:'비행 · 주변 회복'},
 cpanda:{n:'체리판다',hp:2,spd:42,sz:42,rage:1,u:290,d:'화나면 빨라짐'},
 broc:{n:'브로콜리피그',hp:2.2,spd:36,sz:42,healer:1,u:300,d:'주변 회복'},
 moct:{n:'쫀득문어',hp:1.6,spd:42,sz:40,split:1,u:315,d:'쓰러지면 갈라짐'},
 mlizard:{n:'망고도마뱀',hp:1.4,spd:58,sz:40,stealth:1,u:330,d:'투명해짐'},
 llama:{n:'카라멜라마',hp:2,spd:48,sz:42,hop:1,u:345,d:'점프'},
 csheep:{n:'구름양',hp:2.2,spd:38,sz:42,healer:1,fog:1,u:360,d:'회복 · 보호 구름'},
 grape:{n:'포도유령',hp:1.5,spd:50,sz:40,fly:1,stealth:1,u:375,d:'비행 · 투명'},
 fturtle:{n:'꽃거북',hp:2.8,spd:28,sz:44,armor:.3,shell:1,u:390,d:'껍질 무적 · 방어'},
 cat2:{n:'솜뭉치고양이',hp:1.4,spd:66,sz:40,dodge:.2,u:405,d:'20% 회피'},
 meloct:{n:'메론문어',hp:2,spd:40,sz:42,split:1,regen:1,u:420,d:'회복 · 갈라짐'},
 aworm:{n:'사과벌레',hp:1.6,spd:46,sz:40,dig:1,u:435,d:'사과 속에 숨음'},
 hpony:{n:'하트망아지',hp:1.5,spd:74,sz:42,u:450,d:'아주 빠름'},
 swhale:{n:'별고래',hp:2.4,spd:40,sz:46,fly:1,u:465,d:'튼튼한 비행'},
 ipeng:{n:'얼음펭귄',hp:2,spd:46,sz:42,armor:.25,u:480,d:'얼음 갑옷'},
 tmonkey:{n:'감귤몽키',hp:1.6,spd:64,sz:42,dodge:.25,u:495,d:'25% 회피'},
 unicorn:{n:'솜사탕유니콘',hp:2,spd:62,sz:44,hop:1,u:510,d:'점프'},
 cbeaver:{n:'초코비버',hp:2.4,spd:40,sz:42,armor:.25,thief:1,u:525,d:'단단함 · 코인 5배'},
 kiwibird:{n:'키위키리',hp:1.6,spd:58,sz:40,fly:1,u:540,d:'비행'},
 pcat:{n:'호박고양이',hp:2.2,spd:48,sz:42,rage:1,u:555,d:'화나면 빨라짐'},
 ladybug:{n:'무당벌레',hp:2.4,spd:44,sz:42,armor:.3,fly:1,u:570,d:'단단한 비행'},
 mbear:{n:'마시멜로곰',hp:3,spd:34,sz:46,regen:1,u:585,d:'아주 튼튼 · 회복'},
 axolotl:{n:'분홍아홀로틀',hp:2,spd:46,sz:42,regen:1,split:1,u:600,d:'회복 · 갈라짐'},
 sdrg2:{n:'딸기드래곤',hp:2.6,spd:50,sz:46,fly:1,rage:1,u:620,d:'비행 · 분노'},
 ginkgo:{n:'은행나무요정',hp:1.8,spd:56,sz:40,fly:1,healer:1,u:640,d:'비행 · 회복'},
 pbear:{n:'북극곰',hp:3.4,spd:34,sz:48,armor:.35,u:660,d:'아주 단단함'},
 cryhedge:{n:'수정고슴도치',hp:2.6,spd:40,sz:42,armor:.45,u:680,d:'방어 45%'},
 mfox:{n:'단풍여우',hp:1.8,spd:70,sz:42,stealth:1,u:700,d:'빠름 · 투명'},
 wshark:{n:'수박상어',hp:3,spd:50,sz:46,rage:1,u:720,d:'화나면 빨라짐'},
 cfairy:{n:'밤요정',hp:2,spd:58,sz:40,fly:1,fog:1,u:745,d:'비행 · 보호'},
 mossbot:{n:'이끼로봇거북',hp:4,spd:28,sz:48,armor:.4,shell:1,u:770,d:'껍질 무적 · 방어 40%'},
 flame:{n:'불꽃정령',hp:2.6,spd:56,sz:44,rage:1,regen:1,u:800,d:'분노 · 회복'},
 bdrag:{n:'블루드래곤',hp:3.2,spd:52,sz:48,fly:1,armor:.2,u:840,d:'단단한 비행'},
 rbird:{n:'무지개새',hp:2.4,spd:68,sz:42,fly:1,dodge:.2,u:880,d:'빠른 비행 · 회피'},
 moon:{n:'달빛정령',hp:3,spd:50,sz:44,fly:1,stealth:1,healer:1,u:930,d:'비행 · 투명 · 회복'},
};
// 그림이 깨진 몬스터는 새 그림이 올 때까지 출현에서 뺌 (도감·펫 그림은 유지)
const MBROKEN=['goat','chest','cpanda','unicorn','cloud'];MBROKEN.forEach(k=>delete MT[k]);
const MAPS=[
 {n:'딸기 언덕',bg:['#d6f0c8','#7cc46a'],road:'#ffe2b8',in:'#fbfff4',boss:{n:'딸기 아기용 대왕',img:'sdragon',sk:'dash'}},
 {n:'사과 과수원',bg:['#d8f5c8','#8fd68a'],road:'#f3dcae',in:'#f4fff0',boss:{n:'꿀꿀이 장군',img:'boar',sk:'dash'}},
 {n:'포도 덩굴길',bg:['#e6d8ff','#b49cf0'],road:'#f0dcc0',in:'#faf6ff',boss:{n:'포도유령 여왕',img:'grape',sk:'web'}},
 {n:'바나나 정글',bg:['#fff1b8','#c9e27a'],road:'#e9d39a',in:'#fffbe8',boss:{n:'감귤몽키 두목',img:'tmonkey',sk:'stun'}},
 {n:'수박 해변',bg:['#bdf0ff','#5cc4ec'],road:'#f7e2ae',in:'#e9fbff',boss:{n:'수박상어 장군',img:'wshark',sk:'dash'}},
 {n:'파인애플 화산섬',bg:['#ffe0c2','#ff9f6b'],road:'#e8c39a',in:'#fff6ee',boss:{n:'불꽃정령 대마왕',img:'flame',sk:'stun'}},
 {n:'블루베리 늪',bg:['#cfe0ff','#7f9ce8'],road:'#d8c8a8',in:'#f2f6ff',boss:{n:'블루베리요정 여왕',img:'bfairy',sk:'web'}},
 {n:'레몬 사막',bg:['#fff5c2','#ffd75e'],road:'#f0d090',in:'#fffdf0',boss:{n:'레몬오리 선장',img:'lduck',sk:'dash'}},
 {n:'눈꽃 체리 설산',bg:['#eaf6ff','#b8dcf5'],road:'#e8eef5',in:'#ffffff',boss:{n:'북극곰 대장',img:'pbear',sk:'shell'}},
 {n:'별빛 과일 궁전',bg:['#e2d4ff','#8a78d8'],road:'#f3e2b5',in:'#f8f4ff',boss:{n:'달빛정령 황제',img:'moon',sk:'stun'}}
];
// 조개 통합(v105e): merge=true면 조개 대신 진주, rate=조개 1개당 진주(꾸미기 가격·퀘스트·미니게임 보상 모두 같은 비율). 기존 조개 보유량도 이 비율로 한 번 전환
const SHELL_CFG={merge:true,rate:5};
const DECO=[
 {id:'d1',n:'산호',img:'d_sd_coral1',c:40,b:'coin',v:.03,d:'처치 코인 +3%'},
 {id:'d2',n:'해초',img:'d_sd_kelp',c:40,b:'fruit',v:.05,d:'간식 코인 +5%'},
 {id:'d3',n:'불가사리',img:'d_sea_starfish',c:60,b:'crit',v:.02,d:'치명타 확률 +2%'},
 {id:'d4',n:'조개',img:'d_sd_shell',c:60,b:'pearl',v:.05,d:'진주 보상 +5%'},
 {id:'d5',n:'암초',img:'d_sd_reef',c:90,b:'dmg',v:.03,d:'모든 공격력 +3%'},
 {id:'d6',n:'조약돌',img:'d_sd_rock2',c:90,b:'start',v:30,d:'시작 코인 +30'},
 {id:'d7',n:'바다풀밭',img:'d_sd_grass',c:120,b:'spd',v:.03,d:'공격속도 +3%'},
 {id:'d8',n:'햇님',img:'u_ws3',c:200,b:'mana',v:.1,d:'스킬 충전 +10%'},
 {id:'d9',n:'선물상자',img:'u_rw_gift',c:250,b:'discount',v:.05,d:'소환 비용 -5%'},
 {id:'d10',n:'트로피',img:'u_utrophy',c:400,b:'boss',v:.1,d:'보스 피해 +10%'}
];
const QUESTS=[
 {id:'q1',n:'한 판 하기',k:'runs',goal:1,r:{pearl:60}},
 {id:'q2',n:'라운드 20 도달',k:'round',goal:20,r:{pearl:100}},
 {id:'q3',n:'간식 50번 합치기',k:'merges',goal:50,r:{shell:30}},
 {id:'q4',n:'유닛 30번 소환',k:'summons',goal:30,r:{pearl:80}},
 {id:'q5',n:'보스 2마리 처치',k:'bosses',goal:2,r:{gem:3}},
 {id:'q6',n:'미니게임 1번',k:'minis',goal:1,r:{shell:20}}
];
const ACH=[{r:30,gem:5},{r:50,gem:10},{r:100,gem:20},{r:200,gem:30},{r:300,gem:40},{r:500,gem:60},{r:700,gem:80},{r:1000,gem:200}];
const FD=[{n:'블루베리',r:12},{n:'딸기',r:15},{n:'체리',r:19},{n:'키위',r:23},{n:'레몬',r:27},{n:'귤',r:32},{n:'사과',r:37},{n:'복숭아',r:43},{n:'멜론',r:49},{n:'수박',r:55},{n:'과일 바구니',r:62}];
const FCOIN=[0,1,2,3,5,7,10,14,20,28,40];
const BOSSHIT=[0,.006,.009,.013,.018,.025,.034,.046,.062,.082,.11];

/* 보스: 몬스터 대장들 (맵마다 3종 돌아가며 + 100라운드째 맵 대왕) — 픽셀 보스 38종은 다시 그려 받을 때까지 뺌 */
const BOSS={};const BOSS_MAP=[];
const LORDS=[['sdragon','딸기 아기용 대왕','dash'],['boar','꿀꿀이 장군','dash'],['grape','포도유령 여왕','web'],['tmonkey','감귤몽키 두목','stun'],['wshark','수박상어 장군','dash'],['flame','불꽃정령 대마왕','stun'],['bfairy','블루베리요정 여왕','shell'],['lduck','레몬오리 선장','dive'],['pbear','북극곰 대장','shell'],['moon','달빛정령 황제','stun']];
const SKS=['dash','stun','web','shell','dive'];const USEDB=new Set();
LORDS.forEach(([k,n,sk],mi)=>{const lo=mi*100-60,hi=mi*100+100;const lordKeys=LORDS.map(x=>x[0]);
 const cand=Object.keys(MT).filter(x=>!lordKeys.includes(x)&&!USEDB.has(x)&&x!=='cat'&&MT[x].u>=lo&&MT[x].u<=hi).sort((p,q)=>MT[q].sz-MT[p].sz).slice(0,3);cand.forEach(x=>USEDB.add(x));
 const pool=cand.map((x,i)=>{BOSS['b_'+x]={n:MT[x].n+' 대장',sk:SKS[(mi+i)%5],img:x};return 'b_'+x});BOSS['L_'+k]={n,sk,img:k};BOSS_MAP.push([...pool,'L_'+k])});

MAPS.forEach((m,i)=>{const p=BOSS_MAP[i];m.boss=BOSS[p[p.length-1]];m.pool=p.slice(0,-1).map(k=>BOSS[k])});
// 탄 그림이 없는 유닛(공용 탄 사용)
const NOPROJ_IDS=["A02", "A03", "A04", "A05", "A06", "A08", "A10", "A12", "A14", "A18", "A20", "A21", "A22", "A23", "A24", "A25", "A26", "A27", "A28", "A29", "A30", "A31", "A32", "A33", "A34", "A35", "A36", "A37", "A38", "A39", "A40", "A41", "A42", "A43", "A44", "A45", "A46", "A47", "A48", "A49", "A50", "A51", "A52", "A53", "A54", "A55", "A56", "A57", "A58", "A59", "A60", "A61", "A62", "A63", "A64", "A65", "A66", "A67", "A68", "A69", "L01", "L02", "L03", "L04", "L05", "L06", "L07", "L08", "L09", "L10", "L11", "L22", "L13", "L21", "L14", "L25", "L17", "L20", "L19", "L24", "L23", "L15", "L26", "L27", "L28"];

// 간식 성장 보상: 피자(8)·케이크(9)·생일케이크(10). 어려울수록 크게. 뽑기권은 판마다 처음 만들 때만
const FRUIT_RW={8:{coin:40,unit:0,mana:20,tk:1},9:{coin:100,unit:1,mana:40,tk:2},10:{coin:250,unit:2,mana:100,tk:3,gtk:1}};
// 히든 미션: 판 위 유닛 조합으로 달성(판마다 한 번). 보상은 적당히
const cnt=(ids,f)=>new Set(ids.filter(f)).size;
const MISSIONS=[
 {id:'m_sky',n:'하늘 친구들',h:'하늘 계열이 많이 모이면…',ok:ids=>cnt(ids,k=>U[k].t==='sky')>=4,rw:{coin:120,unit:1}},
 {id:'m_fruit',n:'과일 바구니',h:'과일 계열이 많이 모이면…',ok:ids=>cnt(ids,k=>U[k].t==='fruit')>=6,rw:{coin:150,unit:2}},
 {id:'m_mecha',n:'메카 공장',h:'기계 친구들이 모이면…',ok:ids=>cnt(ids,k=>U[k].t==='mecha')>=4,rw:{spd:.05}},
 {id:'m_magic',n:'마법 학교',h:'마법 계열이 많이 모이면…',ok:ids=>cnt(ids,k=>U[k].t==='magic')>=5,rw:{mana:1,coin:100}},
 {id:'m_duck',n:'오리 연합',h:'꽥꽥…',ok:ids=>cnt(ids,k=>/오리/.test(U[k].n))>=3,rw:{tk:3}},
 {id:'m_cat',n:'고양이 집회',h:'야옹…',ok:ids=>cnt(ids,k=>/고양이/.test(U[k].n))>=3,rw:{tk:3,coin:100}},
 {id:'m_peng',n:'펭귄 행진',h:'뒤뚱뒤뚱…',ok:ids=>cnt(ids,k=>/펭귄/.test(U[k].n))>=3,rw:{coin:200}},
 {id:'m_rac',n:'너구리 마을',h:'너굴너굴…',ok:ids=>cnt(ids,k=>/너구리/.test(U[k].n))>=3,rw:{unit:2}},
 {id:'m_twin',n:'세쌍둥이',h:'똑같은 친구 셋',ok:ids=>Object.values(ids.reduce((a,k)=>(a[k]=(a[k]||0)+1,a),{})).some(n=>n>=3),rw:{coin:80,unit:1}},
 {id:'m_full',n:'꽉 찬 농장',h:'빈칸 없이!',ok:ids=>ids.length>=20,rw:{coin:150}},
 {id:'m_roles',n:'완벽한 파티',h:'역할 넷을 고루',ok:ids=>new Set(ids.map(k=>U[k].role)).size>=4&&ids.some(k=>U[k].g>=3),rw:{unit:2}},
 {id:'m_leg3',n:'전설의 집결',h:'전설이 셋이나!',ok:ids=>ids.filter(k=>U[k].g>=LEG).length>=3,rw:{tk:5,unit:3}},
 {id:'m_rainbow',n:'무지개 농장',h:'등급을 고루 다',ok:ids=>[0,1,2,3,4].every(g=>ids.some(k=>U[k].g===g)),rw:{gtk:1}},
 {id:'m_four',n:'사신수 강림',h:'동서남북의 수호신',ok:(ids,s)=>['L20','L21','L22','L23'].every(k=>s.has(k)),rw:{gem:15,gtk:2}},
 {id:'m_hidden',n:'비밀 친구',h:'태극 친구를 불러내면',ok:ids=>ids.some(k=>U[k].g===HID),rw:{gem:5,tk:5}}
];
// 뽑기
const GACHA={n:{name:'뽑기권',p:[40,28,16,10,6],ic:'pd_04'},g:{name:'고급 뽑기권',p:[0,14,28,32,20,5,1],ic:'pd_05'}};
const SHARD_DUP=[5,6,8,10,15,20,25,30,40];

// 간식 테마: 기본 과일, 진주로 개방, 개방한 테마마다 늘 켜지는 보너스(사용 중이 아니어도 개방만 하면 적용)
const THEMES={
 fruit:{n:'과일',cost:0,names:['블루베리','딸기','체리','키위','레몬','귤','사과','복숭아','멜론','수박','과일 바구니'],buff:'기본 테마',bv:{},fx:{land:{shape:'leaf',col:['#7cc95a','#a8de6b','#ffcf5a'],n:7,sp:110,d:.5,s:5,snd:['fruit_throw',.18,1.25]},merge:{shape:'seed',col:['#ffd23f','#ff8a5a','#ff5d8f'],n:10,sp:160,d:.45,s:5,up:40,snd:['honey_pop',.22,1.1]}}},
 sea:{n:'바다 해산물',cost:1200,names:['플랑크톤','새우','흰동가리','노랑둥이','블루탱','무지개 물고기','복어','문어','돌고래','상어','대왕 고래'],buff:'모든 유닛 공격속도 +6% · 스킬 게이지 +10%',bv:{spd:.06,mana:.1},fx:{land:{shape:'bubble',col:['#bff4ff','#79eaff','#ffffff'],n:7,sp:70,d:.7,s:4,up:30,snd:['poison_bubble',.14,1.5]},merge:{shape:'bubble',col:['#79eaff','#628aff','#e8fbff'],n:10,sp:120,d:.7,s:5,up:60,snd:['water_splash',.18,1.3]}}},
 cook:{n:'오늘의 요리',cost:2500,names:['마카롱','모닝빵','주먹밥','달걀프라이','치즈 토스트','김밥','수제 버거','볶음밥','피자 조각','오므라이스','생일 케이크'],buff:'모든 유닛 공격력 +8% · 간식 코인 +20%',bv:{dmg:.08,fruit:.2},fx:{land:{shape:'sugar',col:['#ffffff','#ffd6e5','#fff1c4'],n:7,sp:100,d:.5,s:3.5,snd:['honey_pop',.16,1.35]},merge:{shape:'sugar',col:['#ff9b71','#ffd6e5','#fff3c4','#ffffff'],n:12,sp:150,d:.55,s:4,up:50,snd:['heal',.16,1.4]}}}};
// 테마 그림 교체: THEMES.fruit.art=['a/새파일_0.webp',...11개] 처럼 넣으면 코드 수정 없이 바뀜(충돌 반경은 FD 그대로). 이름은 names, 효과는 fx

// ── 스킨: 고등급 유닛 겉모습 교체 (보석으로 구매) · 가진 스킨마다 친구 공격력 +1%
const SKINS=[
 {id:'u45s1',k:'u45',n:'해왕 크라켄',p:240,deco:['#2fe0d0','pearl'],d:'황금 삼지창을 든 심해의 왕'},
 {id:'u42s1',k:'u42',n:'백운 해태',p:240,deco:['#8fd4ff','bolt'],d:'흰 구름 털과 남보라 갈기'},
 {id:'u61s1',k:'u61',n:'백옥 도올',p:180,deco:['#ffffff','snow'],d:'흰 몸 + 먹빛 갈기'},
 {id:'u59s1',k:'u59',n:'체리콕 청룡',p:180,deco:['#ff4f6a','bubble'],d:'체리 콜라처럼 붉게 터지는 탄산'},
 {id:'u60s1',k:'u60',n:'흑임자 도철',p:180,deco:['#5a5048','yakgwa'],d:'고소한 흑임자 약과'},
 {id:'u57s1',k:'u57',n:'청포도 궁기',p:120,deco:['#8fe04a','grape'],d:'상큼한 청포도 젤리'}];
const SKIN_B=.01;

// ── 고등급 고유 패시브 (유닛마다 개성) — 설명 덮어쓰기
const PASX={
 u23:['용암 모드','궁극기 때 용암 화룡으로 8초 변신 · 마그마 대폭발 + 공격력 ×2 · 주변 적 화상'],
 u32:['월광 표식','4번째 공격마다 표식 · 표식 적은 모든 피해 +30% (3초)'],
 u40:['수호의 맹세',null],u46:['별의 노래','15초마다 모든 친구 스킬 게이지 +15%'],
 u47:['대지 진동','6초마다 주변 적 모두 기절 0.8초'],
 u54:['딸기 불씨','공격마다 적에게 화상'],
 u41:['여우 홀림','공격 시 12% 확률로 적을 뒤로 끌어당김'],
 u45:['심해 압력','주변 적 이동 속도 -25%'],
 u51:['수정화','5번째 공격마다 적을 수정으로 굳힘 (1초 기절 · 받는 피해 +50%)'],
 u53:['백호의 발톱','치명타 확률 +15% · 치명타 피해 ×3.2 · 모든 유닛 치명타 +5%'],
 u55:['등딱지 방벽','12초마다 가장 앞의 적을 크게 밀어냄 · 모든 적 이동 속도 -8%'],
 u57:['흉수 포식','처치할 때마다 공격력 +2% (최대 +30%) · 보스 피해 +20%'],
 u58:['오색 서광','모든 유닛 공격 속도 +6%'],
 u43:['흑요석 관통','공격이 뒤의 적 2마리까지 관통 · 보스 처치 시 보석 +1'],
 u44:['불꽃 날개','공격이 주변 2마리에게 번지며 화상'],
 u56:['혹한의 갈기','공격마다 적 느려짐 · 모든 유닛 공격력 +6%'],
 u59:['탄산 연쇄','공격이 가까운 적 2마리에게 튀어 50% 피해 · 주변 공속 +10%'],
 u60:['대식가','처치 코인 +3'],
 u61:['막무가내','적이 몰릴수록 피해 증가 (최대 +50%) · 보스 피해 +25%'],
 u62:['꿀비','모든 적 이동 속도 -10%'],
 u42:['천벌','7번째 공격마다 하늘에서 낙뢰 (3배 피해) · 보스 피해 +30%'],
 u63:['천제의 위엄','모든 유닛 공격력 +10%'],
 u64:['혼돈의 균열','모든 유닛 치명타 +8% · 치명타 시 적을 뒤로 끌어당김'],
 u65:['태양 흑점','10초마다 가장 강한 적에게 태양 낙하 (2배) · 보스 피해 +35%']};
const PASDROP=['u32','u41','u44','u45','u51','u54'];
UD.forEach(u=>{const p=PASX[u.id];if(!p)return;if(u.id==='u23'){u.d='패시브 「용암 모드」: '+p[1]+' · 공속 +40%';return}if(PASDROP.includes(u.id)){delete u.pas;delete u.pv}
 if(p[1]){const rest=(u.d||'').replace(/^패시브:[^·]*(·[^·]*?\))?\s*·\s*/,'').replace(/^패시브:[^·]*·\s*/,'');u.d='패시브 「'+p[0]+'」: '+p[1]+' · '+rest}else u.d=u.d.replace(/^패시브:/,'패시브 「'+p[0]+'」:')});

// ── 배속·상품 설정 (v105, 결제 연동 없음 · 값은 확정 전 임시) ──
// x2: 해금 조건(최고 라운드 기준). x3: 상품으로 영구 해금 예정. enforce=false 로 두면 예전처럼 모두 자유
const // W-02 빌드 구분: 'family'(현재 배포, 주형·다영 전체 해금 그대로) / 'commercial'(가족 마스터 권한 꺼짐, 구매 기록 M.ent만 인정 — 서버 검증 붙기 전까지 출시 금지). 무료 기능 목록은 바꾸지 않음
BUILD_CFG={kind:'family'}, // 'test'(비공개 테스트: 가족 권한·가족 이름 프로필 없음, 무료 기능 그대로) 추가
SPEED_CFG={def:1,x2:{type:'best',v:10,label:'첫 보스(10라운드) 처치'} /* W-06 후보: 무료 2배속을 첫 보스 뒤로(경제 보정 1.95는 W-01 측정값 유지, 3배속 조건 그대로) */,x3:{product:'x3',label:'상점 상품으로 열릴 예정'},enforce:true,masterAll:true,
 fruitComp:{1:1,2:1.95,3:3.2}}; // 배속별 간식 보정: 1차(1.85·2.5) 측정 후 라운드당 간식 코인이 1배속의 82~94%·84~87%라 올려 맞춤
// 상품 목록: grants = 받는 권한. 가격은 확정 전이라 null (화면에 팔지 않음)
const PRODUCTS=[{id:'auto_pack',n:'자동화 팩',grants:['autoCraftAuto','autoUltAll','autoArrange'],price:null},{id:'x3',n:'3배속 영구 해금',grants:['x3'],price:null},{id:'noads',n:'광고 제거',grants:['noads'],price:null},{id:'x3_noads',n:'3배속 + 광고 제거',grants:['x3','noads'],price:null}];

// 개천 카드 얻는 길 (v105b 실험): craftUnlock에 든 등급은 재료 카드가 모두 있으면 판에서 첫 조합으로 카드 획득
const UNLOCK_CFG={craftUnlock:[7],
 // 개천 확정 경로 (v105c): 고급 뽑기 1회·맵 정복마다 '개천 정수'가 쌓이고, cost만큼 모이면 원하는 개천 카드 1장을 바로 받음(천상 카드는 주지 않음 → 천상 희소성 유지)
 essence:{grades:[7],perG:1,perMap:4,cost:120}}; // 실험판: 후보 B(개천만). B2([6,7])는 판 1~2번에 천상을 거의 다 모아 희소성이 무너져 보류(v105b 보고서 2장)

// 자동화 상품 권한 구조 (v105c, 결제 없음): gates에 기능 이름을 넣으면 그 기능은 권한(ent)이 있어야 켜짐. 지금은 아무것도 막지 않음(기존 무료 기능 유지)
const AUTO_CFG={gates:{},products:{auto_pack:['autoCraftAuto','autoUltAll','autoArrange']}};
// 거대 신수 판 설정 (v105c 실험): giant=false면 예전 5×4·모두 1칸
// shape: 등급별 [가로,세로] 시험 규격(신수 1칸·천상 2칸·개천 2칸·태극 4칸), vertical: 세로로 서는 체형, expand: 최고 라운드가 v 이상이면 rowsMax줄(30칸)
const BOARD_CFG={giant:true,cols:6,rows:4,rowsMax:5,expand:{type:'best',v:150},shape:{5:[1,1],6:[2,1],7:[2,1],8:[2,2]},vertical:['u45','u44'],dmgPerExtraCell:0};

// 궁극기 연출 설정 (v105c): sigLink = 전용 시그니처 분기가 있는데 스킬 목록에 sig 진입이 없어 쓰이지 않던 유닛 → 필살기(judg) 때 전용 분기로 연결. deco = 속성별 장식
const ULT_CFG={sigLink:['u42','u63','u64','u65'],sigScale:{u42:1.2,u63:.6,u64:.56,u65:.67},sigAwaken:false,deco:true,decoDur:1.0,decoSize:160};

// 최종 간식 피날레(v105d): 단계 시간(초)과 보스 피해 비율은 Codex 시험값. 완성 빈도·밸런스 측정 후 확정
// firstFull: 계정 첫 완성은 길고 화려하게(full), 이후 repeatLen(short)로 짧고 강렬하게. 설정에서 바꿀 수 있게 M.finLen 우선
const FIN_CFG={on:true,firstFull:true,repeatLen:'short',cfg:{celebrate:1.35,charge:.72,suction:1.0,burst:.34,result:1.15,bossFraction:.14,presentationScale:{short:.55,full:1,long:1.45}}};
// 간식 넘침(v105d): t=위험선 위 머무는 시간(초)→넘침, lose=잃는 코인 비율(기존 값 그대로), warn=경고 표시 시작(초)
const OVF_CFG={t:3.2,lose:.15,warn:.8};
// 간식 합성 기록·영구 성장(v105d): offset=기간 기준 시간대(분, 한국 +540)
const REC_CFG={offset:540};
// steps=[누적 완성 횟수, 공격력 보너스]. 초반은 빨리, 후반은 완만, cap=상한. Codex 곡선(20~35회 최대)은 쓰지 않음 — 시험값, 실제 완성 빈도 측정 후 확정
// 칭호(v105e): [계정 누적 최종 간식 완성 수, 이름]. 능력치 없음(꾸밈)
const REC_TITLES=[[10,'간식 견습생'],[50,'간식 요리사'],[100,'간식 장인'],[250,'간식 명인'],[500,'전설의 간식가'],[1000,'신수의 미식가'],[2000,'냠냠 대가']];
const GROW_CFG={on:true,cap:.05,steps:[[1,.005],[5,.01],[15,.02],[40,.03],[100,.04],[250,.05]]};
// 설정 프리셋(v105d): 화려하게 / 쾌적하게 / 저사양. 전투 판정에는 영향 없음(그림·소리·연출만)
const SET_PRESET={fancy:{gfx:'hi',m:{noShake:false,noFlash:false,finLen:'full',dmgNum:'all',rdyOff:false,watch:false}},comfy:{gfx:'mid',m:{noShake:false,noFlash:true,finLen:'short',dmgNum:'key',rdyOff:false,watch:false}},lite:{gfx:'lo',m:{noShake:true,noFlash:true,finLen:'short',dmgNum:'key',rdyOff:false,watch:false}}};
// 테마 보유 보너스 능력치별 상한(v105e): 현재 합(해산물·요리) 공격력 8%·공속 6%·스킬 충전 10%·간식 코인 20%보다 여유 있게
const THEME_CAP={dmg:.12,spd:.1,mana:.15,fruit:.3,coin:.15,pearl:.15,crit:.05};
