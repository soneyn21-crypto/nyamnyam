# Codex 긴급 추가 (12-16 21:48 대표)
1. 잔렉·버벅임·버튼 눌러도 안 먹힘이 잦음 — 최우선. 실폰 수준 CPU 4배 감속으로 프레임·롱태스크 측정, 원인 순위.
   의심: portrait1216.js·noticestack1216.js·taprescue1216.js 등의 setInterval(150~400ms) 다수가 레이아웃 강제(getBoundingClientRect·getComputedStyle)를 반복 → 하나의 requestAnimationFrame/ResizeObserver/MutationObserver 기반으로 합치거나 전투 중 멈춤. 탭 실패는 버튼이 누르는 사이 다시 그려지는지(innerHTML 교체) 확인.
2. 전장 가운데 '합성 티 나는' 흐린 상자·사과 실루엣: #stageTerrain 과 ::before/::after 가 같은 맵(map2-N)을 겹쳐 그리면서 반투명 복제가 보임(5-20 등). 복제 레이어 제거·정리해서 맵 한 장만 깨끗하게.
3. 끝나면 푸시(play/만) + 한국어 번호 보고.
