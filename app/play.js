// ---------- 테스트 게임 전용 (play/ 빌드에만 포함) ----------
// 처음 들어온 프로필에 한 번: 공개판 저장을 '읽어서' 이 테스트 게임에 복사할지 묻는다. 공개판 저장은 절대 쓰지 않음.
// 복사는 기존 가져오기 절차(checkImport → applyImport: 지금 저장을 __pre 백업 후 기록·검증) 그대로 사용
(function(){
 const ASKK=()=>'fdp_imp_'+PROF,PUBK=()=>'fd2_meta_'+PROF;
 function offer(){try{if(!NSX||localStorage.getItem(ASKK()))return;const raw=localStorage.getItem(PUBK());if(!raw)return;let pm=null;try{pm=JSON.parse(raw)}catch(e){return}
  if(!pm||(M.runs||0)>2)return; // 이미 테스트 게임에서 여러 판 했으면 묻지 않음
  const sum=`최고 ${pm.best||0}라운드 · 유닛 ${(pm.un||[]).length}종 · 진주 ${pm.pearl||0}`;
  show(`<h2>테스트 게임</h2><p style="margin:6px 0">공개판에서 하던 <b>${PROF}</b> 기록을 이 테스트 게임으로 복사해 올까요?</p><p class="sm">${sum}</p><p class="sm" style="margin:4px 0 10px">공개판 기록은 그대로 남아요(읽기만 함) · 여기서 한 플레이는 공개판에 영향 없음</p><button class="b yel" id="pl_cp">복사해 오기</button><button class="b gray" id="pl_new">새로 시작</button>`,'play:imp');
  bind({pl_cp:()=>{const c=checkImport({m:pm,sv:typeof SAVE_VER!=='undefined'?SAVE_VER:0});if(c.err){toast2('복사 실패: '+c.err);return}const e=applyImport(KM(),KR(),c.ok);if(e){toast2('복사 실패: '+e);return}localStorage.setItem(ASKK(),'copied:'+Date.now());SAVE.suspend=1;location.reload()},
        pl_new:()=>{localStorage.setItem(ASKK(),'new:'+Date.now());hide();home()}})}catch(e){}}
 function hook(){if(typeof afterLogin!=='function'||afterLogin.__pl)return;const a0=afterLogin;const a1=function(){const r=a0.apply(this,arguments);setTimeout(offer,300);return r};a1.__pl=1;window.afterLogin=a1}
 hook();document.addEventListener('DOMContentLoaded',hook);
})();
