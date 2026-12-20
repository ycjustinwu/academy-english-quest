/* Academy English Quest — v2.0 Fast-Update Offline-First Service Worker
 * Architecture:
 * 1. SHELL_CACHE (aeq-shell-v2.0): Small core app shell (7 files, ~80 KB).
 *    - Installs in <0.5s and activates immediately via skipWaiting() + clients.claim().
 *    - Served Network-First (2.8s timeout) when online so updates appear on the VERY FIRST visit,
 *      with instant cache fallback in Airplane Mode!
 * 2. MEDIA_CACHE (aeq-media-v1): Immutable images, compressed MP4s, and en-GB MP3 audio.
 *    - Persists across app updates so phones NEVER re-download ~16 MB of media on code updates!
 *    - Warmed silently in background after activation; full HTTP 206 Range support for iOS Safari.
 */

const SHELL_CACHE = "aeq-shell-v2.1";
const MEDIA_CACHE = "aeq-media-v1";
const LAZY_CACHE = "aeq-lazy-v1";

const SHELL_URLS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.json",
  "./packs/v1-sample-10.json",
  "./schema/assets-manifest.json"
];

const ESSENTIAL_MEDIA_URLS = [
  "./assets/img/app-icon.webp",
  "./assets/img/app-icon-192.png",
  "./assets/img/app-icon-512.png",
  "./assets/img/bg-home-day.webp",
  "./assets/img/bg-battle-day.webp",
  "./assets/img/bg-library-day.webp",
  "./assets/img/bg-sanctum-day.webp",
  "./assets/img/hero-full-ranger.webp",
  "./assets/img/hero-full-knight.webp",
  "./assets/img/hero-full-weaver.webp",
  "./assets/img/hero-full-sentinel.webp",
  "./assets/img/skill-bolt.webp",
  "./assets/img/skill-spark.webp",
  "./assets/img/skill-nova.webp",
  "./assets/img/skill-shield.webp",
  "./assets/img/skill-phoenix.webp",
  "./assets/img/skill-elixir.webp",
  "./assets/img/skill-echo.webp",
  "./assets/img/skill-sight.webp",
  "./assets/img/skill-bane.webp",
  "./assets/img/bg-home.webp",
  "./assets/img/bg-battle.webp",
  "./assets/img/bg-library.webp",
  "./assets/img/bg-boss.webp",
  "./assets/img/bg-sanctum.webp",
  "./assets/img/map-world.webp",
  "./assets/img/avatar-ranger.webp",
  "./assets/img/avatar-knight.webp",
  "./assets/img/avatar-weaver.webp",
  "./assets/img/avatar-sentinel.webp",
  "./assets/img/frame-bronze.webp",
  "./assets/img/frame-gold.webp",
  "./assets/img/frame-lightning.webp",
  "./assets/img/house-storm.webp",
  "./assets/img/house-ember.webp",
  "./assets/img/house-aegis.webp",
  "./assets/img/house-cipher.webp",
  "./assets/img/enemy-1-wraith.webp",
  "./assets/img/enemy-2-gargoyle.webp",
  "./assets/img/enemy-3-drake.webp",
  "./assets/img/enemy-4-boss.webp",
  "./assets/img/enemy-5-golem.webp",
  "./assets/img/enemy-7-knight.webp",
  "./assets/img/enemy-8-titan.webp",
  "./assets/img/enemy-17-mimic.webp",
  "./assets/img/enemy-18-hound.webp",
  "./assets/img/vfx-slash-cyan.webp",
  "./assets/img/vfx-lightning-strike.webp",
  "./assets/img/vfx-nova-burst.webp",
  "./assets/img/vfx-heal-aura.webp",
  "./assets/img/item-hint-prism.webp",
  "./assets/img/item-audio-crystal.webp",
  "./assets/img/item-potion.webp",
  "./assets/img/icon-hp-crystal.webp",
  "./assets/img/icon-xp-orb.webp",
  "./assets/img/icon-shard.webp",
  "./assets/img/fx-streak.webp",
  "./assets/img/fx-combo.webp",
  "./assets/img/fx-shield-break.webp",
  "./assets/img/icon-mode-vocab.webp",
  "./assets/img/icon-mode-grammar.webp",
  "./assets/img/icon-mode-review.webp",
  "./assets/img/ui-btn-audio.webp",
  "./assets/img/ui-offline-ready.webp",
  "./assets/img/ui-parent-vault.webp",
  "./assets/img/ui-all-clear.webp",
  "./assets/img/ui-tutorial-banner.webp",
  "./assets/img/ui-chest-legendary.webp",
  "./assets/img/ui-card-aura.webp",
  "./assets/img/ui-daily-stamp.webp",
  "./assets/img/ui-locked-monolith.webp",
  "./assets/img/npc-mentor.webp",
  "./assets/img/npc-smith.webp",
  "./assets/img/npc-oracle.webp",
  "./assets/img/nav-armory.webp",
  "./assets/img/gear-blade.webp",
  "./assets/img/gear-lantern.webp",
  "./assets/img/gear-shield.webp",
  "./assets/img/gear-amulet.webp",
  "./assets/img/gear-circlet.webp",
  "./assets/img/gear-cloak.webp",
  "./assets/img/pet-kestrel.webp",
  "./assets/img/pet-finch.webp",
  "./assets/img/pet-tortoise.webp",
  "./assets/img/pet-fox.webp",
  "./assets/img/pet-drakelet.webp",
  "./assets/img/banner-victory.webp",
  "./assets/img/banner-defeat.webp",
  "./assets/img/banner-boss-warning.webp",
  "./assets/img/reward-chest.webp",
  "./assets/img/badge-levelup.webp",
  "./assets/anim/anim-home.mp4",
  "./assets/anim/anim-avatar-ranger.mp4",
  "./assets/anim/anim-avatar-knight.mp4",
  "./assets/anim/anim-npc-mentor.mp4",
  "./assets/anim/anim-boss-warning.mp4",
  "./assets/anim/anim-boss-drake.mp4",
  "./assets/anim/anim-boss-void.mp4",
  "./assets/anim/anim-victory.mp4",
  "./assets/anim/anim-defeat.mp4",
  "./assets/anim/anim-chest-open.mp4",
  "./assets/anim/anim-chest-legendary.mp4",
  "./assets/anim/anim-levelup.mp4",
  "./assets/audio/s1-001-cautious.mp3",
  "./assets/audio/s1-002-vanish.mp3",
  "./assets/audio/s1-003-since.mp3",
  "./assets/audio/s1-004-reluctant.mp3",
  "./assets/audio/s1-005-fragile.mp3",
  "./assets/audio/s1-006-although.mp3",
  "./assets/audio/s1-007-persistent.mp3",
  "./assets/audio/s1-008-courageous.mp3",
  "./assets/audio/s1-009-inevitable.mp3",
  "./assets/audio/s1-010-conditional.mp3"
];

function isShellRequest(req, url) {
  if (req.mode === "navigate") return true;
  const p = url.pathname;
  return (
    p.endsWith("/") ||
    p.endsWith(".html") ||
    p.endsWith(".css") ||
    p.endsWith(".js") ||
    p.endsWith("manifest.json") ||
    p.includes("/packs/") ||
    p.includes("/schema/")
  );
}

async function notifyClients(payload) {
  const clients = await self.clients.matchAll({ includeUncontrolled: true });
  for (const client of clients) {
    client.postMessage(payload);
  }
}

async function getTotalCachedCount() {
  const [s, m] = await Promise.all([caches.open(SHELL_CACHE), caches.open(MEDIA_CACHE)]);
  const [sk, mk] = await Promise.all([s.keys(), m.keys()]);
  return sk.length + mk.length;
}

async function cacheInBatches(cache, urls, batchSize = 6, progressTag = "media", forceRefresh = false) {
  let done = 0;
  const total = urls.length;
  for (let i = 0; i < total; i += batchSize) {
    const slice = urls.slice(i, i + batchSize);
    await Promise.all(
      slice.map(async (url) => {
        try {
          const existing = forceRefresh ? null : await cache.match(url, { ignoreSearch: true });
          if (!existing) {
            const resp = await fetch(url, { cache: "no-cache" });
            if (resp && resp.ok) {
              await cache.put(url, resp);
            }
          }
        } catch (_err) {
          // Offline or individual asset hiccup; keep moving
        } finally {
          done++;
        }
      })
    );
    await notifyClients({ type: "CACHE_PROGRESS", stage: progressTag, done, total });
  }
}

async function warmMediaInBackground() {
  try {
    const media = await caches.open(MEDIA_CACHE);
    await cacheInBatches(media, ESSENTIAL_MEDIA_URLS, 6, "essential", false);

    const shell = await caches.open(SHELL_CACHE);
    const manifestResp =
      (await shell.match("./schema/assets-manifest.json", { ignoreSearch: true })) ||
      (await fetch("./schema/assets-manifest.json"));
    if (manifestResp && manifestResp.ok) {
      const manifest = await manifestResp.clone().json();
      const extraUrls = [];
      const seen = new Set(ESSENTIAL_MEDIA_URLS);
      for (const [cat, items] of Object.entries(manifest.assets || {})) {
        const prefix = cat === "animations" ? "./assets/anim/" : "./assets/img/";
        for (const it of items) {
          if (it.tier === "v1_core") {
            const u = prefix + it.file;
            if (!seen.has(u)) {
              seen.add(u);
              extraUrls.push(u);
            }
          }
        }
      }
      if (extraUrls.length > 0) {
        await cacheInBatches(media, extraUrls, 6, "v1_core", false);
      }
    }

    const totalCount = await getTotalCachedCount();
    await notifyClients({
      type: "CACHE_COMPLETE",
      cachedCount: totalCount,
      essentialCount: SHELL_URLS.length + ESSENTIAL_MEDIA_URLS.length
    });
  } catch (_err) {
    // Harmless when offline
  }
}

/* Fast install: ONLY cache the 7 tiny shell files (~80 KB) so SW updates activate in <0.5s! */
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const shell = await caches.open(SHELL_CACHE);
      await cacheInBatches(shell, SHELL_URLS, 7, "shell", true);
      await self.skipWaiting();
    })()
  );
});

/* Activate: clean up old shell/core caches while preserving immutable MEDIA_CACHE across updates */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((n) => n !== SHELL_CACHE && n !== MEDIA_CACHE && n !== LAZY_CACHE)
          .map((n) => caches.delete(n))
      );
      await self.clients.claim();
      const count = await getTotalCachedCount();
      await notifyClients({
        type: "SW_READY",
        cachedCount: count,
        essentialCount: SHELL_URLS.length + ESSENTIAL_MEDIA_URLS.length
      });
      // Background-warm any missing media without blocking app boot
      warmMediaInBackground();
    })()
  );
});

self.addEventListener("message", (event) => {
  if (!event.data) return;
  if (event.data.type === "GET_CACHE_STATUS") {
    event.waitUntil(
      (async () => {
        const count = await getTotalCachedCount();
        await notifyClients({
          type: "CACHE_STATUS",
          cachedCount: count,
          essentialCount: SHELL_URLS.length + ESSENTIAL_MEDIA_URLS.length
        });
      })()
    );
  } else if (event.data.type === "WARM_ALL_V1") {
    event.waitUntil(
      (async () => {
        const shell = await caches.open(SHELL_CACHE);
        await cacheInBatches(shell, SHELL_URLS, 7, "shell", true);
        await warmMediaInBackground();
      })()
    );
  } else if (event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

function guessContentType(pathname, fallback) {
  if (fallback) return fallback;
  if (pathname.endsWith(".mp3")) return "audio/mpeg";
  if (pathname.endsWith(".mp4")) return "video/mp4";
  if (pathname.endsWith(".webp")) return "image/webp";
  if (pathname.endsWith(".png")) return "image/png";
  if (pathname.endsWith(".json")) return "application/json";
  return "application/octet-stream";
}

async function handleRangeRequest(request, cachedResponse) {
  const rangeHeader = request.headers.get("range");
  const buf = await cachedResponse.arrayBuffer();
  const total = buf.byteLength;
  const match = /bytes=(\d*)-(\d*)/.exec(rangeHeader || "");
  if (!match) {
    return new Response(buf, {
      status: 200,
      headers: {
        "Content-Type": guessContentType(new URL(request.url).pathname, cachedResponse.headers.get("Content-Type")),
        "Content-Length": String(total),
        "Accept-Ranges": "bytes"
      }
    });
  }
  const start = match[1] ? parseInt(match[1], 10) : 0;
  const end = match[2] ? Math.min(parseInt(match[2], 10), total - 1) : total - 1;
  if (isNaN(start) || isNaN(end) || start > end || start >= total) {
    return new Response(null, {
      status: 416,
      headers: { "Content-Range": `bytes */${total}` }
    });
  }
  const sliced = buf.slice(start, end + 1);
  const contentType = guessContentType(new URL(request.url).pathname, cachedResponse.headers.get("Content-Type"));
  return new Response(sliced, {
    status: 206,
    statusText: "Partial Content",
    headers: {
      "Content-Type": contentType,
      "Content-Range": `bytes ${start}-${end}/${total}`,
      "Content-Length": String(sliced.byteLength),
      "Accept-Ranges": "bytes"
    }
  });
}

async function fetchWithTimeout(req, ms = 2800) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(req, { cache: "no-cache", signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // 1. App Shell (HTML / CSS / JS / JSON): Network-First with fast timeout -> Instant Offline Cache Fallback
  if (isShellRequest(req, url)) {
    event.respondWith(
      (async () => {
        const shell = await caches.open(SHELL_CACHE);
        const indexUrl = new URL("./index.html", self.registration.scope).href;
        try {
          const netResp = await fetchWithTimeout(req, 2800);
          if (netResp && netResp.ok && netResp.status === 200) {
            await shell.put(req.mode === "navigate" ? indexUrl : req.url, netResp.clone());
            return netResp;
          }
        } catch (_offlineOrSlow) {
          // Fall back to cached shell immediately
        }
        const cached =
          (await shell.match(req.url, { ignoreSearch: true })) ||
          (req.mode === "navigate" ? await shell.match(indexUrl, { ignoreSearch: true }) : null);
        return cached || new Response("Offline app shell unavailable", { status: 503 });
      })()
    );
    return;
  }

  // 2. Media Assets (.webp / .png / .mp4 / .mp3): Cache-First + full HTTP 206 Range Support for iOS Safari
  event.respondWith(
    (async () => {
      const media = await caches.open(MEDIA_CACHE);
      const lazy = await caches.open(LAZY_CACHE);

      let cached =
        (await media.match(req.url, { ignoreSearch: true })) ||
        (await lazy.match(req.url, { ignoreSearch: true }));

      if (cached) {
        if (req.headers.has("range")) {
          return handleRangeRequest(req, cached);
        }
        return cached;
      }

      try {
        const netReq = req.headers.has("range") ? new Request(req.url, { method: "GET" }) : req;
        const netResp = await fetch(netReq);
        if (netResp && netResp.ok && netResp.status === 200) {
          await lazy.put(netReq, netResp.clone());
          if (req.headers.has("range")) {
            return handleRangeRequest(req, netResp);
          }
        }
        return netResp;
      } catch (_err) {
        return new Response("Offline media unavailable", { status: 503 });
      }
    })()
  );
});
