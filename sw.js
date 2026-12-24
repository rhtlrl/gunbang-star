// 인터넷이 없어도 앱이 열리게 해 주는 파일. 고칠 일은 거의 없어요
const BOX = 'gunbang';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.searchParams.has('t')) return;
  e.respondWith(req.mode === 'navigate' ? page(req) : file(req, url));
});
// 화면: 새 것을 먼저 받아 보고, 4초 안에 안 오면 저장해 둔 것
async function page(req) {
  const box = await caches.open(BOX);
  const fresh = fetch(req.url, { cache: 'no-cache' }).then(async res => { if (res.ok) await box.put('./', res.clone()); return res; });
  const saved = await box.match('./');
  if (!saved) return fresh;
  return Promise.race([fresh, new Promise(ok => setTimeout(() => ok(saved), 4000))]).catch(() => saved);
}
// 나머지 파일: 저장해 둔 것을 바로 쓰고, 뒤에서 새 것을 받아 두었다가 다음에 열 때 씀
async function file(req, url) {
  const box = await caches.open(BOX), saved = await box.match(req);
  const fresh = fetch(req.url, { cache: 'no-cache' }).then(async res => {
    if (res.ok) {
      for (const old of await box.keys()) if (new URL(old.url).pathname === url.pathname && old.url !== req.url) await box.delete(old);
      await box.put(req, res.clone());
    }
    return res;
  });
  if (!saved) return fresh;
  fresh.catch(() => {});
  return saved;
}
