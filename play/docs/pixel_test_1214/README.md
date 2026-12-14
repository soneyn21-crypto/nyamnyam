# 전투 필드 픽셀 시험

**대표 검토용** · 같은 방향의 세 화면은 하나의 전투를 멈춰 촬영했다. 게임에 적용되는 변경은 없다.

| 화면 | 기존 일러스트 | 픽셀 · 지도 원본 | 픽셀 · 지도 흐림 1px, 채도 90% |
|---|---|---|---|
| 가로 844×390 | [원본](landscape_art.png) | [보정 끔](landscape_pixel.png) | [보정 켬](landscape_soft.png) |
| 세로 390×844 | [원본](portrait_art.png) | [보정 끔](portrait_pixel.png) | [보정 켬](portrait_soft.png) |

![가로 필드, 지도 보정 켬](landscape_soft.png)

### 기존 스킬과 혼합

![기존 연쇄 번개와 픽셀 캐릭터](landscape_mix.png)

잔디와 길의 색은 픽셀 캐릭터와 잘 맞는다. 발밑 그림자가 지면과 이어지고, 보정을 켜면 꽃과 돌길이 덜 튀어 외곽선이 잘 보인다. 일반 적은 자동 변환으로도 구분된다. 세로에서 16칸으로 줄어든 3단계 요리몬은 눈과 무기가 뭉친다. 특히 계란과 파스타의 얼굴, 보스의 눈과 왕관은 손으로 명암을 정리하는 편이 좋다.

### 확인 범위

- 왼쪽부터 friedEgg, roastCarrot, steak, grilledFish, pasta, sushi. 위에서부터 ★1·3·6으로 세 형태를 모두 표시했다. 일반 적은 콩·옥수수·원숭이, 철갑 엘리트는 콩과 기존 표식, 보스는 수확 약탈자다.
- 여섯 종 모두 실제 필드 원화는 evo-hq-r08 시트다. ★6은 3행을 쓴다. highKitchen의 비밀 초상 분기가 없고 summonCine의 대체 그림도 같은 3행을 가리킨다. 전용 공격 포즈가 없는 여섯 종의 필드 공격 중에도 픽셀 그림이 유지되는지 검사했다. 다른 캐릭터의 별도 포즈와 대규모 적 캔버스는 시험 범위 밖이다.
- 촬영 페이지의 필드 스프라이트 23개에만 이미지를 입혔다. 지도 보정은 배경 복사 레이어에만 적용했다. 카드, 뽑기, 도감, 상점, 소환 컷인, UI, 글꼴과 스킬은 원본을 유지한다.
- 아래는 기준 원화 evo-food-r02 4열을 각각 변환한 톤 비교용 확대본이다. 필드에서는 논리 픽셀당 2px, 아래는 5px다.

![계란 당근 스테이크 생선 기준 시트](reference.png)

### 재현

저장소 루트에서 Python 3, Pillow, numpy, scipy, Playwright와 Chromium을 사용한다. 세로 1열 정사각형 3칸이 기본이며 단일 그림에는 `--frames 1`을 쓴다. 색 수는 외곽선을 포함한 시트 공통 상한이다.

```sh
python3 play/tools/pixelize.py play/evo-hq-r08-steak.webp /tmp/steak.png --size 24 --colors 24 --scale 2
python3 -m http.server 17966 --bind 127.0.0.1
# 다른 터미널에서 실행
python3 -B play/qa/pixel_test.py http://127.0.0.1:17966/play/
```
