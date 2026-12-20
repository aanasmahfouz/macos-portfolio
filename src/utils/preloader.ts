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

// Retain decoded Image objects in memory so the browser keeps GPU textures warm
const decodedImageCache = new Map<string, HTMLImageElement>();

function normalizeUrl(raw: string): string {
  if (!raw) return raw;
  if (/^(https?:|data:|blob:)/i.test(raw)) return raw;
  return raw.startsWith("/") ? raw : `/${raw}`;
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

function loadAndDecodeImage(url: string, timeoutMs = 10000): Promise<void> {
  const normalized = normalizeUrl(url);
  if (!normalized || decodedImageCache.has(normalized)) {
    return Promise.resolve();
  }

  return withTimeout(
    new Promise<void>((resolve) => {
      const img = new Image();
      img.decoding = "async";

      const done = () => {
        if (img.naturalWidth > 0) {
          decodedImageCache.set(normalized, img);
        }
        resolve();
      };

      img.onload = () => {
        if (typeof img.decode === "function") {
          img.decode().then(done).catch(done);
        } else {
          done();
        }
      };

      img.onerror = () => resolve();
      img.src = normalized;

      if (img.complete && img.naturalWidth > 0) {
        if (typeof img.decode === "function") {
          img.decode().then(done).catch(done);
        } else {
          done();
        }
      }
    }),
    timeoutMs
  ).then(() => undefined);
}

/**
 * Streams large images (wallpapers) via fetch so the macOS boot bar advances
 * continuously with real downloaded bytes, then decodes the cached image into memory.
 */
async function preloadStreamedImage(
  url: string,
  report: (fraction: number) => void,
  timeoutMs = 15000
): Promise<void> {
  const normalized = normalizeUrl(url);
  if (!normalized || decodedImageCache.has(normalized)) {
    report(1);
    return;
  }

  const controller = new AbortController();
  const abortTimer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(normalized, {
      credentials: "same-origin",
      signal: controller.signal
    });

    if (res.ok && res.body) {
      const totalBytes = Number(res.headers.get("content-length") || "0");
      const reader = res.body.getReader();
      let received = 0;

      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          received += value.byteLength;
          if (totalBytes > 0) {
            report(Math.min(0.88, (received / totalBytes) * 0.88));
          } else {
            // Unknown content-length fallback curve up to 0.75
            report(Math.min(0.75, 1 - Math.exp(-received / 900_000)));
          }
        }
      }
    }
  } catch {
    // Fall through to standard Image load (still safe & cached if available)
  } finally {
    window.clearTimeout(abortTimer);
  }

  await loadAndDecodeImage(normalized, Math.max(4000, timeoutMs - 2000));
  report(1);
}

async function preloadFetchAsset(url: string, timeoutMs = 8000): Promise<void> {
  const normalized = normalizeUrl(url);
  if (!normalized) return;

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(normalized, {
      credentials: "same-origin",
      signal: controller.signal
    });
    if (res.ok) {
      // Drain body so the browser commits the full response into HTTP cache
      await res.arrayBuffer();
    }
  } catch {
    // Ignore individual network failures
  } finally {
    window.clearTimeout(timer);
  }
}

function preloadAudioMetadata(url: string, timeoutMs = 4500): Promise<void> {
  const normalized = normalizeUrl(url);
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

function waitForWindowLoad(timeoutMs = 8000): Promise<void> {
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
        // Never allow a single asset failure to break boot
      } finally {
        onTaskProgress(task.id, 1);
      }
    }
  };

  const count = Math.min(concurrency, tasks.length);
  await Promise.all(Array.from({ length: count }, () => worker()));
}

const CRITICAL_FONTS: string[] = [
  '800 96px "SF Pro Rounded"',
  '600 22px "SF Pro Rounded"',
  '400 14px "SF Pro Text"',
  '500 14px "SF Pro Text"',
  '600 14px "SF Pro Text"',
  '700 14px "SF Pro Text"',
  '400 18px "SF Pro Display"',
  '500 18px "SF Pro Display"',
  '600 18px "SF Pro Display"',
  '700 18px "SF Pro Display"',
  '400 14px "Inter"',
  '600 14px "Inter"',
  '400 14px "Avenir Next LT Pro"'
];

export async function preloadAllResources(options: PreloadOptions): Promise<void> {
  const { activeWallpaper, dark, appIcons, onProgress } = options;

  const primaryWallpaperUrl = normalizeUrl(dark ? activeWallpaper.night : activeWallpaper.day);
  const alternateWallpaperUrl = normalizeUrl(dark ? activeWallpaper.day : activeWallpaper.night);

  const uniqueImageUrls = new Set<string>();
  const addImage = (u?: string) => {
    if (!u) return;
    const norm = normalizeUrl(u);
    if (norm !== primaryWallpaperUrl && norm !== alternateWallpaperUrl) {
      uniqueImageUrls.add(norm);
    }
  };

  // Core UI identity & media
  addImage(user.avatar);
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
        localMarkdownUrls.add(normalizeUrl(doc.file));
      }
    });
  });

  // High-priority tasks (run immediately in parallel first)
  const priorityTasks: PreloadTask[] = [
    {
      id: "window-load",
      weight: 4,
      run: async () => {
        await waitForWindowLoad(8000);
      }
    },
    {
      id: `wallpaper-primary:${primaryWallpaperUrl}`,
      weight: 22,
      run: (report) => preloadStreamedImage(primaryWallpaperUrl, report, 16000)
    },
    {
      id: `wallpaper-alt:${alternateWallpaperUrl}`,
      weight: 14,
      run: (report) => preloadStreamedImage(alternateWallpaperUrl, report, 14000)
    }
  ];

  // Font loading tasks (guarantee SF Pro / Inter / Avenir are rendered before reveal)
  const fontSupported = typeof document !== "undefined" && "fonts" in document;
  const fontTasks: PreloadTask[] = fontSupported
    ? CRITICAL_FONTS.map((spec) => ({
        id: `font:${spec}`,
        weight: 2.2,
        run: async () => {
          await withTimeout(document.fonts.load(spec, "Anas 12:34"), 8000);
        }
      }))
    : [];

  // Standard visual & content tasks (batched concurrency)
  const standardTasks: PreloadTask[] = [
    ...Array.from(uniqueImageUrls).map((url) => ({
      id: `img:${url}`,
      weight: url.endsWith(".svg") ? 0.6 : 1.4,
      run: () => loadAndDecodeImage(url, 8000)
    })),
    {
      id: "media:siri2.webm",
      weight: 2,
      run: () => preloadFetchAsset("/img/ui/siri2.webm", 6000)
    },
    ...Array.from(localMarkdownUrls).map((url) => ({
      id: `md:${url}`,
      weight: 0.8,
      run: () => preloadFetchAsset(url, 6000)
    })),
    ...(playlist[0]?.audio
      ? [
          {
            id: `audio-meta:${playlist[0].audio}`,
            weight: 1.5,
            run: () => preloadAudioMetadata(playlist[0].audio, 4500)
          }
        ]
      : [])
  ];

  const allTasks = [...priorityTasks, ...fontTasks, ...standardTasks];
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

  // Global hard-cap safeguard so extreme network issues never trap the user
  await withTimeout(
    Promise.all([
      runWithConcurrency(priorityTasks, priorityTasks.length, reportAggregate),
      runWithConcurrency(fontTasks, 6, reportAggregate).then(() =>
        fontSupported ? withTimeout(document.fonts.ready, 5000) : undefined
      ),
      runWithConcurrency(standardTasks, 8, reportAggregate)
    ]),
    24000
  );

  onProgress(100);
}

/**
 * Silently preloads the remaining System Settings wallpaper themes in the
 * background after initial boot finishes so theme switching feels instant.
 */
export function warmSecondaryWallpapers(activeWallpaper: WallpaperSet): void {
  const activeDay = normalizeUrl(activeWallpaper.day);
  const activeNight = normalizeUrl(activeWallpaper.night);

  const secondaryUrls = new Set<string>();
  wallpaperSets.forEach((set) => {
    const d = normalizeUrl(set.day);
    const n = normalizeUrl(set.night);
    if (d !== activeDay && d !== activeNight) secondaryUrls.add(d);
    if (n !== activeDay && n !== activeNight) secondaryUrls.add(n);
  });

  const kickOff = () => {
    const list = Array.from(secondaryUrls);
    let idx = 0;
    const next = () => {
      if (idx >= list.length) return;
      loadAndDecodeImage(list[idx++], 15000).finally(() => {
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
    window.setTimeout(kickOff, 1200);
  }
}
