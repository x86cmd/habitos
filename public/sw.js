// Rede primeiro, cache quando estiver sem internet.
const CACHE = "habitos-v2";
const FILES = ["manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png"];

async function precache() {
  const cache = await caches.open(CACHE);
  const page = await fetch("./", { cache: "no-cache" });
  const html = await page.clone().text();
  await cache.put("./", page);
  // O nome do bundle muda a cada build, então é lido da própria página.
  const scripts = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((match) => match[1]);
  await cache.addAll([...FILES, ...scripts]);
}

async function cleanUp() {
  const keys = await caches.keys();
  const old = keys.filter((key) => key.startsWith("habitos-") && key !== CACHE);
  await Promise.all(old.map((key) => caches.delete(key)));
  await self.clients.claim();
}

async function networkFirst(event) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(event.request);
    if (response.ok) event.waitUntil(cache.put(event.request, response.clone()));
    return response;
  } catch {
    return (await cache.match(event.request, { ignoreSearch: true })) ?? Response.error();
  }
}

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(precache());
});
self.addEventListener("activate", (event) => event.waitUntil(cleanUp()));
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  if (new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(networkFirst(event));
});
