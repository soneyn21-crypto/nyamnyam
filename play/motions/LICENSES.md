# 전투 모션 출처

Quaternius [Universal Animation Library](https://quaternius.com/packs/universalanimationlibrary.html) 및 [Universal Animation Library 2](https://quaternius.itch.io/)의 공개 Standard 클립을 사용했다. 두 자료 모두 [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/)로 상업적 이용 및 변형이 가능하다. 원본 모델, 리그, 텍스처는 배포하지 않는다. 게임 안의 그림과 소품은 기존 play 리소스다.

공개 GLB 사본은 [tilakpatell/tilakverse-assets의 고정 리비전](https://github.com/tilakpatell/tilakverse-assets/tree/85064399bbdacc0e8cc50807179490314bc4ff1c/quaternius)에 있다. 각 폴더의 License.txt와 사용한 파일은 다음과 같다.

| 출처 | 파일 및 SHA-256 |
| --- | --- |
| [UAL1 이용 조건](https://github.com/tilakpatell/tilakverse-assets/blob/85064399bbdacc0e8cc50807179490314bc4ff1c/quaternius/universal-animation-library/License.txt) | universal-animation-library/Unreal-Godot/UAL1.glb · d1cb4537efa4c06a953ca951e5935062f88c2580ac68e45045592d587bddb43d |
| [UAL2 이용 조건](https://github.com/tilakpatell/tilakverse-assets/blob/85064399bbdacc0e8cc50807179490314bc4ff1c/quaternius/universal-animation-library-2/License.txt) | universal-animation-library-2/Unreal-Godot/UAL2.glb · ad3ae049c7d3d4846133b59dba6218fdabebe05d3aec646caef6665f6c540684 |

| 적용 | UAL1 | UAL2 |
| --- | --- | --- |
| 쌍검 | | Sword_Regular_A, Sword_Regular_B, Sword_Regular_C |
| 한손검 | | Sword_Regular_B, Sword_Regular_A, Sword_Dash |
| 대검·둔기 | | Sword_Heavy_Combo, TreeChopping_Loop |
| 창 | Punch_Cross, Punch_Jab | Sword_Dash |
| 활·화기 | Pistol_Shoot | OverhandThrow |
| 마법 | Spell_Simple_Enter + Spell_Simple_Shoot | OverhandThrow |
| 두 발 | Walk_Loop, Walk_Formal_Loop | |
| 네 발 | Jog_Fwd_Loop, Sprint_Loop | |
| 슬라임 | Jump_Land + Jump_Start | NinjaJump_Land + NinjaJump_Start |
| 날개 | Swim_Fwd_Loop, Swim_Idle_Loop | |
| 무거운 보스 | | Walk_Carry_Loop, Zombie_Walk_Fwd_Loop |
| 공통 피격 | Hit_Chest, Hit_Head | Hit_Knockback |
| 미사용 사망 자료 | Death01의 두 구간 | |

## 재생성

Python 3과 NumPy, SciPy를 설치한 환경에서 play 디렉터리 기준으로 실행한다.

```sh
base=https://raw.githubusercontent.com/tilakpatell/tilakverse-assets/85064399bbdacc0e8cc50807179490314bc4ff1c/quaternius
curl -fL "$base/universal-animation-library/Unreal-Godot/UAL1.glb" -o /tmp/UAL1.glb
curl -fL "$base/universal-animation-library-2/Unreal-Godot/UAL2.glb" -o /tmp/UAL2.glb
python3 tools/extract_motion.py /tmp/UAL1.glb /tmp/UAL2.glb > motions/curves.json
```

GLB의 로컬 회전은 구면 선형 보간하고 상위 관절의 행렬을 곱해 월드 좌표를 복원한다. 초당 24회 골반 높이, 척추 기울기, 양 어깨 회전, 팔의 각도, 손의 깊이와 발 간격을 읽는다. keys의 열 순서는 전진 거리(%), 상승 거리(%), 회전각(도), 신축량, 기울기(도), 소품 각도(도)다. 타격 프레임은 손이 가장 빠르거나 멀리 뻗은 구간에서 선택했다. 한 장의 그림에 맞게 진폭을 조정하고 공격 대기시간과 이동 거리에 맞춰 재생한다. 원본 시간과 화면상의 재생 시간이 다르다.

네 발은 사람의 달리기에서 추출한 상체 기울기를, 날개는 수영 중 손의 높이를, 슬라임은 착지와 도약의 골반 높이를 이용한다. 창은 돌진과 펀치의 전진 거리, 활은 발사와 던지기의 반동을 사용한다. Death01은 변환 결과에만 보관한다. 09:48 정정 이후 사망은 [제자리 점멸과 페이드](../docs/kill_timing_1214.md)를 사용한다. 스파크와 궤적은 게임의 별도 시각 효과다.
