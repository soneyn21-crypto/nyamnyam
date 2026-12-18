// 12/15 대표 '브금은 저렇게 가': Pixabay 라이선스 곡(유튜브 Content ID 없는 곡)으로 상황별 배경음악 교체. 같은 상황은 여러 곡을 돌려 씀.
(()=>{
 'use strict';
 const L={lobby:['lobby_1','lobby_2','lobby_3','lobby_4'],shop:['kitchen_1','kitchen_2','kitchen_3'],battle:['battle_1','battle_2','battle_3'],boss:['boss_1','boss_2','boss_3'],summon:['gacha_1','gacha_2'],win:['win_1'],lose:['lose_1']};
 const seed=Math.floor(Math.random()*12);
 const stage=()=>{try{return (player?.stageNo||1)+(player?.levelNo||1)}catch{return 1}};
 function apply(){
  const m=window.stdAssets?.music;if(!m)return;
  for(const [k,list] of Object.entries(L)){
   const pick=()=>'../play/s/bgm2/'+list[((k==='battle'||k==='boss')?stage():seed)%list.length]+'.mp3';
   try{Object.defineProperty(m,k,{get:pick,configurable:true,enumerable:true})}catch{}
  }
 }
 apply();addEventListener('stdassets',apply);
})();
