# 그림·이펙트 출처 (play/ 테스트판)

juice.js 가 쓰는 그림: `art/fx/kn/`

| 파일 | 원본 | 만든 사람 | 라이선스 | 받은 곳 |
|---|---|---|---|---|
| smoke-07, smoke-08, smoke-10, star-06, star-07, circle-05 (.webp) | Particle Pack (PNG/smoke_07 등, 128px로 줄이고 밝기→투명도 변환) | Kenney (kenney.nl) | CC0 1.0 | https://opengameart.org/content/particle-pack-80-sprites (원 페이지 https://kenney.nl/assets/particle-pack) |
| sheet-big-hit.webp | Brackeys VFX Bundle `predrawn/big_hit_6x5.png` (빈 칸 빼고 11칸, 128px 한 줄로 재배열) | CodeManu (codemanu.itch.io/vfx-free-pack), Brackeys 재포장 | CC0 (Brackeys 묶음 표기). 원 페이지에 CC-BY 4.0 표기도 섞여 있어 안전하게 이름을 밝혀 둠 | https://brackeysgames.itch.io/brackeys-vfx-bundle |

- CC0 는 출처 표시 의무가 없지만 고마움과 추적을 위해 적어 둠.
- 원본 묶음(zip)과 라이선스 원문은 프로젝트 파일 `asset-library/raw/` 에 보관.

## UI 키트 `art/ui/` (청크 A, 2026-12-13)

| 파일 | 원본 | 만든 사람 | 라이선스 | 기록 |
|---|---|---|---|---|
| kit-*.webp, icon-*.webp (32장) | 팀이 생성 도구로 만든 "Arena UI 키트·보상 아이콘" 원본 (커밋 6cfc77b, 메시지 "Arena UI 키트·보상 아이콘 원본") | 팀 자체 생성 | 자체 제작물 (외부 라이선스 없음) | 생성 모델 이름은 기록에 없음(커밋·브리프 모두 "Arena"까지만 남아 있음). 추측해 적지 않음 |

- 정리: `tools/ui_kit_clean.py` — 가장자리 마젠타 크로마키 번짐 제거, kit-* 아래 테두리의 진홍색 띠를 청동색으로 교체, 1px 반투명 가장자리(AA), 크기 줄임(icon ≤192px, kit ≤512px). 원본은 git 6cfc77b에 그대로 있음.
- 글자가 들어간 그림 없음.

## UI 아이콘·장식 SVG (`ui-icons.js`, `ui-kit.css`의 `--ui-svg-*`/`--ui-i-*`)

- `tools/ui_svg.py`로 이 저장소에서 새로 그린 벡터(외부 소스 없음). 글자 없음. 수정은 ui_svg.py에서 하고 다시 생성.
