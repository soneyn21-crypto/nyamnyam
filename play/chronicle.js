// Chapter, encounter and archive share one record.
window.chronicle=(()=>{
 const rows=[["미루크", "엄마가 국자 쓰는 법을 잊었다", "한 알도 남기면 안 돼", "빈 수레가 먼저 왔어", "검은 밀랍", 1, 2, 80],
 ["베실", "장부 도둑이 제 이름까지 훔쳤다", "내 이름을 읽지 마", "밑장은 진짜야", "두 겹 서명", 0, 1, 80],
 ["로토르", "마지막 면발이 샘으로 이어진다", "물 한 방울도 못 줘", "면 끝을 당겨 봐", "샘의 매듭", 2, 3, 80],
 ["휘란", "왕의 식빵에 이빨 자국만 남았다", "빵을 쥐여 다오", "내 손은 어디 갔지", "빈 금장갑", 3, 0, 80],
 ["네루아", "백 번째 생선만 아직 뜨겁다", "배를 돌려라", "한 척은 살아 있어", "백 번째 비늘", 0, 2, 80],
 ["가르모", "불맛을 내자 화덕이 꺼졌다", "재를 밟지 마라", "그 안에 아이가 있어", "차가운 불씨", 2, 0, 80],
 ["솥잠", "한 손이 천 집의 밥을 짓는다", "젓는 걸 멈추지 마", "이제 네 동생을 데려가", "폐기된 배급령", 0, 3, 80],
 ["카샤", "입 없는 손님이 값을 매긴다", "대가는 네 혀다", "원본은 북쪽에 있어", "모래 속 원본", 1, 3, 80],
 ["이브렌", "눈밭에 식탁 자국이 찍혔다", "그날을 녹이지 마", "사람 발이 아니었어", "둥근 발자국", 3, 1, 80],
 ["디아크", "엎은 그릇이 한 그릇 더 외쳤다", "서명자는 여기 있다", "그릇엔 손이 없군", "대기표 1번", 2, 1, 80],
 ["사린", "소금길 끝에서 세 번째 종이 운다", "땀을 한 줌 내놔", "저건 딸의 눈물이야", "짠 종소리", 1, 0, 80],
 ["리호", "진주 속에 숨이 저당 잡혔다", "숨도 값이야", "네 몫은 돌려줄게", "기포 영수증", 2, 3, 70],
 ["고안", "잠든 등 위에서 도시가 운다", "조용히 건너라", "아직 꿈꾸고 있어", "섬의 숨결", 0, 1, 70],
 ["무시엘", "버섯들이 같은 자장가를 부른다", "동생이 자고 있어", "또 내 목소리네", "포자 악보", 3, 2, 80],
 ["카밤", "단 강물 밑에 쓴 이름이 가라앉았다", "쓴맛은 버려 둬", "잊어도 아프구나", "절벽의 허물", 1, 2, 70],
 ["몬텔", "광부들의 생일이 사라졌다", "한 해만 빌려 줘", "내일은 네 거야", "나이테 치즈", 0, 2, 70],
 ["연분", "신부가 매일 새 떡을 친다", "오늘은 오겠지", "답례떡은 네게 줄게", "빈 청첩장", 2, 0, 70],
 ["죽휘", "찜통에서 아기 울음이 샌다", "뚜껑을 열지 마", "속이 빈 건 나였네", "작은 젓가락", 3, 0, 70],
 ["위셀", "꿀 속에 명령이 갇혔다", "날개를 접어라", "여왕은 이미 떠났어", "여왕의 꽃가루", 0, 3, 70],
 ["모슬", "아이들이 땅을 밟지 못한다", "떨어지면 아파", "이젠 걸어도 돼", "첫 발자국", 3, 1, 70],
 ["우렌", "열매마다 같은 얼굴이 맺혔다", "씨를 뱉지 마", "다른 나무가 될 거야", "갈라진 씨", 1, 3, 70],
 ["기단", "사라진 휴일이 연료로 탄다", "멈추면 버려져", "한숨도 동력이네", "휴일 수당표", 0, 1, 60],
 ["야린", "손님 그림자만 돌아다닌다", "한 명 더 올 거야", "문 닫는 법을 잊었어", "그림자 잔돈", 3, 2, 70],
 ["다온비", "찻잔에 산길이 잠겼다", "숨을 내쉬지 마", "따뜻해야 보이거든", "찻잎 지도", 1, 0, 70],
 ["글란", "거울 안에서만 아이가 자란다", "진짜는 나야", "흉터까지 똑같네", "반쪽 거울", 2, 1, 70],
 ["라포", "지도에서 바다가 지워졌다", "항구까지 밀어", "바닷길을 돌려줄게", "젖은 항해일지", 0, 2, 60],
 ["루비엔", "케이크에 나이 대신 기일이 적혔다", "촛불을 끄지 마", "내 생일이었구나", "거꾸로 탄 심지", 3, 0, 60],
 ["온두", "온천 바닥에서 심장이 뛴다", "껍질은 집이다", "안에서 두드리네", "부화한 껍데기", 2, 3, 60],
 ["분침새", "한입 먹을 때마다 정오가 온다", "다시 만들게요", "식어도 맛있나요", "멈춘 분침", 0, 3, 60],
 ["줄무늬손", "수박을 가르자 한 해의 비가 샜다", "비는 내 거야", "마른 땅이 마셔야지", "빗물 한 쪽", 1, 2, 60],
 ["빈로아", "왕의 잔에서 백 년이 익었다", "넘치면 안 돼", "잔은 이미 깨졌어", "보랏빛 파편", 3, 1, 60],
 ["화로아", "빵 밑에 뜨거운 발자국이 남았다", "불씨를 물어라", "냄새가 집을 찾아", "화덕의 발자국", 1, 3, 60],
 ["면결", "한 가닥을 끊으면 다리가 무너진다", "당기지 마라", "사람부터 건너라", "국수 밧줄", 0, 1, 50],
 ["루첼", "색을 잃은 꽃이 향을 빼앗는다", "한 색만 빌릴게", "검정도 색이구나", "먹빛 꽃잎", 2, 0, 60],
 ["노목손", "빈집에 매일 한 자리씩 늘어난다", "너도 앉거라", "빈자리도 식구다", "이름 없는 의자", 3, 2, 60],
 ["별단", "설탕 알갱이마다 마지막 말이 박혔다", "읽으면 부서진다", "말해도 괜찮을까", "별의 유언", 1, 0, 60],
 ["사프룬", "향을 맡을수록 이름을 잊는다", "눈을 감고 맡아", "네 이름을 불러 봐", "탄 향주머니", 0, 2, 50],
 ["비올", "구름 아래만 가뭄이 든다", "북을 멈추지 마", "빗물이 돌아간다", "찢긴 북가죽", 2, 1, 60],
 ["빙란", "연회 손님들이 얼음 속에서 웃는다", "해동은 금지다", "웃음도 얼어 버려", "녹지 않는 입김", 3, 0, 50],
 ["공식자", "식탁 아래 또 한 상이 차려졌다", "다 먹으면 끝이야", "누가 나를 차렸지", "다음 장의 첫 주문", 2, 3, 50]];
 const key='nyamnyam.play.fragments.v2';
 const found=new Set();
 function sync(){
  try{const ids=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(ids))return false;
   for(const id of ids)if(Number.isInteger(id)&&rows[id-1])found.add(id);return true
  }catch{return false}
 }
 sync()
 const world=s=>window.nyamSysBattle?.active?.w||s.stageNo
 const portrait=w=>'art/worldboss/'+w+'.webp'
 const art=s=>s?.levelNo===30&&!s.floor&&!window.nyamSysBattle?.active?.floor&&rows[world(s)-1]?portrait(world(s)):null
 const record=s=>rows[world(s)-1]
 function speech(s,text,image){
  if(!s||s!==player||mode!=='solo'||tutorialActive||!text)return
  document.querySelector('.nySpeech')?.remove()
  const d=document.createElement('div'),line=document.createElement('span')
  d.className='nySpeech';line.textContent=text
  if(image){const pic=new Image();pic.src=image;pic.alt='';pic.onerror=()=>pic.remove();d.append(pic)}
  d.append(line);document.body.append(d)
  // Wait until the turn panel has been mounted. Keep story text off combat units.
  requestAnimationFrame(()=>{
   const panel=document.querySelector('body[data-turn="fight"] .fixedHand #drawPanel')
   if(panel&&d.isConnected)panel.append(d)
  })
  const clear=()=>{d.remove();document.removeEventListener('pointerdown',clear,true)}
  document.addEventListener('pointerdown',clear,true)
  d.setAttribute('role','status');setTimeout(clear,2350)
 }
 function enter(s){
  const r=record(s);if(!r||s.floor)return
  const w=world(s)
  if(s._chapter===w)return
  s._chapter=w
  speech(s,r[1],'map2-'+(window.nyamSysBattle?.active?.map?.mapFile?.match(/\d+(?=\.webp)/)?.[0]||s.stageNo)+'.webp')
 }
 function defeat(s){
  if(s!==player||mode!=='solo'||tutorialActive||s.floor)return
  const w=world(s),r=record(s);if(!r)return
  if(s.levelNo!==30||window.nyamSysBattle?.active?.floor)return
  const writable=sync();found.add(w)
  if(writable)try{localStorage.setItem(key,JSON.stringify([...found]))}catch{}
  speech(s,r[0]+' · '+r[3],art(s)||window.stdAssets?.boss?.[String(368+s.stageNo)])
 }
 function book(){
  sync()
  const d=document.createElement('dialog');d.className='nyBook'
  d.innerHTML='<header><b>보스 기록 · '+found.size+'/40</b><button>닫기</button></header><section class="nyFour"></section><section class="nyList"></section>'
  d.querySelector('button').onclick=()=>d.close();d.onclose=()=>d.remove()
  const list=d.querySelector('.nyList')
  ;['검은 밀랍','수호 계약','빈 그릇','첫 원정'].forEach((name,i)=>{
   const item=document.createElement('figure')
   item.innerHTML='<img alt="" src="art/chapters/'+[10,5,2,12][i]+'.webp"><figcaption>'+name+'</figcaption>'
   d.querySelector('.nyFour').append(item)
  })
  rows.forEach(([name,entry,_,last,clue],i)=>{
   const item=document.createElement('article')
   item.innerHTML='<b>'+(i+1)+' · '+name+'</b><span>'+(found.has(i+1)?clue:'보스 처치로 해금')+'</span>'
   if(found.has(i+1)){const pic=new Image();pic.src=portrait(i+1);pic.alt='';pic.loading='lazy';item.prepend(pic);const t=document.createElement('small');t.textContent=last;item.append(t)}
   list.append(item)
  })
  document.body.append(d);d.showModal()
 }
 return {portrait,art,enter,record,defeat,book,world,at:w=>rows[w-1]}
})()
