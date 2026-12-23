// 조건부 스타일(:has)은 전투 중 숫자 하나가 떠도 화면 전체를 다시 계산하게 만든다.
// 그 조건을 표시(data-q*, data-h-*)로 바꿔 두고, 해당 창 안이 바뀔 때만 다시 확인한다. [창, 표시할 곳, 들어 있을 것, 표시]
(()=>{
 const marks=[
  ["dialog", "#dialog", ".route23", "data-h-route"],
  ["dialog", "#dialog", ".stdGains", "data-h-gains"],
  ["dialog", "#dialog", ".resultSheet", "data-h-sheet"],
  ["dialog", ".dialogBody", "#recipeResults", "data-h-recipes"],
  ["dialog", ".dialogBody", ":scope>.ranktable,:scope>.recipesall", "data-h-rank"],
  ["sysHub", ".sysBody", ":scope>.sysGachaTop", "data-h-gacha"],
  ["heroPanel", ".heroDetails", ":scope>button.heroDeploy", "data-h-deploy"],
  ["collectionLab", ".collectionBody", ".drawQuote", "data-h-quote"],
  ["homeScreen", "#playMenu", "#resumeGame:not([hidden])", "data-h-resume"],
  ["slots", ".slot", ".ingredientName", "data-h-name"],
  ["slots", ".food", ".rollWindow", "data-h-roll"],
  ["dialog", "#dialog", ".stdGains", "data-q0"],
  ["dialog", ".stdGainRow", ":scope>span:nth-child(7)", "data-q1"],
  ["dialog", ".stdGainRow", ":scope>span:nth-child(5):last-child", "data-q2"],
  ["dialog", "#dialog", ".tutDone", "data-q3"],
  ["store", ".stdTabs", "[data-section=draw][aria-pressed=true]", "data-q4"],
  ["collectionLab", ".collectionActions", ".drawPay", "data-q5"],
  ["dialog", "#dialog", ".exchangeChoice", "data-q6"],
  ["homeScreen", "#homeScreen", "#welcome:not([hidden])", "data-q7"],
  ["startSheet", "section", "#f2Kit", "data-q8"],
  ["dialog", "section", ".small", "data-q9"],
  ["settingsSheet", "label", "input[type=checkbox]", "data-q10"],
  ["collectionLab", "section", ":scope>.stdEmptyGo", "data-q11"],
  ["worldSheet", "label", "#worldWear", "data-q12"],
  ["homeScreen", "#homeScreen", "#playMenu:not([hidden])", "data-q13"],
  ["dialog", "#dialog", ".exchangeNav", "data-q14"],
  ["dialog", ".dialogBody", ":scope>.ranktable,:scope>.recipesall", "data-q15"],
  ["dialog", ".dialogBody", ":scope>.recipesall", "data-q16"],
  ["dialog", "#dialog", ".jokerUtilitiesR07>button", "data-q17"],
  ["store", "article", "button[aria-label$=\"장착 해제\"]", "data-q18"],
  ["dialog", "#dialog", ".mergePickChoice", "data-q19"],
  ["dialog", "#dialog", ".options>button:nth-child(4)", "data-q20"],
  ["suggestPairs", "button:only-child", ".quickMergeParents", "data-q21"],
  ["worldSheet", "label", "#worldPick", "data-q22"],
  ["settingsSheet", "label", "#arrivalHaptic,#strongFeedback", "data-q23"],
  ["dialog", ".dialogBody", "#recipeResults", "data-q24"],
  ["chefAuth", "#chefAuth,div", ".recover", "data-q25"],
  ["dialog", "button", "img[src$=\"/new.webp\"]", "data-q26"],
  ["dialog", "#dialog,button", ".route23", "data-q27"],
  ["store", ".stdDmgArt", ".impactPrint", "data-q28"],
  ["dialog", "button", ".piece,.recipeIngredientPreview", "data-q29"],
  ["collectionLab", "article", ":scope>button:last-child:first-of-type", "data-q30"],
  ["collectionLab", ".collectionBody", ".weeklyGuest", "data-q31"],
  ["heroPanel", "button", ".gearComparison", "data-q32"],
  ["dialog", "#dialog", ".resultSheet", "data-q33"],
  ["dialog", "#dialog", ".lotteryTable", "data-q34"],
  ["dialog", "*", "img", "data-q35"],
  ["heroPanel", ".heroDetails", ".heroDeploy", "data-q36"],
  ["heroPanel", ".heroDetails", ":scope>button.heroDeploy", "data-q37"],
  ["heroPanel", ".heroDetails", ":scope>button:not(.heroDeploy)", "data-q38"],
  ["dialog", "#dialog", ".settingDone", "data-q39"],
  ["dialog", "#dialog", ".guardianPick,.strategyTargetChoice,.strategyFutureChoice,.exchangeMethodChoice", "data-q40"],
  ["dialog", "#dialog", ".strategyTargetChoice", "data-q41"],
  ["collectionLab", ".collectionActions", "[data-bundle]", "data-q42"],
  ["dialog", "#dialog", ".tradePlan21", "data-q43"],
  ["dialog", "button", ".recipeDelta", "data-q44"],
  ["dialog", "#dialog", ".storySlide", "data-q45"],
  ["dialog", "#dialog", ".retryConfirm", "data-q46"],
  ["dialog", "button", ".jokerTier4", "data-q47"],
  ["dialog", "button", ".jokerTier3", "data-q48"],
  ["dialog", "button", ".jokerTier2", "data-q49"],
  ["dialog", "button", ".jokerTier1", "data-q50"],
  ["dialog", "#dialog", ".aiRecap", "data-q51"],
  ["dialog", "#dialog", "#retryLead", "data-q52"]
  ,["settingsSheet","label","[data-stage-locked]","data-q53"]
  ,["slots",".slot",".slotMark","data-h-mark"],["slots",".slot",".rollWindow","data-h-spin"]
 ];
 const roots=[...new Set(marks.map(m=>m[0]))],seen=new WeakSet;
 const check=root=>{for(const [r,box,inside,mark] of marks)if(root.id===r){
  const all=[...root.querySelectorAll(box)];if(root.matches(box))all.push(root);
  for(const e of all){const on=!!e.querySelector(inside);if(on!==e.hasAttribute(mark))e.toggleAttribute(mark,on)}}};
 const attach=()=>{for(const id of roots){const e=document.getElementById(id);if(!e||seen.has(e))continue;seen.add(e);check(e);
  new MutationObserver(()=>check(e)).observe(e,{childList:true,subtree:true,attributes:true,attributeFilter:id==='slots'?['id']:['hidden','aria-pressed','aria-label','src','class','type','data-stage-locked']})}};
 attach();new MutationObserver(attach).observe(document.body,{childList:true});
 document.addEventListener('DOMContentLoaded',attach);window.hasMarks={attach,check};
})();
