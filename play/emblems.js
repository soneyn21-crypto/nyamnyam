// Artwork is decorative. Keep button children, handlers and accessible names intact.
(()=>{
 const art={p16SkipTut:'speed',
  themeOpen:'palette',speed:'speed',matchMenu:'pause',turnStart:'battle',reroll:'roll',exchange:'swap',cook:'hat',wild:'ticket',
  screenSwitch:'screen',expandGame:'screen',installGame:'install',heroDeploy:'flag',heroChoose:'hero',adDouble:'playad',
  masterSwitch:'sound',musicSwitch:'music',autoMergeSwitch:'merge',guideInstall:'install',powerMode:'battery',fpsMode:'resume',tallyMode:'rank',
  tutorialStart:'story',coachAgain:'help',checkBuild:'roll',restoreBuy:'bag',nativeSettingsReturn:'check',pantryLaunch:'bag'
 }
 const match=[
 ['battle',/^평타 피해/],['target',/^표식 지속/],['time',/^첫 특수기 준비/],['next',/^›$/],['ticket',/^한 번 더/],['friends',/친구|친선|초대/],['guild',/길드/],['boss',/월드 보스/],['vibrate',/진동/],['battery',/저사양/],['merge',/자동 합성/],['palette',/테마/],['next',/^다음/],['new',/새로고침/],['season',/시즌패스/],['month',/월간패스/],['wok',/조리도구/],['joker',/조커/],['quill',/작성|편집/],
 ['pause',/^일시정지/],['resume',/전투 계속/],['aura',/오라/],['battle',/타격/],['rank',/^능력치/],['armor',/^장비/],['badge',/승급|훈장/],['map',/월드|지역|지도/],['formation',/자동 합성/],['screen',/왼손/],['music',/배경 음악/],['gear',/저사양/],['profile',/테마/],['book',/조합표/],['exit',/^(닫기|취소|나가기|포기|✕|✖|×|X|거절)$/],['back',/뒤로|돌아가|이전|복귀|^‹/],['resume',/이어하기|계속하기|재개/],['new',/새 게임|처음부터|다시 하기|재도전/],
 ['enter',/로그인|로그아웃|가입|접속/],['save',/저장|등록|적용/],['playad',/광고|동영상/],['roll',/다시 돌|새로고침|갱신|초기화/],['swap',/교환|교체|변경|전환/],
 ['check',/수락|확인|완료|선택|결정|동의|예$/],['install',/설치|다운로드/],['screen',/전체화면|전체 화면|왼손|화면/],['music',/음악|BGM/],['sound',/소리|효과음|진동/],['gear',/설정|저사양|조작|옵션/],
 ['gift',/받기|수령|무료|보상|선물|기부|우편물/],['calendar',/출석|일일|주간|월간|오늘/],['quest',/미션|목표|임무/],['flag',/시즌|패스|출전|도전|하드|헬|보통|노말|어려움|지옥|무한/],
 ['profile',/프로필|계정|외형|닉네임|친구|초대/],['mail',/우편|공지|알림/],['bag',/가방|보관|인벤/],['formation',/편성|합성|조합|추천/],['story',/이야기|스토리|도감|튜토리얼|다시 보|방법/],['book',/레시피|족보|요리법/],
 ['glass',/찾기|검색|상세|확률|더 보기|정보/],['help',/도움|안내|ⓘ|^\?/],['rank',/랭킹|순위/],['trophy',/승급|강화|업적|업그레이드/],
 ['ticket',/뽑기|뽑기권|티켓|쿠폰|회 뽑|팩 개봉/],['store',/상점|구매|결제|특가|판매/],['gem',/다이아|보석/],['gold',/골드|재화|[0-9]G/],['chest',/상자|개방|열기|해금|패키지/],
 ['home',/홈|로비|타이틀/],['league',/대전|리그|길드/],['speed',/배속|건너뛰기|빠르게|소탕|다음|›/],['battle',/공격|전투|타격|모험|원정|보스|게임/],['hero',/영웅|장비|능력치/],['potion',/소비|물약|아이템/],['hat',/요리|소환|셰프/],['plus',/^\+|추가/],['minus',/^-|제거/],['start',/시작|진행|참여|입장/]
 ]
 const excluded='#playMenu, .slot,.cell,.sysSlot,.sysCodexCell,.sysPickBtn,.sysStage,.sysWorld,.sysHeroChip,.sysPassCell,.sysShopItem,.realmCard,.stageNode,.stdArt,.stdCoin,.jokerCard,[data-joker-id],.exchangeGuideLine,.lobStage,.sysCard,.passAward,.sysGrade,.recipeLock,.sysPack,.card,.unit,.sysBadge,.sysReward,.sysRarity,.sysGradeBtn,.sysFilter,.sysArt'
 function paint(b){
  if(b.closest(excluded)||b.matches('#guest,#chefAccount'))return
  const t=(b.textContent||'').trim().replace(/\s+/g,' ')
  let key=art[b.id]
  if(b.matches('.stdChips button'))key=({'전체':'formation','요리몬':'pet','맵':'map','데미지':'target','재료 카드':'cards','조리 도구':'wok'})[t]
  if(b.matches('.paidClaim,.claimPass'))key=t.includes('잠김')?'lock':t.includes('완료')?'check':'gift'
  if(b.matches('.visitGo'))key=t.includes('설치')?'install':t.includes('배우기')?'story':'check'
  if(b.matches('.visitLater'))key='home'
  if(!key&&b.matches('.settingOption,.settingLink,.settingDanger'))key=match.find(([,re])=>re.test(b.firstChild?.textContent||t))?.[0]||'gear'
  if(!key){
   if(b.matches('.stdGradeStars,.titleEntry'))key='badge'
   else if(b.matches('.stdX,.sysX,.ui-close,.dialogDismiss,.collectionClose,[aria-label="닫기"]'))key='exit'
   else if(b.matches('.stdPrice,.srBuy,#shopDetail .stdPrimary')){
    key=/구매 완료|받음|보유 중/.test(t)?'check':/장착 해제/.test(t)?'back':/장착/.test(t)?'armor':
      /무료/.test(t)?'gift':/보기/.test(t)?'glass':/판매 안 함/.test(t)?'lock':
      /₩/.test(t)?'store':/다이아/.test(t)||b.classList.contains('cash')?'gem':'gold'
   }
   else if(b.id==='confirmBuy')key='bag'
   else if(b.id==='confirmEquip')key='armor'
   else if(b.matches('#shopDemo > button:last-child'))key='exit'
   else if(t.length>55||(!t&&!b.getAttribute('aria-label')))return
   else key=match.find(([,re])=>re.test(t||b.getAttribute('aria-label')))?.[0]
  }
  const existing=b.querySelector('img,svg,.menuArt,.piece,.stdIco,.gearIcon,.r16Ico,.sysIcon')
  if(!key&&!existing&&b.matches('[role=switch]'))key='gear'
  if(!key&&!existing&&t&&t.length<28&&/[가-힣]/.test(t)){
   if(/입장|출발|열기|진입|이동|보기|재생/.test(t))key='start'
   else if(/착용|장착|해제|구입|재료|소지/.test(t))key='bag'
   else if(/사용|소모|충전|효과|회복/.test(t))key='potion'
   else if(/획득|행운|한정/.test(t))key='gift'
   else if(/등급|기록|강화|레벨|전투력/.test(t))key='rank'
   else if(/진행|수행|목록|목적|과제/.test(t))key='quest'
   else if(/펫|탈것|날개|캐릭터|스타일|꾸미기/.test(t))key='profile'
   else if(/위치|배치|정렬|분류|자동|일반/.test(t))key='formation'
   else if(/메뉴|더보기|규칙|공략|안내|설명|확인|현황/.test(t))key='book'
   else if(/무기|반지|투구|갑옷|방패|신발|목걸이/.test(t))key='armor'
   else if(/예|네|완료|결정/.test(t))key='check'
  }
  if(!key&&!existing&&b.matches('.sysBtn,.stdShowMore,.r16Btn')&&t)key='next'
  if(!key&&!existing)return
  if(!key&&(!t||t.length>28))return
  if(!key)key='original'
  if(b.dataset.glyph===key)return
  b.dataset.glyph=key
  if(key!=='original')b.style.setProperty('--glyph','url("art/kitchen/'+key+'.webp")')
  b.toggleAttribute('data-with-art',!!existing&&!art[b.id])
  if(key==='exit'&&!b.getAttribute('aria-label'))b.setAttribute('aria-label',t||'닫기')
 }
 const pending=new Set()
 function scan(n){
  if(n.nodeType!==1)return
  if(n.tagName==='BUTTON')pending.add(n)
  else n.querySelectorAll('button').forEach(b=>pending.add(b))
 }
 function flush(){for(const b of pending)paint(b);pending.clear()}
 scan(document.body);flush()
 new MutationObserver(list=>{
  for(const m of list){
   const b=m.target.nodeType===1?m.target.closest('button'):m.target.parentElement?.closest('button')
   if(b)pending.add(b)
   for(const n of m.addedNodes)if(n.nodeType===1)scan(n)
  }
  flush()
 }).observe(document.body,{subtree:true,childList:true})
})()
