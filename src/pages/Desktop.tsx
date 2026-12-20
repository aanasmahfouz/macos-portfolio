import React, { useCallback, useEffect, useState } from "react";
import ContactWidget from "~/components/ContactWidget";
import { apps } from "~/configs";
import { minMarginY, isFullScreen } from "~/utils";
import { getResolvedAssetUrl } from "~/utils/preloader";
import type { MacActions } from "~/types";
import DynamicIsland from "~/components/DynamicIsland";
import NotificationCenter from "~/components/NotificationCenter";
import AboutThisMacModal from "~/components/AboutThisMacModal";
import CalendarWidget from "~/components/widgets/CalendarWidget";
import WeatherWidget from "~/components/widgets/WeatherWidget";
import ContextMenu from "~/components/menus/ContextMenu";
import { AnimatePresence } from "framer-motion";

interface DesktopState {
  showApps: { [key: string]: boolean };
  appsZ: { [key: string]: number };
  maxApps: { [key: string]: boolean };
  minApps: { [key: string]: boolean };
  maxZ: number;
  showLaunchpad: boolean;
  currentTitle: string;
  hideDockAndTopbar: boolean;
  spotlight: boolean;
  showNotificationCenter: boolean;
}

function buildInitialState(): Pick<DesktopState, "showApps" | "appsZ" | "maxApps" | "minApps"> {
  const showApps: { [key: string]: boolean } = {};
  const appsZ: { [key: string]: number } = {};
  const maxApps: { [key: string]: boolean } = {};
  const minApps: { [key: string]: boolean } = {};
  apps.forEach((app) => {
    showApps[app.id] = !!app.show;
    appsZ[app.id] = 2;
    maxApps[app.id] = false;
    minApps[app.id] = false;
  });
  return { showApps, appsZ, maxApps, minApps };
}

const INITIAL = buildInitialState();
const INITIAL_TITLE = apps.find((a) => a.show)?.title ?? "Finder";

export default function Desktop(props: MacActions) {
  const [state, setState] = useState<DesktopState>({
    ...INITIAL,
    maxZ: 2,
    showLaunchpad: false,
    currentTitle: INITIAL_TITLE,
    hideDockAndTopbar: false,
    spotlight: false,
    showNotificationCenter: false
  });

  const [spotlightBtnRef, setSpotlightBtnRef] =
    useState<React.RefObject<HTMLDivElement> | null>(null);
  const [showAboutMac, setShowAboutMac] = useState(false);

  const dark = useStore((s) => s.dark);
  const brightness = useStore((s) => s.brightness);
  const getWallpaper = useStore((s) => s.getWallpaper);
  const activeWallpaperSet = useStore((s) => s.activeWallpaperSet);

  const activeWallpaper = getWallpaper();

  const toggleLaunchpad = useCallback((target: boolean): void => {
    setState((prev) => ({ ...prev, showLaunchpad: target }));
  }, []);

  const toggleSpotlight = useCallback((): void => {
    setState((prev) => ({ ...prev, spotlight: !prev.spotlight }));
  }, []);

  const toggleNotificationCenter = useCallback((): void => {
    setState((prev) => ({ ...prev, showNotificationCenter: !prev.showNotificationCenter }));
  }, []);

  const setAppMax = useCallback((id: string, target?: boolean): void => {
    setState((prev) => {
      const nextTarget = target === undefined ? !prev.maxApps[id] : target;
      const maxApps = { ...prev.maxApps, [id]: nextTarget };
      const anyMax = Object.entries(maxApps).some(([appId, isMax]) => isMax && prev.showApps[appId]);
      return { ...prev, maxApps, hideDockAndTopbar: anyMax };
    });
  }, []);

  const minimizeApp = useCallback((id: string): void => {
    setState((prev) => {
      const minApps = { ...prev.minApps, [id]: true };
      const nextTop = apps
        .filter((a) => a.desktop && prev.showApps[a.id] && !minApps[a.id] && a.id !== "siri")
        .sort((a, b) => (prev.appsZ[b.id] ?? 0) - (prev.appsZ[a.id] ?? 0))[0];
      return {
        ...prev,
        minApps,
        currentTitle: nextTop?.title ?? "Finder"
      };
    });
  }, []);

  const closeApp = useCallback((id: string): void => {
    setState((prev) => {
      const showApps = { ...prev.showApps, [id]: false };
      const maxApps = { ...prev.maxApps, [id]: false };
      const minApps = { ...prev.minApps, [id]: false };
      const anyMax = Object.entries(maxApps).some(([appId, isMax]) => isMax && showApps[appId]);
      const nextTop = apps
        .filter((a) => a.desktop && showApps[a.id] && !minApps[a.id] && a.id !== "siri")
        .sort((a, b) => (prev.appsZ[b.id] ?? 0) - (prev.appsZ[a.id] ?? 0))[0];
      return {
        ...prev,
        showApps,
        maxApps,
        minApps,
        hideDockAndTopbar: anyMax,
        currentTitle: nextTop?.title ?? "Finder"
      };
    });
  }, []);

  const openApp = useCallback((id: string): void => {
    const appDef = apps.find((a) => a.id === id);
    if (!appDef) return;

    if (!appDef.desktop && appDef.link) {
      window.open(appDef.link, "_blank", "noopener,noreferrer");
      return;
    }

    setState((prev) => {
      const maxZ = prev.maxZ + 1;
      return {
        ...prev,
        showApps: { ...prev.showApps, [id]: true },
        appsZ: { ...prev.appsZ, [id]: maxZ },
        minApps: { ...prev.minApps, [id]: false },
        maxZ,
        currentTitle: appDef.title
      };
    });
  }, []);

  // Listen for cross-component events and global keyboard shortcuts
  useEffect(() => {
    const handleOpenSafari = () => {
      toggleLaunchpad(false);
      openApp("safari");
    };
    const handleOpenLaunchpad = () => toggleLaunchpad(true);
    const handleSiriOpenApp = (e: Event) => {
      const id = (e as CustomEvent<{ id?: string }>).detail?.id;
      if (id) openApp(id);
    };
    const handleSiriCloseApp = (e: Event) => {
      const id = (e as CustomEvent<{ id?: string }>).detail?.id;
      if (id) closeApp(id);
    };
    const handleFullscreenChange = () => {
      useStore.getState().setFullScreenState(isFullScreen());
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const isCmdOrCtrl = e.metaKey || e.ctrlKey;
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      // Spotlight: Cmd/Ctrl + Space
      if (isCmdOrCtrl && e.code === "Space") {
        e.preventDefault();
        toggleSpotlight();
        return;
      }

      // Full screen: F11 (don't hijack Cmd/Ctrl+F when typing)
      if (e.key === "F11") {
        e.preventDefault();
        useStore.getState().toggleFullScreen(!isFullScreen());
        return;
      }

      if (isTyping) return;

      // Brightness Down: F1
      if (e.key === "F1") {
        e.preventDefault();
        const currentBrightness = useStore.getState().brightness;
        useStore.getState().setBrightness(Math.max(currentBrightness - 10, 1));
      }

      // Brightness Up: F2
      if (e.key === "F2") {
        e.preventDefault();
        const currentBrightness = useStore.getState().brightness;
        useStore.getState().setBrightness(Math.min(currentBrightness + 10, 100));
      }
    };

    window.addEventListener("launchpad:openSafari", handleOpenSafari);
    window.addEventListener("siri:openLaunchpad", handleOpenLaunchpad);
    window.addEventListener("siri:openApp", handleSiriOpenApp);
    window.addEventListener("siri:closeApp", handleSiriCloseApp);
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      window.removeEventListener("launchpad:openSafari", handleOpenSafari);
      window.removeEventListener("siri:openLaunchpad", handleOpenLaunchpad);
      window.removeEventListener("siri:openApp", handleSiriOpenApp);
      window.removeEventListener("siri:closeApp", handleSiriCloseApp);
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, [openApp, closeApp, toggleLaunchpad, toggleSpotlight]);

  const renderAppWindows = () => {
    return apps.map((app) => {
      if (!app.desktop) return null;

      if (app.id === "siri" && state.showApps[app.id]) {
        return (
          <div
            key={`desktop-app-${app.id}`}
            className="fixed top-8 right-4 z-[250] drop-shadow-2xl flex items-start justify-end pointer-events-auto"
          >
            {React.isValidElement(app.content)
              ? React.cloneElement(app.content as React.ReactElement<any>, {
                  closeSiri: () => closeApp("siri")
                })
              : app.content}
          </div>
        );
      }

      if (!app.content) return null;

      const windowProps = {
        id: app.id,
        title: app.title,
        width: app.width,
        height: app.height,
        minWidth: app.minWidth,
        minHeight: app.minHeight,
        aspectRatio: app.aspectRatio,
        x: app.x,
        y: app.y,
        z: state.appsZ[app.id] ?? 2,
        max: state.maxApps[app.id] ?? false,
        min: state.minApps[app.id] ?? false,
        titlebar: app.titlebar,
        close: closeApp,
        setMax: setAppMax,
        setMin: minimizeApp,
        focus: openApp
      };

      return (
        <AnimatePresence key={`desktop-app-${app.id}`}>
          {state.showApps[app.id] && (
            <AppWindow key={`win-${app.id}`} {...windowProps}>
              {app.content}
            </AppWindow>
          )}
        </AnimatePresence>
      );
    });
  };

  const bgStyle: React.CSSProperties = {
    backgroundImage: `url(${getResolvedAssetUrl(dark ? activeWallpaper.night : activeWallpaper.day)})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    filter: `brightness(${Math.min(100, brightness * 0.5 + 50)}%)`,
    transition: "filter 0.3s ease"
  };

  const [contextMenu, setContextMenu] = useState({ show: false, x: 0, y: 0 });

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setContextMenu({ show: true, x: e.clientX, y: e.clientY });
  };

  return (
    <div
      className="size-full overflow-hidden relative"
      onContextMenu={handleContextMenu}
    >
      {/* Wallpaper layer — filter applied here so position:fixed children stay viewport-anchored */}
      <div
        data-wallpaper={activeWallpaperSet}
        className="absolute inset-0 bg-center bg-cover"
        style={bgStyle}
      />

      {/* Top Menu Bar */}
      <TopBar
        title={state.currentTitle}
        setLogin={props.setLogin}
        shutMac={props.shutMac}
        sleepMac={props.sleepMac}
        restartMac={props.restartMac}
        toggleSpotlight={toggleSpotlight}
        hide={state.hideDockAndTopbar}
        setSpotlightBtnRef={setSpotlightBtnRef}
        openApp={openApp}
        toggleNotificationCenter={toggleNotificationCenter}
        showNotificationCenter={state.showNotificationCenter}
        openAboutMac={() => setShowAboutMac(true)}
      />

      {/* Dynamic Island */}
      <DynamicIsland currentApp={state.currentTitle} />

      {/* Desktop-pinned widgets — top-left, sits beneath windows */}
      <div
        style={{
          position: "fixed",
          top: 48,
          left: 16,
          zIndex: 10,
          display: "flex",
          flexDirection: "row",
          gap: 16,
          pointerEvents: "none"
        }}
      >
        <div style={{ pointerEvents: "auto" }}>
          <CalendarWidget compact={false} />
        </div>
        <div style={{ pointerEvents: "auto" }}>
          <WeatherWidget compact={false} />
        </div>
      </div>

      {/* Desktop App Windows */}
      <div className="window-bound absolute" style={{ top: minMarginY, zIndex: 20, pointerEvents: "none" }}>
        {renderAppWindows()}
      </div>

      {/* About This Mac modal */}
      <AboutThisMacModal
        show={showAboutMac}
        onClose={() => setShowAboutMac(false)}
        onMoreInfo={() => {
          setShowAboutMac(false);
          openApp("system-settings");
        }}
      />

      {/* Spotlight */}
      {state.spotlight && (
        <Spotlight
          openApp={openApp}
          toggleLaunchpad={toggleLaunchpad}
          toggleSpotlight={toggleSpotlight}
          btnRef={spotlightBtnRef as React.RefObject<HTMLDivElement>}
        />
      )}

      {/* Launchpad */}
      <Launchpad show={state.showLaunchpad} toggleLaunchpad={toggleLaunchpad} />

      {/* Notification Center */}
      <NotificationCenter
        show={state.showNotificationCenter}
        onClose={toggleNotificationCenter}
      />

      {/* Floating Quick-Contact Widget (bottom-right) */}
      <ContactWidget
        openMessages={() => openApp("messages")}
        hide={state.hideDockAndTopbar}
      />

      {/* Dock */}
      <Dock
        open={openApp}
        showApps={state.showApps}
        showLaunchpad={state.showLaunchpad}
        toggleLaunchpad={toggleLaunchpad}
        hide={state.hideDockAndTopbar}
      />

      {/* Context Menu */}
      <ContextMenu
        x={contextMenu.x}
        y={contextMenu.y}
        show={contextMenu.show}
        onClose={() => setContextMenu((prev) => ({ ...prev, show: false }))}
        openApp={openApp}
      />
    </div>
  );
}
