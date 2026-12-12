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
