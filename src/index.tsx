import React, { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { motion, AnimatePresence } from "framer-motion";
import { useStore } from "~/stores";
import apps from "~/configs/apps";
import Desktop from "~/pages/Desktop";
import Login from "~/pages/Login";
import Boot from "~/pages/Boot";
import Mobile from "~/pages/Mobile";
import { useWindowSize } from "~/hooks/useWindowSize";
import { AudioProvider } from "~/context/AudioContext";
import { getResolvedAssetUrl, preloadAllResources, warmSecondaryResources } from "~/utils/preloader";

import "@unocss/reset/tailwind.css";
import "uno.css";
import "katex/dist/katex.min.css";
import "~/styles/index.css";

// Capture pre-React inline splash progress once so handoff to React Boot is pixel-seamless
function captureInitialSplashPercent(): number {
  if (typeof document === "undefined") return 0;
  const track = document.getElementById("macos-splash-track");
  const fill = document.getElementById("macos-splash-fill");
  if (!track || !fill) return 0;
  const trackWidth = track.getBoundingClientRect().width;
  const fillWidth = fill.getBoundingClientRect().width;
  if (trackWidth <= 0) return 0;
  return Math.max(0, Math.min(12, (fillWidth / trackWidth) * 100));
}

const INITIAL_SPLASH_PERCENT = captureInitialSplashPercent();

// macOS Tahoe transition variants
const loginExitVariants = {
  initial: { opacity: 1, scale: 1, filter: "brightness(1)" },
  exit: {
    opacity: 0,
    scale: 1.05,
    filter: "brightness(4) saturate(0)",
    transition: {
      duration: 0.35,
      ease: [0.4, 0, 0.2, 1]
    }
  }
};

const desktopEnterVariants = {
  initial: { opacity: 0, scale: 0.97, filter: "brightness(2)" },
  animate: {
    opacity: 1,
    scale: 1,
    filter: "none",
    transition: {
      duration: 0.55,
      ease: [0.25, 0.1, 0.25, 1]
    }
  }
};

const bootVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.6 } },
  exit: {
    opacity: 0,
    scale: 1.04,
    filter: "brightness(3)",
    transition: { duration: 0.5, ease: [0.4, 0, 0.6, 1] }
  }
};

export default function App() {
  const [initialBoot, setInitialBoot] = useState<boolean>(true);
  const [bootProgress, setBootProgress] = useState<number>(INITIAL_SPLASH_PERCENT);
  const [assetsReady, setAssetsReady] = useState<boolean>(false);

  const [login, setLogin] = useState<boolean>(false);
  const [showFlash, setShowFlash] = useState<boolean>(false);
  const [booting, setBooting] = useState<boolean>(false);
  const [restart, setRestart] = useState<boolean>(false);
  const [sleep, setSleep] = useState<boolean>(false);

  const { winWidth } = useWindowSize();
  const isMobile = winWidth < 768;

  const dark = useStore((s) => s.dark);
  const getWallpaper = useStore((s) => s.getWallpaper);
  const activeWallpaperSet = useStore((s) => s.activeWallpaperSet);
  const iconStyle = useStore((s) => s.iconStyle);
  const tintWindows = useStore((s) => s.tintWindows);
  const accentColor = useStore((s) => s.accentColor);
  const activeWallpaper = getWallpaper();

  // Remove the inline HTML splash right as React's identical Boot overlay mounts (0px shift)
  useLayoutEffect(() => {
    const splash = document.getElementById("macos-initial-splash");
    if (splash) splash.remove();
  }, []);

  // Preload all real site assets (wallpapers, SF Pro fonts, Dock/Launchpad/Safari icons,
  // avatar, Siri media, markdown docs & audio metadata) tied directly to the macOS boot bar
  useEffect(() => {
    let cancelled = false;

    const appIcons = apps.flatMap((a) =>
      [a.img, a.mobileImg].filter((src): src is string => Boolean(src))
    );

    preloadAllResources({
      activeWallpaper,
      dark,
      appIcons,
      onProgress: (pct) => {
        if (!cancelled) {
          setBootProgress((prev) => Math.max(prev, pct));
        }
      }
    }).then(() => {
      if (!cancelled) {
        setAssetsReady(true);
        setBootProgress(100);
        warmSecondaryResources(activeWallpaper);
      }
    });

    return () => {
      cancelled = true;
    };
    // Intentionally run once on startup using initial persisted appearance state
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleInitialBootComplete = useCallback(() => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setInitialBoot(false);
      });
    });
  }, []);

  // Trigger brief white bloom flash on login -> desktop transition and unmount after completion
  useEffect(() => {
    if (login) {
      setShowFlash(true);
      const t = setTimeout(() => setShowFlash(false), 850);
      return () => clearTimeout(t);
    }
    setShowFlash(false);
  }, [login]);

  // Sync persisted appearance settings to <html>
  useEffect(() => {
    if (dark) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  }, [dark]);

  useEffect(() => {
    document.documentElement.dataset.iconStyle = iconStyle;
  }, [iconStyle]);

  useEffect(() => {
    document.documentElement.dataset.tintWindows = tintWindows ? "on" : "off";
  }, [tintWindows]);

  useEffect(() => {
    document.documentElement.style.setProperty("--accent-primary", accentColor);
  }, [accentColor]);

  const shutMac = (e: React.MouseEvent): void => {
    e.stopPropagation();
    setRestart(false);
    setSleep(false);
    setLogin(false);
    setBooting(true);
  };

  const restartMac = (e: React.MouseEvent): void => {
    e.stopPropagation();
    setRestart(true);
    setSleep(false);
    setLogin(false);
    setBooting(true);
  };

  const sleepMac = (e: React.MouseEvent): void => {
    e.stopPropagation();
    setRestart(false);
    setSleep(true);
    setLogin(false);
    setBooting(true);
  };

  const page = booting ? "boot" : login ? "desktop" : "login";

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", background: "#000000" }}>
      {/* Mount wallpaper & active page only after resources finish preloading so there is zero pop-in */}
      {assetsReady && (
        <>
          {/* Persistent wallpaper — always visible, never absent during transitions */}
          <div
            data-wallpaper={activeWallpaperSet}
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: `url(${getResolvedAssetUrl(dark ? activeWallpaper.night : activeWallpaper.day)})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              zIndex: 0
            }}
          />

          <AnimatePresence mode="popLayout">
            {page === "boot" && (
              <motion.div
                key="boot"
                className="size-full"
                variants={bootVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                style={{ position: "absolute", inset: 0, zIndex: 1 }}
              >
                <Boot restart={restart} sleep={sleep} setBooting={setBooting} />
              </motion.div>
            )}

            {page === "desktop" && (
              <motion.div
                key="desktop"
                className="size-full"
                variants={desktopEnterVariants}
                initial="initial"
                animate="animate"
                style={{ position: "absolute", inset: 0, zIndex: 1 }}
              >
                {isMobile ? (
                  <Mobile
                    setLogin={setLogin}
                    shutMac={shutMac}
                    sleepMac={sleepMac}
                    restartMac={restartMac}
                  />
                ) : (
                  <Desktop
                    setLogin={setLogin}
                    shutMac={shutMac}
                    sleepMac={sleepMac}
                    restartMac={restartMac}
                  />
                )}
              </motion.div>
            )}

            {page === "login" && (
              <motion.div
                key="login"
                className="size-full"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.45 } }}
                exit={loginExitVariants.exit}
                style={{ position: "absolute", inset: 0, zIndex: 1 }}
              >
                <Login
                  setLogin={setLogin}
                  shutMac={shutMac}
                  sleepMac={sleepMac}
                  restartMac={restartMac}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}

      {/* Authentic macOS startup boot screen — tied to real loading of all site resources */}
      <AnimatePresence>
        {initialBoot && (
          <motion.div
            key="initial-boot"
            className="size-full"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{
              opacity: 0,
              transition: { duration: 0.65, ease: [0.4, 0, 0.2, 1] }
            }}
            style={{ position: "fixed", inset: 0, zIndex: 50000 }}
          >
            <Boot
              initialBoot
              restart={false}
              sleep={false}
              setBooting={setBooting}
              progress={bootProgress}
              initialPercent={INITIAL_SPLASH_PERCENT}
              onInitialBootComplete={handleInitialBootComplete}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* White bloom flash — unmounts automatically after fade-out */}
      <AnimatePresence>
        {showFlash && (
          <motion.div
            key="flash"
            style={{
              position: "absolute",
              inset: 0,
              background: "white",
              pointerEvents: "none",
              zIndex: 9999
            }}
            initial={{ opacity: 1 }}
            animate={{ opacity: 0, transition: { duration: 0.8, delay: 0 } }}
            exit={{ opacity: 0 }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

const rootElement = document.getElementById("root") as HTMLElement;
const root = createRoot(rootElement);

root.render(
  <React.StrictMode>
    <AudioProvider>
      <App />
    </AudioProvider>
  </React.StrictMode>
);
