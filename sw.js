/* بصمة للتنمية — Service Worker (واجهة 7)
   - الصفحة نفسها: الشبكة أولاً حتى تصل التحديثات، وعند انقطاع النت آخر نسخة محفوظة.
   - الأيقونات والـ manifest: من الذاكرة أولاً.
   - لا يُحفظ أبداً أي طلب إلى Supabase (بيانات/دخول/ملفات) — الخصوصية أولاً. */
"use strict";
const CACHE = "basma-web-v7";
const SHELL = ["./", "index.html", "manifest.webmanifest",
  "icons/icon-192.png", "icons/icon-512.png",
  "icons/maskable-512.png", "icons/apple-touch-icon.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (e.request.mode === "navigate" || url.pathname.endsWith("/index.html")) {
    e.respondWith(fetch(e.request)
      .then(r => { const cp = r.clone();
        caches.open(CACHE).then(c => c.put("index.html", cp)); return r; })
      .catch(() => caches.match("index.html")));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)
    .then(r => { if (r.ok) { const cp = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, cp)); } return r; })));
});
