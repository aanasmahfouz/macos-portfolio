import React, { useState, useRef } from "react";
import { apps } from "~/configs";
import { useStore } from "~/stores";
import { getResolvedAssetUrl } from "~/utils/preloader";
import type { MacActions } from "~/types";
import { AnimatePresence, motion } from "framer-motion";
import StatusBar from "~/components/mobile/StatusBar";
import MobileDock from "~/components/mobile/MobileDock";
import ControlCenterMenu from "~/components/menus/ControlCenterMenu";
import NotificationCenter from "~/components/NotificationCenter";
import { useAudioContext } from "~/context/AudioContext";
import { useWindowSize } from "~/hooks";

export default function Mobile(_props: MacActions) {
  const [activeApp, setActiveApp] = useState<string | null>(null);
  const [showControlCenter, setShowControlCenter] = useState(false);
  const [showNotificationCenter, setShowNotificationCenter] = useState(false);

  const statusBarRightRef = useRef<HTMLDivElement>(null);
  const swipeStartYRef = useRef<number | null>(null);

  const { audioState, controls } = useAudioContext();
  const { winWidth } = useWindowSize();

  const dark = useStore((s) => s.dark);
  const brightness = useStore((s) => s.brightness);
  const getWallpaper = useStore((s) => s.getWallpaper);
  const setVolume = useStore((s) => s.setVolume);
  const setBrightness = useStore((s) => s.setBrightness);

  const setAudioVolume = (value: number): void => {
    setVolume(value);
    controls.volume(value / 100);
  };

  const setSiteBrightness = (value: number): void => {
    setBrightness(value);
  };

  const activeWallpaper = getWallpaper();

  const openApp = (id: string) => {
    const appDef = apps.find((a) => a.id === id);
    if (appDef && !appDef.desktop && appDef.link) {
      window.open(appDef.link, "_blank", "noopener,noreferrer");
      return;
    }
    setActiveApp(id);
  };

  const closeApp = () => {
    setActiveApp(null);
  };

  const bgStyle: React.CSSProperties = {
    backgroundImage: `url(${getResolvedAssetUrl(dark ? activeWallpaper.night : activeWallpaper.day)})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    filter: `brightness(${Math.min(100, brightness * 0.5 + 50)}%)`,
    transition: "filter 0.3s ease"
  };

  const dockApps = ["facetime", "messages", "safari", "music"];

  const activeAppObj = activeApp ? apps.find((a) => a.id === activeApp) : null;

  return (
    <div className="size-full overflow-hidden relative">
      <div className="absolute inset-0 bg-center bg-cover" style={bgStyle} />

      <StatusBar
        isAppOpen={activeApp !== null}
        appTitle={activeAppObj ? (activeAppObj.mobileTitle || activeAppObj.title) : ""}
        rightRef={statusBarRightRef}
        onLeftTap={() => {
          setShowControlCenter(false);
          setShowNotificationCenter((prev) => !prev);
        }}
        onRightTap={() => {
          setShowNotificationCenter(false);
          setShowControlCenter((prev) => !prev);
        }}
        onLeftSwipeDown={() => {
          setShowControlCenter(false);
          setShowNotificationCenter(true);
        }}
        onRightSwipeDown={() => {
          setShowNotificationCenter(false);
          setShowControlCenter(true);
        }}
        swipeStartYRef={swipeStartYRef}
      />

      {/* Control Center */}
      <AnimatePresence>
        {showControlCenter && (
          <ControlCenterMenu
            playing={audioState.playing}
            toggleAudio={controls.toggle}
            setVolume={setAudioVolume}
            setBrightness={setSiteBrightness}
            toggleControlCenter={() => setShowControlCenter(false)}
            btnRef={statusBarRightRef}
          />
        )}
      </AnimatePresence>

      {/* Notification Center */}
      <NotificationCenter
        show={showNotificationCenter}
        onClose={() => setShowNotificationCenter(false)}
      />

      {/* Home Screen (App Grid + Dock) */}
      <AnimatePresence>
        {!activeApp && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 flex flex-col pt-14"
          >
            {/* App Grid */}
            <div className="flex-1 px-5 pt-6">
              <div className="grid grid-cols-4 gap-x-3 gap-y-7">
                {apps
                  .filter(
                    (app) =>
                      app.desktop &&
                      !app.hideOnMobile &&
                      !dockApps.includes(app.id)
                  )
                  .map((app) => {
                    const iconSrc = app.mobileImg || app.img;
                    const normalizedSrc = iconSrc.startsWith("/") ? iconSrc : `/${iconSrc}`;
                    const label = app.mobileTitle || app.title;
                    return (
                      <div
                        key={app.id}
                        className="flex flex-col items-center gap-1.5 cursor-pointer active:opacity-70 transition-opacity"
                        onClick={() => openApp(app.id)}
                      >
                        <img
                          src={normalizedSrc}
                          alt={label}
                          className="w-[60px] h-[60px] object-cover rounded-[14px]"
                        />
                        <span className="text-white text-[11px] font-medium tracking-wide drop-shadow-md text-center whitespace-nowrap overflow-hidden text-ellipsis w-full px-0.5">
                          {label}
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* Dock */}
            <MobileDock openApp={openApp} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active App Window */}
      <AnimatePresence>
        {activeAppObj && (
          <motion.div
            key="activeApp"
            initial={{ y: "100%", opacity: 0.5 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0.5 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="absolute inset-0 z-40 bg-white/85 dark:bg-[#1c1c1e]/85 backdrop-blur-2xl"
          >
            <div className="w-full h-full pt-12 pb-6 relative overflow-hidden flex flex-col">
              <div className="flex-1 overflow-y-auto no-scrollbar relative">
                {React.isValidElement(activeAppObj.content)
                  ? React.cloneElement(activeAppObj.content as React.ReactElement<any>, {
                      width: winWidth
                    })
                  : activeAppObj.content}
              </div>

              {/* Home Indicator line at the bottom to go back */}
              <div
                className="h-6 flex items-end justify-center pb-2 cursor-pointer z-50 bg-gradient-to-t from-white/80 dark:from-black/80 to-transparent flex-shrink-0"
                onClick={closeApp}
              >
                <div className="w-1/3 h-1.5 bg-black dark:bg-white rounded-full opacity-80 hover:opacity-100 transition-opacity" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
