// 가로 전용. 세로로 들면 게임을 통째로 눕혀 보여 준다(wide.html 이 index.html 을 돌려서 담는다).
// 돌려 담은 화면은 화면 단위, 팝업, 터치 판정이 모두 가로 기준으로 맞는다.
// 2027-01-02 대표: "세로없애고 무조건 가로로돌리래니까"
//  전에는 켤 때 세로인 경우만 넘겼다. 가로로 켠 뒤 세로로 돌리면 세로 배치가 그대로 나왔다.
//  이제 폰과 태블릿은 처음부터 wide.html 로 열어, 나중에 어느 쪽으로 돌려도 가로 화면이 유지된다.
//  검사 도구(webdriver)와 마우스 PC 는 세로로 켰을 때만 넘긴다(전과 같다).
if (self === top) {
  const touch = !navigator.webdriver && !self.nyamNoWide && (navigator.maxTouchPoints > 0 || matchMedia('(pointer:coarse)').matches); // nyamNoWide: 사람인 척 여는 검사 도구가 바깥 화면에서 바로 보려고 켠다
  if (innerHeight > innerWidth || touch) location.replace('wide.html' + location.search + location.hash);
}
// 눕혀 담긴 안쪽에서 전체 화면을 걸면 브라우저가 안쪽 틀만 똑바로 펴서 세로 배치가 나왔다(대표 화면 2027-01-02).
// 전체 화면은 바깥 문서에 걸어, 안쪽은 눕힌 채로 둔다.
if (self !== top) {
  try {
    const out = top.document, me = document.documentElement, outRoot = out.documentElement;
    if (outRoot.requestFullscreen) {
      me.requestFullscreen = options => outRoot.requestFullscreen(options);
      document.exitFullscreen = () => out.exitFullscreen();
      Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => out.fullscreenElement ? me : null });
      out.addEventListener('fullscreenchange', () => document.dispatchEvent(new Event('fullscreenchange')));
    }
  } catch (_) {}
}
