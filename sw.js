/* StudywithMinYeol PWA Service Worker — Safe Static Shell Cache & Versioned Updates */
const SWM_CACHE = 'sm-v52';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './manifest.webmanifest',
  './icon.svg',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './css/swm-daisy.css',
  './js/swm-store.js',
  './js/swm-charts.js',
  './js/swm-shell.js',
  './js/swm-importer.js',
  './js/swm-dashboard.js',
  './js/swm-vocab-fc.js',
  './js/swm-vocab-enrich.js',
  './js/swm-word-family.js',
  './js/swm-tts.js',
  './js/swm-vocab-hub.js',
  './js/swm-reading-annotations.js',
  './js/swm-reading-questions.js',
  './js/swm-reading.js',
  './js/swm-pathways-curriculum.js',
  './js/swm-chatgpt-pack.js',
  './js/swm-question-bank.js',
  './js/swm-sb-exercises.js',
  './js/swm-sb-listening-reading.js',
  './js/swm-ielts-exercises.js',
  './js/swm-ielts-practice.js',
  './js/swm-centers.js',
  './js/swm-footwear-data.js',
  './js/swm-footwear.js',
  './js/swm-dictation.js',
  './js/swm-notebook.js',
  './js/swm-blog.js',
  './js/swm-blog-ielts-notes.js',
  './js/swm-blog-paraphrases-100.js',
  './js/swm-blog-writing-templates.js',
  './js/swm-blog-rednote-series.js',
  './js/swm-ielts-knowledge-pack.js',
  './js/swm-pathways-data.js',
  './js/swm-pathways-vocab-full.js',
  './js/swm-samples.js',
  './images/blog-100-paraphrases.svg',
  './images/blog-writing-task2-templates.svg',
  './images/blog-writing-logic-ideas.svg',
  './images/blog-writing-structures.svg',
  './images/blog-adv-disadv-clock.svg',
  './images/blog-task1-co2.svg',
  './images/blog-task1-islands.svg',
  './images/footwear-diagram-1.png',
  './images/footwear-diagram-2.png',
  './images/footwear-diagram-3.png',
  './js/swm-ielts-tracker.js',
  './js/swm-journal-analytics.js',
  './js/swm-firebase-config.js',
  './js/swm-sync-core.js',
  './js/swm-firebase-sync.js',
  './js/swm-pwa.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(SWM_CACHE)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== SWM_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);

  // Never intercept non-GET requests or third-party/API requests (Google Sheets, YouTube, Dictionary)
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;

  // Never cache requests carrying query parameters (e.g., Share Sheet or API params)
  if (url.search) {
    event.respondWith(
      fetch(req).catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Network-first for HTML/JS/CSS so updates arrive immediately when online, with full offline fallback
  event.respondWith(
    fetch(req)
      .then(res => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(SWM_CACHE).then(cache => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(m => m || caches.match('./index.html')))
  );
});
