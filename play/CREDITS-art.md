# 그림·이펙트 출처 (play/ 테스트판)

juice.js 가 쓰는 그림: `art/fx/kn/`

| 파일 | 원본 | 만든 사람 | 라이선스 | 받은 곳 |
|---|---|---|---|---|
| smoke-07, smoke-08, smoke-10, star-06, star-07, circle-05 (.webp) | Particle Pack (PNG/smoke_07 등, 128px로 줄이고 밝기→투명도 변환) | Kenney (kenney.nl) | CC0 1.0 | https://opengameart.org/content/particle-pack-80-sprites (원 페이지 https://kenney.nl/assets/particle-pack) |
| sheet-big-hit.webp | Brackeys VFX Bundle `predrawn/big_hit_6x5.png` (빈 칸 빼고 11칸, 128px 한 줄로 재배열) | CodeManu (codemanu.itch.io/vfx-free-pack), Brackeys 재포장 | CC0 (Brackeys 묶음 표기). 원 페이지에 CC-BY 4.0 표기도 섞여 있어 안전하게 이름을 밝혀 둠 | https://brackeysgames.itch.io/brackeys-vfx-bundle |

- CC0 는 출처 표시 의무가 없지만 고마움과 추적을 위해 적어 둠.
- 원본 묶음(zip)과 라이선스 원문은 프로젝트 파일 `asset-library/raw/` 에 보관.

## 재료 아이콘 4종 (pantry-icons.webp 72~75번 칸, 2026-12-13)

| 파일 | 재료 | 만든 방법 |
|---|---|---|
| art/food/arena/raw30.webp | 딸기 | Arena(arena.ai) Direct Chat, 모델 **gpt-image-2.6-flare (medium)** (OpenAI) |
| art/food/arena/raw71.webp | 한라봉 | 〃 (한 장에 4종 같이 생성 후 잘라냄) |
| art/food/arena/raw72.webp | 포도 | 〃 |
| art/food/arena/raw73.webp | 허브 | 〃 |

- 그림체 맞추기: 기존 pantry-icons.webp 8칸(버터·기름·양배추·가지·마늘·밀가루·트러플·김)을 참고 그림으로 첨부.
- 배경 제거: 흰 바탕·검은 바탕 두 번 찍어 차이로 투명도 계산(320px 원본 저장), 시트에는 116px 맞춤으로 넣음(tools/pantry_icons_add.py).
- 이용 조건(2026-12-13 확인):
  - Arena 이용약관(help.arena.ai/articles/5629909088-terms-of-use, 2026-12-10 개정): 결과물 소유권은 사용자(§3.2). 단 §1 "개인 또는 내부 업무 용도로만", §5(i) 결과물(Output)을 판매·배포 등 **상업적으로 이용하려면 Arena 허락 필요**. → 유료 출시 전 Arena 쪽 허락을 받거나, 같은 그림을 모델 회사 직접 서비스(OpenAI 등)에서 다시 뽑아 교체해야 함. Arena로 만든 다른 그림(조커 딜러, 무기, 요리몬 등)도 같은 문제.
  - OpenAI 이용약관: 결과물 권리를 사용자에게 넘김(직접 OpenAI 서비스로 만든 경우).
