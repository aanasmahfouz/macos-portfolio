import bear from "~/configs/bear";
import launchpadApps from "~/configs/launchpad";
import { playlist } from "~/configs/music";
import user from "~/configs/user";
import websites from "~/configs/websites";
import { wallpaperSets, type WallpaperSet } from "~/stores/slices/settings";

export interface PreloadOptions {
  activeWallpaper: WallpaperSet;
  dark: boolean;
  appIcons: string[];
  onProgress: (progress: number) => void;
}

interface PreloadTask {
  id: string;
  weight: number;
  run: (reportSubProgress: (fraction: number) => void) => Promise<void>;
}

// Keep decoded Image objects AND in-memory blob: URLs alive so CSS backgroundImage
// and <img> paint 100% of pixels instantaneously from RAM with zero progressive flicker.
const decodedImageCache = new Map<string, HTMLImageElement>();
const resolvedBlobUrls = new Map<string, string>();

export function normalizeAssetUrl(raw: string): string {
  if (!raw) return raw;
  if (/^(https?:|data:|blob:)/i.test(raw)) return raw;
  return raw.startsWith("/") ? raw : `/${raw}`;
}

/**
 * Returns the already-downloaded in-memory blob: URL if preloaded,
 * falling back to the normalized public URL.
 */
export function getResolvedAssetUrl(raw: string): string {
  const norm = normalizeAssetUrl(raw);
  return resolvedBlobUrls.get(norm) ?? norm;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | undefined> {
  return new Promise((resolve) => {
    let settled = false;
    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(undefined);
      }
    }, ms);

    promise
      .then((val) => {
        if (!settled) {
          settled = true;
          window.clearTimeout(timer);
          resolve(val);
        }
      })
      .catch(() => {
        if (!settled) {
          settled = true;
          window.clearTimeout(timer);
          resolve(undefined);
        }
      });
  });
}

function decodeImageElement(src: string, cacheKey: string, timeoutMs = 15000): Promise<void> {
  return withTimeout(
    new Promise<void>((resolve) => {
      const img = new Image();
      img.decoding = "async";

      const finish = () => {
        if (img.naturalWidth > 0) {
          decodedImageCache.set(cacheKey, img);
        }
        resolve();
      };

      img.onload = () => {
        if (typeof img.decode === "function") {
          img.decode().then(finish).catch(finish);
        } else {
          finish();
        }
      };

      img.onerror = () => resolve();
      img.src = src;

      if (img.complete && img.naturalWidth > 0) {
        if (typeof img.decode === "function") {
          img.decode().then(finish).catch(finish);
        } else {
          finish();
        }
      }
    }),
    timeoutMs
  ).then(() => undefined);
}

function loadAndDecodeImage(url: string, timeoutMs = 12000): Promise<void> {
  const normalized = normalizeAssetUrl(url);
  if (!normalized || decodedImageCache.has(normalized)) {
    return Promise.resolve();
  }
  return decodeImageElement(normalized, normalized, timeoutMs);
}

/**
 * Streams an image via fetch into an in-memory Blob + object URL, resetting the
 * inactivity stall timer on every chunk so slow-but-active connections are NEVER
 * cut off mid-image. Once complete, decodes the blob: URL into GPU memory so
 * CSS backgroundImage renders 100% instantaneously with zero progressive scanning.
 */
async function preloadBlobImage(
  url: string,
  report: (fraction: number) => void,
  inactivityTimeoutMs = 20000
): Promise<void> {
  const normalized = normalizeAssetUrl(url);
  if (!normalized) {
    report(1);
    return;
  }
  if (resolvedBlobUrls.has(normalized) && decodedImageCache.has(normalized)) {
    report(1);
    return;
  }

  const controller = new AbortController();
  let stallTimer = window.setTimeout(() => controller.abort(), inactivityTimeoutMs);
  const bumpStallTimer = () => {
    window.clearTimeout(stallTimer);
    stallTimer = window.setTimeout(() => controller.abort(), inactivityTimeoutMs);
  };

  try {
    const res = await fetch(normalized, {
      credentials: "same-origin",
      signal: controller.signal
    });
    bumpStallTimer();

    if (res.ok) {
      const contentType = res.headers.get("content-type") || "image/jpeg";
      const totalBytes = Number(res.headers.get("content-length") || "0");

      if (res.body) {
        const reader = res.body.getReader();
        const chunks: Uint8Array[] = [];
        let received = 0;

        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            bumpStallTimer();
            chunks.push(value);
            received += value.byteLength;
            if (totalBytes > 0) {
              report(Math.min(0.9, (received / totalBytes) * 0.9));
            } else {
              report(Math.min(0.8, 1 - Math.exp(-received / 300_000)));
            }
          }
        }

        window.clearTimeout(stallTimer);
        const blob = new Blob(chunks as BlobPart[], { type: contentType });
        const blobUrl = URL.createObjectURL(blob);
        resolvedBlobUrls.set(normalized, blobUrl);
        await decodeImageElement(blobUrl, normalized, 15000);
        report(1);
        return;
      }

      const blob = await res.blob();
      window.clearTimeout(stallTimer);
      const blobUrl = URL.createObjectURL(blob);
      resolvedBlobUrls.set(normalized, blobUrl);
      await decodeImageElement(blobUrl, normalized, 15000);
      report(1);
      return;
    }
  } catch {
    // Fall back to standard Image element decode if fetch fails
  } finally {
    window.clearTimeout(stallTimer);
  }

  await loadAndDecodeImage(normalized, 15000);
  report(1);
}

async function preloadFetchAsset(url: string, timeoutMs = 10000): Promise<void> {
  const normalized = normalizeAssetUrl(url);
  if (!normalized) return;

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(normalized, {
      credentials: "same-origin",
      signal: controller.signal
    });
    if (res.ok) {
      await res.arrayBuffer();
    }
  } catch {
    // Ignore individual network failures
  } finally {
    window.clearTimeout(timer);
  }
}

function preloadAudioMetadata(url: string, timeoutMs = 4500): Promise<void> {
  const normalized = normalizeAssetUrl(url);
  if (!normalized) return Promise.resolve();

  return withTimeout(
    new Promise<void>((resolve) => {
      const audio = new Audio();
      audio.preload = "metadata";
      const cleanup = () => {
        audio.onloadedmetadata = null;
        audio.oncanplay = null;
        audio.onerror = null;
        resolve();
      };
      audio.onloadedmetadata = cleanup;
      audio.oncanplay = cleanup;
      audio.onerror = cleanup;
      audio.src = normalized;
      audio.load();
    }),
    timeoutMs
  ).then(() => undefined);
}

function waitForWindowLoad(timeoutMs = 10000): Promise<void> {
  if (document.readyState === "complete") return Promise.resolve();
  return withTimeout(
    new Promise<void>((resolve) => {
      window.addEventListener("load", () => resolve(), { once: true });
    }),
    timeoutMs
  ).then(() => undefined);
}

async function runWithConcurrency(
  tasks: PreloadTask[],
  concurrency: number,
  onTaskProgress: (id: string, fraction: number) => void
): Promise<void> {
  let cursor = 0;

  const worker = async () => {
    while (cursor < tasks.length) {
      const idx = cursor++;
      const task = tasks[idx];
      try {
        await task.run((fraction) => onTaskProgress(task.id, fraction));
      } catch {
        // Never allow a single flaky asset to break boot
      } finally {
        onTaskProgress(task.id, 1);
      }
    }
  };

  const count = Math.min(concurrency, tasks.length);
  await Promise.all(Array.from({ length: count }, () => worker()));
}

// Essential weights visible immediately on Lock Screen (fast ~3.9MB total)
const ESSENTIAL_BOOT_FONTS: string[] = [
  '400 14px "Inter"',
  '800 96px "SF Pro Rounded"',
  '600 22px "SF Pro Rounded"'
];

// Secondary weights warmed silently right after boot completes (Inter covers all weights seamlessly)
const SECONDARY_FONTS: string[] = [
  '400 14px "SF Pro Text"',
  '500 14px "SF Pro Text"',
  '600 14px "SF Pro Text"',
  '700 14px "SF Pro Text"',
  '400 18px "SF Pro Display"',
  '500 17px "SF Pro Display"',
  '600 18px "SF Pro Display"',
  '700 18px "SF Pro Display"',
  '400 14px "Avenir Next LT Pro"'
];

export async function preloadAllResources(options: PreloadOptions): Promise<void> {
  const { activeWallpaper, dark, appIcons, onProgress } = options;

  const primaryWallpaperUrl = normalizeAssetUrl(dark ? activeWallpaper.night : activeWallpaper.day);
  const alternateWallpaperUrl = normalizeAssetUrl(dark ? activeWallpaper.day : activeWallpaper.night);
  const avatarUrl = normalizeAssetUrl(user.avatar);

  const uniqueImageUrls = new Set<string>();
  const addImage = (u?: string) => {
    if (!u) return;
    const norm = normalizeAssetUrl(u);
    if (norm !== primaryWallpaperUrl && norm !== alternateWallpaperUrl && norm !== avatarUrl) {
      uniqueImageUrls.add(norm);
    }
  };

  // Core UI media
  addImage("/img/ui/wallpaper-day.jpg");
  playlist.forEach((track) => addImage(track.cover));

  // All Dock & Desktop app icons
  appIcons.forEach((icon) => addImage(icon));

  // All Launchpad project icons
  launchpadApps.forEach((item) => addImage(item.img));

  // All Safari favorite & frequently visited icons
  websites.favorites.sites.forEach((site) => addImage(site.img));
  websites.freq.sites.forEach((site) => addImage(site.img));

  // Local Bear portfolio markdown files
  const localMarkdownUrls = new Set<string>();
  bear.forEach((section) => {
    section.md.forEach((doc) => {
      if (doc.file && !/^https?:/i.test(doc.file)) {
        localMarkdownUrls.add(normalizeAssetUrl(doc.file));
      }
    });
  });

  // Stage 1: Primary wallpaper + avatar FIRST (no bandwidth contention!)
  const stage1Tasks: PreloadTask[] = [
    {
      id: "window-load",
      weight: 4,
      run: () => waitForWindowLoad(10000)
    },
    {
      id: `wallpaper-primary:${primaryWallpaperUrl}`,
      weight: 30,
      run: (report) => preloadBlobImage(primaryWallpaperUrl, report, 20000)
    },
    {
      id: `avatar:${avatarUrl}`,
      weight: 4,
      run: (report) => preloadBlobImage(avatarUrl, report, 15000)
    }
  ];

  // Stage 2: Essential Lock Screen / TopBar fonts + alternate wallpaper + all Dock/UI icons + docs
  const fontSupported = typeof document !== "undefined" && "fonts" in document;
  const fontTasks: PreloadTask[] = fontSupported
    ? ESSENTIAL_BOOT_FONTS.map((spec) => ({
        id: `font:${spec}`,
        weight: 4,
        run: async () => {
          await withTimeout(document.fonts.load(spec, "Anas 12:34"), 15000);
        }
      }))
    : [];

  const stage2AssetTasks: PreloadTask[] = [
    {
      id: `wallpaper-alt:${alternateWallpaperUrl}`,
      weight: 12,
      run: (report) => preloadBlobImage(alternateWallpaperUrl, report, 20000)
    },
    ...Array.from(uniqueImageUrls).map((url) => ({
      id: `img:${url}`,
      weight: url.endsWith(".svg") ? 0.5 : 1.1,
      run: () => loadAndDecodeImage(url, 12000)
    })),
    {
      id: "media:siri2.webm",
      weight: 1.5,
      run: () => preloadFetchAsset("/img/ui/siri2.webm", 8000)
    },
    ...Array.from(localMarkdownUrls).map((url) => ({
      id: `md:${url}`,
      weight: 0.7,
      run: () => preloadFetchAsset(url, 8000)
    })),
    ...(playlist[0]?.audio
      ? [
          {
            id: `audio-meta:${playlist[0].audio}`,
            weight: 1.2,
            run: () => preloadAudioMetadata(playlist[0].audio, 4500)
          }
        ]
      : [])
  ];

  const allTasks = [...stage1Tasks, ...fontTasks, ...stage2AssetTasks];
  const totalWeight = allTasks.reduce((sum, t) => sum + t.weight, 0) || 1;
  const weightById = new Map(allTasks.map((t) => [t.id, t.weight]));
  const progressById = new Map<string, number>();

  let maxReported = 0;
  const reportAggregate = (id: string, fraction: number) => {
    const clamped = Math.max(0, Math.min(1, fraction));
    const prev = progressById.get(id) ?? 0;
    if (clamped <= prev) return;
    progressById.set(id, clamped);

    let completedWeight = 0;
    progressById.forEach((frac, taskId) => {
      completedWeight += (weightById.get(taskId) ?? 0) * frac;
    });

    const pct = Math.min(100, Math.round((completedWeight / totalWeight) * 100));
    if (pct > maxReported) {
      maxReported = pct;
      onProgress(pct);
    }
  };

  // Run Stage 1 FIRST so the primary wallpaper gets 100% of network bandwidth and is
  // guaranteed downloaded & decoded into RAM before anything else competes for bandwidth
  await runWithConcurrency(stage1Tasks, stage1Tasks.length, reportAggregate);

  // Then run Stage 2 (fonts + alternate wallpaper + all icons + docs) in parallel
  await Promise.all([
    runWithConcurrency(fontTasks, 4, reportAggregate).then(() =>
      fontSupported ? withTimeout(document.fonts.ready, 8000) : undefined
    ),
    runWithConcurrency(stage2AssetTasks, 8, reportAggregate)
  ]);

  onProgress(100);
}

/**
 * Silently warms secondary font weights and remaining System Settings wallpapers
 * into in-memory blob: URLs after initial boot completes.
 */
export function warmSecondaryResources(activeWallpaper: WallpaperSet): void {
  const activeDay = normalizeAssetUrl(activeWallpaper.day);
  const activeNight = normalizeAssetUrl(activeWallpaper.night);

  const secondaryWallpapers = new Set<string>();
  wallpaperSets.forEach((set) => {
    const d = normalizeAssetUrl(set.day);
    const n = normalizeAssetUrl(set.night);
    if (d !== activeDay && d !== activeNight) secondaryWallpapers.add(d);
    if (n !== activeDay && n !== activeNight) secondaryWallpapers.add(n);
  });

  const kickOff = () => {
    if (typeof document !== "undefined" && "fonts" in document) {
      SECONDARY_FONTS.forEach((spec) => {
        void withTimeout(document.fonts.load(spec, "Anas"), 15000);
      });
    }

    const list = Array.from(secondaryWallpapers);
    let idx = 0;
    const next = () => {
      if (idx >= list.length) return;
      void preloadBlobImage(list[idx++], () => {}, 20000).finally(() => {
        window.setTimeout(next, 250);
      });
    };
    next();
  };

  const ric = (window as Window & { requestIdleCallback?: (cb: () => void) => number })
    .requestIdleCallback;

  if (typeof ric === "function") {
    ric(kickOff);
  } else {
    window.setTimeout(kickOff, 1000);
  }
}
