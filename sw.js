/* Keeps the pages available offline. Online visitors always get the newest version. */
/* After a change to css or js, raise this number and the ?v= number in the pages. */
const CACHE = "english-studies-12";
const FILES = [
  "./",
  "about.html",
  "beginner.html",
  "contact.html",
  "games.html",
  "grammar.html",
  "index.html",
  "level.html",
  "listening.html",
  "privacy.html",
  "reading.html",
  "stories.html",
  "vocabulary.html",
  "manifest.webmanifest",
  "css/style.css",
  "js/data.js",
  "js/main.js",
  "js/newyear.js",
  "js/words.js",
  "assets/fonts/poppins-latin-400-normal.woff2",
  "assets/fonts/poppins-latin-600-normal.woff2",
  "assets/fonts/poppins-latin-700-normal.woff2",
  "assets/img/app-192.png",
  "assets/img/city.webp",
  "assets/img/emblem.webp",
  "assets/img/hero-london.webp",
  "assets/img/icon.png",
  "assets/img/logo.webp",
  "assets/img/mascot-point.png",
  "assets/img/mascot-think.png",
  "assets/img/poster-afraid.webp",
  "assets/img/poster-agree.webp",
  "assets/img/poster-evening.webp",
  "assets/img/poster-fast.webp",
  "assets/img/poster-mistake.webp",
  "assets/img/poster-offline.webp",
  "assets/img/poster-shadow.webp",
  "assets/img/poster-suitcase.webp",
  "assets/img/poster-time.webp",
  "assets/img/read-house.webp",
  "assets/img/story-bus.svg",
  "assets/img/story-cafe.webp",
  "assets/img/story-cake.svg",
  "assets/img/story-classroom.webp",
  "assets/img/story-family.webp",
  "assets/img/story-key.svg",
  "assets/img/story-phone.svg",
  "assets/img/story-piano.svg",
  "assets/img/story-reading.webp"
];
addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => skipWaiting())));
addEventListener("activate", e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => clients.claim())
));
addEventListener("fetch", e => {
  const { request } = e, url = new URL(request.url);
  /* Audio and video go straight to the network: they are large and load in pieces */
  if (request.method !== "GET" || url.origin !== location.origin || /\/(audio|video)\//.test(url.pathname)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const fresh = await fetch(request, { cache: "no-cache" }); /* asks the site if there is a newer file */
      if (fresh.status === 200) e.waitUntil(cache.put(url.origin + url.pathname, fresh.clone()));
      return fresh;
    } catch (err) {
      const saved = await cache.match(url.origin + url.pathname);
      if (saved) return saved;
      if (request.mode === "navigate") return cache.match("./");
      throw err;
    }
  })());
});
