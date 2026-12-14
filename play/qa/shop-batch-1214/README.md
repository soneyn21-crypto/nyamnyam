# 상점 뽑기와 일괄 처리

테스트용 게스트의 카드와 미션 진행도를 설정했다. 상점·토큰에서 같은 팩 진열대로 진입한다. 로비 요리몬은 강화를 열고, 장비에는 스킨 필터가 있다. 패스는 일반 상품 화면의 가방 옆에서 연다.

| 화면 | 568×320 | 844×390 | 1280×590 |
|---|---|---|---|
|추천|[보기](568featured.png)|[보기](844featured.png)|[보기](1280featured.png)|
|상점 뽑기|[보기](568draw.png)|[보기](844draw.png)|[보기](1280draw.png)|
|개봉 건너뛰기|[보기](568-skip.webp)|[보기](844-skip.webp)|[보기](1280-skip.webp)|
|결과 모두 확인|[보기](568-result.webp)|[보기](844-result.webp)|[보기](1280-result.webp)|
|강화|[보기](568-forge.webp)|[보기](844-forge.webp)|[보기](1280-forge.webp)|
|일괄 강화 확인|[보기](568-preview.webp)|[보기](844-preview.webp)|[보기](1280-preview.webp)|
|강화 결과|[보기](568-receipt.webp)|[보기](844-receipt.webp)|[보기](1280-receipt.webp)|
|우편함|[보기](568-mail.webp)|[보기](844-mail.webp)|[보기](1280-mail.webp)|
|우편 수령 확인|[보기](568-mail-confirm.webp)|[보기](844-mail-confirm.webp)|[보기](1280-mail-confirm.webp)|
|일일 미션|[보기](568-daily-before.webp)|[보기](844-daily-before.webp)|[보기](1280-daily-before.webp)|
|일일 보상 합계|[보기](568-daily.webp)|[보기](844-daily.webp)|[보기](1280-daily.webp)|
|주간 미션|[보기](568-weekly-before.webp)|[보기](844-weekly-before.webp)|[보기](1280-weekly-before.webp)|
|주간 보상 합계|[보기](568-weekly.webp)|[보기](844-weekly.webp)|[보기](1280-weekly.webp)|
|업적|[보기](568-ach-before.webp)|[보기](844-ach-before.webp)|[보기](1280-ach-before.webp)|
|업적 보상 합계|[보기](568-ach.webp)|[보기](844-ach.webp)|[보기](1280-ach.webp)|
|도감|[보기](568-album-before.webp)|[보기](844-album-before.webp)|[보기](1280-album-before.webp)|
|도감 보상 합계|[보기](568-album.webp)|[보기](844-album.webp)|[보기](1280-album.webp)|
|출석판|[보기](568-attendance.webp)|[보기](844-attendance.webp)|[보기](1280-attendance.webp)|
|7일차 선택 확인|[보기](568-choice.webp)|[보기](844-choice.webp)|[보기](1280-choice.webp)|
|시즌 패스|[보기](568-pass.webp)|[보기](844-pass.webp)|[보기](1280-pass.webp)|
|패스 수령 확인|[보기](568-pass-confirm.webp)|[보기](844-pass-confirm.webp)|[보기](1280-pass-confirm.webp)|

## 검사 범위

- [일괄 처리 테스트](../test_batch.py)에서 전체 카드 대상으로 36장, 9장, 3장, 만렙 15장을 준비했다. 레벨 0에서 5와 2로 올린 두 종은 각각 35장과 8장을 소비했다. 부족한 카드와 만렙 카드는 바뀌지 않았다. 확인 취소, 낡은 계획 거절, 골드 유지, 재접속 후 저장까지 검사했다.
- 레벨 강화의 비용은 카드다. 골드가 드는 포일 합성은 별도 선택으로 남겨 두었다. 일일 보너스와 연속 달성 업적을 함께 지급한다. 도감은 레시피 탐험가와 요리몬 수집가 업적 기록을 공유한다.
- 패스는 달성한 미수령 무료 단계만 처리한다. 출석은 하루에 한 칸만 열리며 7일차는 후보 선택 후 한 번 더 확인한다. 미연동 유료 보상은 열리지 않는다.
- [화면 검사](../../../tools/ui_audit.py)에서 세 크기 113개 화면의 기존 검사 규칙과 새 상점 진입 경로를 확인했다. 기준 초과 0건이다. [측정값](measurements.json)

```sh
python3 play/qa/test_batch.py http://localhost:8766/play/ /tmp/batch
python3 tools/ui_audit.py http://localhost:8766/play/ /tmp/shop-audit
```
