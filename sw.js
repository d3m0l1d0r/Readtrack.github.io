const name = "rt-shell-1";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches.open(name).then((c) => c.addAll(["/", "/assets/public-motion.js"])),
  ),
);
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (
    url.origin !== location.origin ||
    e.request.method !== "GET" ||
    !["/", "/index.html", "/leitura.html", "/assets/public-motion.js"].includes(
      url.pathname,
    )
  )
    return;
  const key = url.pathname.startsWith("/assets/") ? url.pathname : "/";
  e.respondWith(
    (async () => {
      const c = await caches.open(name);
      try {
        const response = await fetch(e.request);
        if (response.ok) {
          await c.put(key, response.clone());
          return response;
        }
      } catch {}
      return (await c.match(key)) || Response.error();
    })(),
  );
});
