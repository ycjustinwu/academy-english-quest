/* Academy English Quest — Offline-First Two-Tier Service Worker (Phase 1)
 * - Pre-caches Phase 1 essentials immediately on install so Airplane Mode works right away.
 * - Background-warms remaining v1_core assets from schema/assets-manifest.json.
 * - Lazy-caches lazy_season2 assets strictly on demand.
 * - Full HTTP 206 Partial Content Range handling for iOS Safari offline <video>/<audio>.
 */

const CORE_CACHE = "aeq-core-v1.2.1";
const LAZY_CACHE = "aeq-lazy-v1";

const PHASE1_ESSENTIAL_URLS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.json",
  "./packs/v1-sample-10.json",
  "./schema/assets-manifest.json",
  "./assets/img/app-icon.webp",
  "./assets/img/app-icon-192.png",
  "./assets/img/app-icon-512.png",
  "./assets/img/bg-home.webp",
  "./assets/img/bg-battle.webp",
  "./assets/img/bg-library.webp",
  "./assets/img/bg-boss.webp",
  "./assets/img/avatar-ranger.webp",
  "./assets/img/avatar-knight.webp",
  "./assets/img/frame-bronze.webp",
  "./assets/img/house-storm.webp",
  "./assets/img/house-ember.webp",
  "./assets/img/house-aegis.webp",
  "./assets/img/house-cipher.webp",
  "./assets/img/enemy-1-wraith.webp",
  "./assets/img/enemy-2-gargoyle.webp",
  "./assets/img/enemy-3-drake.webp",
  "./assets/img/enemy-4-boss.webp",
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
  "./assets/img/nav-armory.webp",
  "./assets/img/gear-blade.webp",
  "./assets/img/gear-lantern.webp",
  "./assets/img/gear-shield.webp",
  "./assets/img/gear-amulet.webp",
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

async function notifyClients(payload) {
  const clients = await self.clients.matchAll({ includeUncontrolled: true });
  for (const client of clients) {
    client.postMessage(payload);
  }
}

async function cacheInBatches(cache, urls, batchSize = 6, progressTag = "essential") {
  let done = 0;
  const total = urls.length;
  for (let i = 0; i < total; i += batchSize) {
    const slice = urls.slice(i, i + batchSize);
    await Promise.all(
      slice.map(async (url) => {
        try {
          const existing = await cache.match(url, { ignoreSearch: true });
          if (!existing) {
            const resp = await fetch(url, { cache: "no-cache" });
            if (resp && resp.ok) {
              await cache.put(url, resp);
            }
          }
        } catch (_err) {
          // Ignore individual failures during background warming so install stays resilient
        } finally {
          done++;
        }
      })
    );
    await notifyClients({ type: "CACHE_PROGRESS", stage: progressTag, done, total });
  }
}

async function warmRemainingV1Core() {
  try {
    const cache = await caches.open(CORE_CACHE);
    const manifestResp = await cache.match("./schema/assets-manifest.json") || await fetch("./schema/assets-manifest.json");
    if (!manifestResp || !manifestResp.ok) return;
    const manifest = await manifestResp.clone().json();
    const extraUrls = [];
    const seen = new Set(PHASE1_ESSENTIAL_URLS);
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
    await cacheInBatches(cache, extraUrls, 6, "v1_core");
    const keys = await cache.keys();
    await notifyClients({ type: "CACHE_COMPLETE", cachedCount: keys.length });
  } catch (_err) {
    // Offline during background warm is harmless; Phase 1 essentials are already cached
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CORE_CACHE);
      await cacheInBatches(cache, PHASE1_ESSENTIAL_URLS, 6, "essential");
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((n) => n !== CORE_CACHE && n !== LAZY_CACHE)
          .map((n) => caches.delete(n))
      );
      await self.clients.claim();
      const core = await caches.open(CORE_CACHE);
      const keys = await core.keys();
      await notifyClients({ type: "SW_READY", cachedCount: keys.length, essentialCount: PHASE1_ESSENTIAL_URLS.length });
      // Warm remaining v1_core assets silently in background
      warmRemainingV1Core();
    })()
  );
});

self.addEventListener("message", (event) => {
  if (!event.data) return;
  if (event.data.type === "GET_CACHE_STATUS") {
    event.waitUntil(
      (async () => {
        const core = await caches.open(CORE_CACHE);
        const keys = await core.keys();
        await notifyClients({
          type: "CACHE_STATUS",
          cachedCount: keys.length,
          essentialCount: PHASE1_ESSENTIAL_URLS.length
        });
      })()
    );
  } else if (event.data.type === "WARM_ALL_V1") {
    event.waitUntil(
      (async () => {
        const core = await caches.open(CORE_CACHE);
        await cacheInBatches(core, PHASE1_ESSENTIAL_URLS, 6, "essential");
        await warmRemainingV1Core();
      })()
    );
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

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    (async () => {
      // Normalize navigation requests to index.html scoped cleanly for root or GitHub Pages subpaths
      const indexUrl = new URL("./index.html", self.registration.scope).href;
      const core = await caches.open(CORE_CACHE);
      const lazy = await caches.open(LAZY_CACHE);

      let cached =
        (await core.match(req.url, { ignoreSearch: true })) ||
        (req.mode === "navigate" ? await core.match(indexUrl, { ignoreSearch: true }) : null) ||
        (await lazy.match(req.url, { ignoreSearch: true }));

      if (cached) {
        if (req.headers.has("range")) {
          return handleRangeRequest(req, cached);
        }
        return cached;
      }

      // Not in cache: try network, and cache into lazy tier for future offline use
      try {
        // Strip Range header for clean cacheable full fetch if media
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
        if (req.mode === "navigate") {
          const fallback = await core.match("./index.html");
          if (fallback) return fallback;
        }
        return new Response("Offline asset unavailable", { status: 503 });
      }
    })()
  );
});
