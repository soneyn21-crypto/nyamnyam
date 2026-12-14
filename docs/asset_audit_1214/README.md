# 12월 14일 그림 재사용 검토

기준은 main `89ac622`다. [전체 목록](inventory.csv)에서 파일 번호를 찾고 [보정 전후 연결표](crops.json)로 [보정본](normalized/)을 확인한다. [재사용 후보 표](../../play/data/reuse-roster.json)는 게임에 연결하지 않았다. 원본 이미지는 전부 유지했다.

## 그림체 비교

시트의 `번호.칸`은 CSV의 number와 왼쪽 위부터 가로로 센 칸 번호다. 예를 들어 0123.02는 123번 파일의 두 번째 칸이다. sheets 열로 같은 그림이 나오는 페이지를 찾을 수 있다. 동작은 대표 프레임, 가로로 긴 정사각 프레임 이펙트는 불투명 픽셀 합이 가장 큰 칸을 실었다. 작은 그림은 비교용 시트에서만 최근접 확대했다. 적과 보스가 같은 그림을 쓰면 양쪽에 수록했다.

| 분류 | 페이지 |
|---|---|
| 요리몬·1단 | [01](sheets/stage1-01.jpg) · [02](sheets/stage1-02.jpg) · [03](sheets/stage1-03.jpg) · [04](sheets/stage1-04.jpg) |
| 요리몬·2단 | [01](sheets/stage2-01.jpg) · [02](sheets/stage2-02.jpg) · [03](sheets/stage2-03.jpg) · [04](sheets/stage2-04.jpg) · [05](sheets/stage2-05.jpg) · [06](sheets/stage2-06.jpg) |
| 요리몬·3단 | [01](sheets/stage3-01.jpg) · [02](sheets/stage3-02.jpg) · [03](sheets/stage3-03.jpg) · [04](sheets/stage3-04.jpg) · [05](sheets/stage3-05.jpg) · [06](sheets/stage3-06.jpg) |
| 캐릭터 | [01](sheets/character-01.jpg) · [02](sheets/character-02.jpg) · [03](sheets/character-03.jpg) · [04](sheets/character-04.jpg) · [05](sheets/character-05.jpg) · [06](sheets/character-06.jpg) · [07](sheets/character-07.jpg) · [08](sheets/character-08.jpg) · [09](sheets/character-09.jpg) · [10](sheets/character-10.jpg) · [11](sheets/character-11.jpg) |
| 적 | [01](sheets/enemy-01.jpg) · [02](sheets/enemy-02.jpg) · [03](sheets/enemy-03.jpg) · [04](sheets/enemy-04.jpg) · [05](sheets/enemy-05.jpg) · [06](sheets/enemy-06.jpg) · [07](sheets/enemy-07.jpg) · [08](sheets/enemy-08.jpg) · [09](sheets/enemy-09.jpg) · [10](sheets/enemy-10.jpg) · [11](sheets/enemy-11.jpg) · [12](sheets/enemy-12.jpg) · [13](sheets/enemy-13.jpg) · [14](sheets/enemy-14.jpg) · [15](sheets/enemy-15.jpg) · [16](sheets/enemy-16.jpg) |
| 보스 | [01](sheets/boss-01.jpg) · [02](sheets/boss-02.jpg) |
| 이펙트 | [01](sheets/effect-01.jpg) · [02](sheets/effect-02.jpg) · [03](sheets/effect-03.jpg) · [04](sheets/effect-04.jpg) · [05](sheets/effect-05.jpg) · [06](sheets/effect-06.jpg) · [07](sheets/effect-07.jpg) · [08](sheets/effect-08.jpg) · [09](sheets/effect-09.jpg) |
| 모션 | [01](sheets/motion-01.jpg) |

## 검토 우선순위

- **공유 그림**. 요리몬 진화 시트 36개와 공개판 적·보스 시트 74개가 여러 ID에 연결된다. 라멘·푸딩은 각각 12개 ID에서 한 단계 이상 사용된다. 역할을 바꿀 때는 unit_ids와 각 유닛의 forms를 함께 확인한다. 원재료처럼 서로 다른 칸을 쓰는 파일은 multi-cell로 구분했다.
- **사용 보류**. 공개판 data.js가 얼굴 손상으로 뺀 u17, u31, u34, u36, u38은 excludeLowQuality가 true다. 미공개 scarletPearl은 별도 보류다. 자동 검출 결과만으로 흰 털이나 발광 효과를 지우지 않았다.
- **재컷**. 연결된 그림 전체의 픽셀 다수가 속한 칸을 찾는다. b/us_u23, b/us_u61s1의 2·6번 칸은 경계를 넘는 부분까지 저장했다. pieces와 strike의 경계 후보는 UI·확정 모션이므로 기록만 했다. 원화 밖으로 잘려 나간 픽셀은 복원하지 않았다.
- **보정본 635개**. 새 그림 없이 8방향 연결 영역을 검사했다. 알파 8 미만과 본체에서 떨어진 0.1% 이하의 미세 조각만 정리했다. 256×256 투명 캔버스의 바닥을 y=240에 맞추고 1·2·3단 긴 변 목표를 176·200·224px로 정했다. 저해상도는 최대 1.5배까지만 키웠다. removed는 투명 처리한 픽셀 수다. 모션 전체를 교체할 파일로 사용하지 않는다.

## 목록과 판정 기준

기존 추적 이미지 2,057개 중 게임 쪽 1,502개, QA·문서 화면 555개다. reference는 캡처이며 움직이는 파일은 첫 프레임만 검사한다. 외부 파일, 영상, 인라인 데이터는 제외한다. 사용 여부는 코드·목록·동적 경로에 대한 정적 추정이다. referenced는 선언이나 참조가 있음, conditional은 조건부 경로, unconfirmed는 사용처 미확인, retired는 기존 제외다. 실제 노출 빈도는 측정하지 않았다.

| 열 또는 표식 | 의미 |
|---|---|
| resolution / ink / cell_ink | 파일 크기, 투명 여백을 제외한 범위, 칸별 크기 |
| edge / straight | 외곽에 닿거나 그림 경계에서 9px 이상이면서 한 변의 24% 이상 직선이 이어짐 |
| halo / gray-block | 테두리 25% 초과 또는 연결 영역 9% 초과가 밝은 무채색 |
| fragment / ambiguous | 작은 분리 영역 또는 칸 소속이 모호함. 장식과 파티클도 포함될 수 있음 |
| soft | 불투명 내부 명도 라플라시안 분산 85 미만. 저대비 채색도 잡힐 수 있음 |
| source_scale / upscale | 대응 시트를 찾은 418개만 칸의 긴 변 비율을 검사. 1.5배 초과 0개. 빈칸은 원본 배율 미상 |
| fit_estimate | 진화 칸 여백에서 추정한 spritefit 보정 계수. 기기별 실제 화면 배율과 다를 수 있음 |
| identical-file / shared-art | 크기와 디코딩한 RGBA가 일치하거나 같은 그림을 여러 ID가 참조. 임의 변형한 유사 그림은 미판정 |

## 판정 반영

407개 항목은 현행 요리몬 208개, 공개판 유닛 65개, 적 87개, 보스 47개다. play는 ★1·3·6의 장비·수집 보너스 없는 기본 계산 예시다. 실제 등장 가능한 최저 등급을 뜻하지 않는다. 공개판은 원래 공격력과 사거리 단위를 유지하고 숫자가 유효하지 않은 경우 거리 분류를 기록했다. 제외된 5종의 누락된 사거리는 해당 등급 기본값이다. 이동형 적과 보스의 attack과 range 0은 일반 공격 미설정이고 접촉 피해 수치는 아니다. proposedName이 true인 5개는 임시 이름이다.

판정 결과는 그림 번호, 유닛 ID, 단계, 채택·보류·제외, 사유 순으로 기록한다. 해당 ID의 styleVerdict를 accept, hold, reject 중 하나로 바꾸고 reviewNote에 근거를 적는다. 저화질 제외는 excludeLowQuality로, 최종 채택은 approved로 구분한다. 기본값은 pending과 미승인이다. 시트 공유 시 연결 ID별로 검토한다.

재실행은 저장소 루트에서 Python 3, Pillow, NumPy, SciPy, Playwright, Chromium, DejaVu Sans 환경으로 진행한다. 생성 파일은 깨끗한 출력 폴더에서 재구성하며 기존 후보 표의 동일 ID·경로에 기록된 검토 필드는 유지한다.

```sh
python -B docs/asset_audit_1214/audit.py
python -B docs/asset_audit_1214/verify.py
```
