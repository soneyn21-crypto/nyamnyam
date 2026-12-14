// 테스트판(play/) 설치용 최소 서비스 워커 — 캐시 없음(항상 최신 파일), 범위 /nyamnyam/play/ 만.
// 다른 앱 캐시·저장소는 건드리지 않음.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
