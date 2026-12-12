# 원본 대장으로 전투 모션 등록하기

저장소 루트에서 Node.js와 Pillow가 설치된 Python으로 실행한다. [신수 대장](guardian-ledger.json)은 기존 시트의 4종 × 2프레임을 재사용하는 예다. 신규 공격 동작 10프레임의 검수는 별도로 진행한다.

```sh
python tools/gemini_register.py tools/guardian-ledger.json staging/motions --originals play --size 128
python -m unittest tools.test_gemini_register
```

새 폴더에 ASSET_MANIFEST.json과 클립별 가로 무손실 WebP를 생성한다. 기존 폴더를 덮어쓰지 않는다. 셀 검수 실패 시 전체 묶음의 생성을 취소한다. 승인 후에만 매니페스트와 대응 파일을 함께 play/motions/에 통합한다. 이미 배포한 동작이 있다면 기존 대장에 새 항목을 합쳐 다시 빌드하고 ID 및 개정 번호를 비교한다. 이 명령은 배포하거나 승인 상태를 바꾸지 않는다.

## 복합 시트 입력 예시

아래는 구조 설명용 가상 파일이다. 원본명을 보고 캐릭터나 동작을 추측하지 않는다. 실제 대장에서 확인한 원본 상대 경로, ID, 프레임 위치만 입력한다.

```json
{
  "version": 1,
  "actions": [{
    "characterId": "raw1",
    "attackId": "basic",
    "skillId": "",
    "revision": 1,
    "required": ["body", "impact"],
    "clips": [
      {
        "component": "body",
        "source": "Gemini_Generated_Image_EXAMPLE.png",
        "grid": [3, 2], "range": [0, 2], "background": "white",
        "fps": 10, "pivot": [0.5, 0.95], "releaseFrame": 1, "hitFrame": 2
      },
      {
        "component": "impact",
        "source": "Gemini_Generated_Image_EXAMPLE.png",
        "grid": [3, 2], "range": [3, 5], "background": "white",
        "fps": 10, "pivot": [0.5, 0.5], "releaseFrame": 0, "hitFrame": 0
      }
    ]
  }]
}
```

- characterId는 현재 게임의 원재료·요리·신수 ID를 사용한다. basic에는 빈 skillId, skill에는 해당 요리의 실제 스킬 ID를 지정한다. 예를 들어 ex04의 고유기는 burn이다. revision은 양의 정수다.
- required는 동작마다 필수 구성 요소를 명시한다. body, projectile, impact, persistent, summon, idle 중에서 고른다. 중복·누락·알 수 없는 구성 요소는 거부한다.
- source는 --originals 경로 아래의 정확한 상대 경로다. 선택 필드 sha256과 resolution [폭, 높이]를 적으면 원본과 대조한다. 동일 원본은 같은 경로와 격자에서 서로 겹치지 않는 구간으로 나눌 수 있다.
- grid는 [열, 행]이다. 각 경계는 round(격자 번호 × 원본 길이 / 격자 수)로 정한다. range는 왼쪽 위 0부터 행 우선으로 세며 양 끝을 포함한다. releaseFrame과 hitFrame은 잘라낸 클립 내 0부터 센다. 클립은 1~32장, fps는 1~60이며 출력 한 변은 16~512px, 전체 폭은 최대 16383px이다.
- pivot은 출력 정사각형에서 왼쪽 위를 [0, 0]으로 정규화한 기준점이다. body와 idle은 발, 나머지는 시트 셀 중심을 기준으로 둔다. 동일 클립 내에서 같은 배율로 최근접 이웃 보간한다.
- 기본 배경은 transparent다. 흰 단색 배경에만 white를 지정한다. 선택 필드 tolerance는 채널별 허용차 0~32이며 기본값은 0이다. 외곽에 연결된 영역만 제거한다.
- 원본·결과 SHA-256, 셀 경계, 원본 해상도와 기준점이 기록된다. 출력 src는 매니페스트 기준 상대 경로다. 반복 자세, 셀 경계 접촉, 빈 셀, 작은 점무늬가 많은 배경은 자동 등록을 멈추고 원본을 검토한다. 입자 이펙트나 가는 선도 잡음으로 감지될 수 있다. 흰색 내부 장식, 실제 접지, 발사와 타격 순간은 별도로 검수한다.

## 증분 납품과 검증

원본 대장에 신규 항목을 병합하고 같은 경로 아래 전체 원본을 보존한다. frameCount를 명시하면 끝 번호를 포함한 범위의 길이와 대조한다. --previous play/motions/ASSET_MANIFEST.json을 사용하면 기존 구성품 삭제와 버전을 올리지 않고 바꾼 이미지·재생 설정을 차단한다. 등록 결과를 한 묶음으로 새 디렉터리에서 검수한다.

평타는 basic과 빈 skillId, 고유기는 skill과 실제 EXTRA_RECIPES의 skill 값으로 연결한다. idle과 summon은 basic에 둔다. 공격 본체의 hitFrame을 판정 시각에 맞춰 그리며, 다음 공격이 예상될 때만 쿨다운 구간에서 준비 및 투사체를 보여준다. 첫 즉발 공격과 조건부 발동은 준비 구간이 없으므로 타격부터 재생한다. 효과는 시각 전용이며 지속 효과는 시트 1회 길이만 재생한다. 원본과 대장이 도착하기 전에는 캐릭터나 기술을 외형만으로 연결하지 않는다.

등록 경로는 play/motions/이며 game ID, attackId, skillId와 component가 일치하는 묶음만 사용한다. 파일을 사용하기 전에 SHA-256과 크기를 검사한다. 로딩 중이거나 실패하면 기존 연출을 유지한다. python tools/test_motion_bank.py http://127.0.0.1:8833/play/ 로 기존 신수 4종과 임시 6구성품 테스트를 분리 검증한다.

## 개별 납품만 추가할 때

```sh
python tools/stage_gemini.py delivery.json originals staging/review-01
python -m http.server 8835 --directory staging/review-01 --bind 127.0.0.1
```

현재 게임과 합친 검수판은 /play/ 에서 실행한다. review/에는 새 클립의 GIF가 생성된다. 기존 모션과 원본은 그대로 남는다. 기존 공격을 교체하는 경우 해당 공격의 구성품 전부를 새 개정 번호로 제출한다. 기존 묶음과 해시 또는 원본 셀 범위가 겹치거나, 필수 구성품이 사라지면 중단한다. 테스트 빌드와 심사한 매니페스트 묶음만 별도로 관리한다.

### 분할 납품

한 동작이 여러 원본에 걸치면 단일 source, grid, range 대신 아래처럼 총 frameCount와 순서가 확정된 segments를 같은 클립에 넣는다. 나머지 component, fps, pivot, releaseFrame, hitFrame은 합친 동작 전체 기준이다. 타점은 0부터 센다. 각 원본의 sha256, resolution, background 및 tolerance도 해당 조각에 지정한다. 예시는 10프레임의 구성 필드다.

```json
{"frameCount":10,"segments":[
  {"source":"basic-1.png","grid":[2,2],"range":[0,3]},
  {"source":"basic-2.png","grid":[2,2],"range":[0,3]},
  {"source":"basic-3.png","grid":[2,2],"range":[0,1]}
]}
```

장부 순서대로 동일 셀 크기(격자 반올림 ±1px 허용)를 검사하고 공통 배율로 접지를 맞춘다. 합계 32장 이내다. 원본별 해시·범위는 결과 segments에 보존한다. 파일 순서가 미확정인 경우 발주 번호로 임의 정렬하지 않는다.
