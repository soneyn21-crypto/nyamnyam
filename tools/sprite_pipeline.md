# 냠냠디펜스 스프라이트 정리

Python 3과 Pillow(WebP 지원)가 필요합니다. 저장소 루트에서 실행하세요.

```sh
python -m pip install 'Pillow>=10'
python tools/sprite_pipeline.py app/assets/vfx-r2/kill_coin_pop_full.webp /tmp/coin-check --grid 4 2 --ms 60
python tools/sprite_pipeline.py app/motion/pose_45.webp /tmp/pose-check --grid 8 4 --align feet --ms 70
python -m unittest tools.test_sprite_pipeline -v
```

- `--grid 열 행`으로 균등 분할합니다. 왼쪽 위부터 가로로 읽습니다. 마지막 빈 칸은 `--count 14`처럼 실제 프레임 수로 제외합니다.
- 단색 배경에는 `--key '#00ff00' --tolerance 8`을 사용합니다. 각 RGB 값 차이가 8 이하이고 테두리와 연결된 부분을 지웁니다. 캐릭터 안쪽의 같은 색은 남깁니다.
- `--cutoff 16`은 알파 16 미만을 투명하게 합니다. `--despeckle`은 주변 8칸이 투명한 고립 픽셀을 지웁니다. 작은 불꽃도 지워질 수 있어 기본값은 꺼져 있습니다.
- 기본값 `--align keep`은 원래 이동을 보존합니다. `center`는 몸체 중심, `feet`는 아래 10% 영역의 가로 중심과 바닥선을 맞춥니다. 프레임이 잘리지 않도록 캔버스가 커질 수 있습니다. 점프, 날개, 발밑 그림자 등은 미리보기에서 직접 확인하세요.
- `--ms`는 프레임당 시간입니다. GIF는 10ms 단위, 불투명 255색, 알파 128 이상만 표시합니다. 게임에 쓸 원본 품질은 PNG와 무손실 WebP에 유지됩니다.

새 출력 폴더에 개별 PNG, `sheet.webp`, `preview.gif`, `frames.json`을 생성합니다. JSON은 원본 해시와 각 프레임의 원본 경계, 정렬 기준점, 새 시트 내 위치를 기록합니다. `source_box`와 `visible`은 좌·상·우·하 경계(우·하 제외), `rect`는 x·y·너비·높이입니다. 원본과 기존 출력 경로는 보호되며 게임 파일을 자동 교체하지 않습니다.

## 일괄 변환과 수동 검수

Python 3.11 이상에서 아래처럼 실행합니다. 입력 폴더와 출력 폴더는 분리합니다.

```sh
python tools/sprite_batch.py app/assets/vfx-r2 /tmp/effects-check --game play --config assets.json
python -B -m unittest tools.test_sprite_pipeline tools.test_sprite_batch
```

`assets.json` 예시

```json
{
  "required_ids": ["coin", "fire"],
  "defaults": {"kind": "effect"},
  "assets": {
    "kill_coin_pop_full.webp": {"id":"coin", "grid":[4,2], "ms":60},
    "hit_fire_full.webp": {"id":"fire", "grid":[4,2]}
  }
}
```

설정은 선택 사항입니다. 하위 폴더의 PNG·WebP·JPG·GIF·BMP·AVIF를 찾고, 설정이 없으면 파일명과 경로로 분류합니다. 원본은 그대로 두고 번호와 ID로 새 폴더를 만듭니다. 기본 ID는 확장자를 뺀 파일명입니다. 위치별 설정은 입력 폴더 기준 상대 경로로 작성합니다. `grid` 기본값은 `[1,1]`입니다. 2×2, 3×2, 3×3 등 실제 칸 수를 지정하세요. 움직이는 원본은 오버레이로만 받습니다.

| 개별 실행 옵션 | JSON 키 | 적용 방식 |
|---|---|---|
| `--key white --tolerance 5` | `key`, `tolerance` | 테두리와 이어지는 흰 배경 제거, 내부 흰색 보존 |
| `--pixel-grid 2` | `pixel_grid` | 정렬된 칸을 2×2 블록으로 검사하고 최근접 보간으로 맞춤. 수정 프레임 표시 |
| `--outline '#211923'` | `outline` | 외곽 투명 영역에 1픽셀 선 추가 |
| `--size 128 128` | `size` | 비율 유지, 최근접 보간, 남는 공간은 투명하게 처리 |
| `--overlay fx.gif` | `overlay` | 최종 크기에 맞춰 정지 레이어 또는 같은 프레임 수의 애니메이션 합성 |

`index.html`에서 움직임과 경고를 확인합니다. 빈 프레임과 같은 자세가 반복되는 프레임은 의도된 연출일 수 있어 남겨 둡니다. `manifest.json`의 `id_map`, `missing_ids`, `missing_sources`로 중복과 누락을 점검합니다. 원본 바이트가 같은 파일도 표시합니다. 손상된 입력은 `blocked`, 생성된 결과는 `manual_review`입니다.

`--game play`는 원본과 해시가 일치하는 파일과 HTML·CSS·JS·웹 매니페스트에 직접 적힌 경로를 찾습니다. 동적 경로와 내장 데이터는 검출되지 않을 수 있습니다. 내장 데이터는 `audit_play.py`로 대조하고 실제 화면에서 로드와 재생을 확인하세요. 자동 배포는 수행하지 않습니다.
