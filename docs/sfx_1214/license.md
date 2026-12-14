# Lumina SFX 라이선스 확인 · 2026-12-14

[검토한 LICENSE](https://github.com/LuminaBench/lumina-sfx/blob/81939e56b880532b2cb094954a50c5aa7a2ea302/LICENSE)에는 두 조항이 함께 있다.

* 1부 MIT는 코드와 문서에 적용된다. 코드 사본이나 상당 부분을 배포할 때 저작권·허가 고지를 유지해야 한다. 선택형 HRTF 표는 Apache 2.0이다. 이 게임은 엔진과 표를 배포하지 않는다.
* 2부 Lumina Open Game Audio License 1.0은 레시피와 렌더링·편집된 음향에도 적용된다. “personal or commercial games”에서 편집·레이어링과 유료 배포가 가능하며 실행에 필요한 파일을 포함할 수 있다.
* “No audio attribution or credit screen is required.” 음향 출처 표기는 선택이다.
* “You may not redistribute, rebrand or resell” 조항에 따라 레시피 모음이나 렌더링 모음을 경쟁 효과음 팩·샘플 라이브러리·학습 데이터셋·Agent Skill로 제공할 수 없다. 무료·유료 및 변형본에도 적용된다. 게임 실행용 파일만 포함한다.
* 외부 녹음은 [각 녹음별 조건](https://github.com/LuminaBench/lumina-sfx/blob/81939e56b880532b2cb094954a50c5aa7a2ea302/sources/recordings.json)이 유지된다.

이번 레시피가 직접 참조하는 녹음 모듈 10개를 대조했다. 모두 CC0-1.0이다. 검토 버전의 녹음 목록 전체 443건도 같은 조건이다. Mixkit, Epidemic, Artlist 음원을 추가하지 않았다. 렌더링은 네트워크 서비스 없이 로컬 Node에서 수행했고, 저장소에는 게임에서 쓰는 MP3만 포함했다.
