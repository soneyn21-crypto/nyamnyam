# yorimon — GPT 제작 신규 요리몬 (대표 확정본, 잔상 포함)
index.json: id·이름·콘티(design)·단계별 모션 시트(frames, grid[열,행], 행 우선 순서). 모든 시트 1536×1024 RGBA, 셀 내부 발 기준선 y≈461.
프레임 순서: 4컷 대기/준비/최대공격/복귀, 6컷 대기/준비1/준비2/공격1/공격2·잔상/복귀, 8컷 대기1/대기2/준비1/준비2/공격1/최대공격2/반동·잔상/복귀.
001~011 수록. 012~014는 원본 수령 대기, 008 팝콘·005 회오리감자·002 양파링 1단계는 잔상 보강 재주문 중.
게임 연결(12-16): `python3 play/tools/build_yorimon.py` → px/NNN_sK.webp(프레임 한 줄, 정사각 256, 발 기준선 맞춤)·px/NNN_pt.webp(대표 그림 3단)·play/yorimon-data.js. 유닛 연결은 data/units.json(art.yorimon), 전투 재생은 play/yorimon.js.
