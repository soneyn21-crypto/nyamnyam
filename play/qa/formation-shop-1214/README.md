# 자동 배치 영구 해금

상점의 **추천 → 장비/편의 → 자동 배치**에서 구매한다. 가격은 투표 전 제안가 1,500골드다. 1회용 비상 냄비 3개 가격으로, 기존 1,000골드 향신료 선반보다 높고 시작 선물로 살 수 있다. 실결제나 다이아 결제를 연결하지 않았다. 상점 부서의 다수결 결과는 아직 확인되지 않았다.

- 구매 전에는 전장에 버튼이나 잠금 표시, 빈 줄을 넣지 않는다.
- 구매 후 솔로 준비 단계에서 맵 아래 왼쪽에 모자 버튼이 나타난다. 배치한 직후에는 같은 자리에서 한 번 되돌릴 수 있다. 기존 규칙에 따라 골드 부족으로 패가 잠긴 상태와 전투 중에는 숨긴다.
- 골드 차감과 해금은 기존 기기 지갑 `nyamnyam.play.wallet.v1`에 한 번에 저장한다. 상점 보유 목록은 `nyamnyam.play.shopown.v1`을 사용한다. 같은 브라우저의 같은 사이트에만 유지된다. 사이트 데이터 삭제나 기기 변경 후에는 복구되지 않는다.

[상품 진열](shop.jpg) · [구매 확인](confirm.jpg)

|화면|미구매|구매 후|버튼|
|---|---|---|---|
|568×320|[보기](locked-568.jpg)|[보기](owned-568.jpg)|48×48|
|844×390|[보기](locked-844.jpg)|[보기](owned-844.jpg)|48×48|
|915×412|[보기](locked-915.jpg)|[보기](owned-915.jpg)|48×48|
|1280×590|[보기](locked-1280.jpg)|[보기](owned-1280.jpg)|48×48|

Chromium 터치 검사에서 미구매 DOM 부재, 구매 취소, 잔액 부족, 저장 실패 시 미차감, 중복 확인 방지, 새로고침 후 유지, 맵과 겹침 없음, 다른 버튼과 6px 이상 간격, 배치와 되돌리기, 보드 변경 시 무효화, 전투 진입 시 버튼 제거를 확인했다.

```sh
python3 play/tests/formation.py "$PLAY_URL" .
python3 play/tools/test_hand_panel_stable.py "$PLAY_URL"
bash tools/reg_play.sh '^(unit/test_(release_assets|commerce_catalog)|browser/test_(shop_selection|shop_layout|battle_css|turn)|play/(formation|square_range|test_card_shop))$'
```
