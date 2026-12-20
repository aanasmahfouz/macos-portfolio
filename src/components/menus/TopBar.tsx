import React, { forwardRef, useEffect, useRef, useState } from "react";
import { format } from "date-fns";
import { AnimatePresence } from "framer-motion";
import type { MacActions } from "~/types";
import { useAudioContext } from "~/context/AudioContext";

interface TopBarItemProps {
  hideOnMobile?: boolean;
  forceHover?: boolean;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  onMouseEnter?: () => void;
}

const TopBarItem = forwardRef(
  (props: TopBarItemProps, ref: React.ForwardedRef<HTMLDivElement>) => {
    const hide = props.hideOnMobile ? "hidden sm:inline-flex" : "inline-flex";
    const bg = props.forceHover
      ? "bg-white/10 dark:bg-white/15"
      : "hover:(bg-white/10 dark:bg-white/15)";

    return (
      <div
        ref={ref}
        className={`hstack space-x-1 h-6 px-1.5 cursor-default rounded ${hide} ${bg} ${
          props.className || ""
        }`}
        style={{
          transition: "background-color 0.15s ease"
        }}
        onClick={props.onClick}
        onMouseEnter={props.onMouseEnter}
      >
        {props.children}
      </div>
    );
  }
);

const CCMIcon = ({ size }: { size: number }) => (
  <svg
    viewBox="0 0 29 29"
    width={size}
    height={size}
    xmlns="http://www.w3.org/2000/svg"
    fill="currentColor"
  >
    <path d="M7.5,13h14a5.5,5.5,0,0,0,0-11H7.5a5.5,5.5,0,0,0,0,11Zm0-9h14a3.5,3.5,0,0,1,0,7H7.5a3.5,3.5,0,0,1,0-7Zm0,6A2.5,2.5,0,1,0,5,7.5,2.5,2.5,0,0,0,7.5,10Zm14,6H7.5a5.5,5.5,0,0,0,0,11h14a5.5,5.5,0,0,0,0-11Zm1.43439,8a2.5,2.5,0,1,1,2.5-2.5A2.5,2.5,0,0,1,22.93439,24Z" />
  </svg>
);

interface TopBarProps extends MacActions {
  title: string;
  setSpotlightBtnRef: (value: React.RefObject<HTMLDivElement>) => void;
  hide: boolean;
  toggleSpotlight: () => void;
  openApp?: (id: string) => void;
  toggleNotificationCenter?: () => void;
  showNotificationCenter?: boolean;
  openAboutMac?: () => void;
}

interface TopBarState {
  date: Date;
  showControlCenter: boolean;
  showWifiMenu: boolean;
  showAppleMenu: boolean;
}

const TopBar = (props: TopBarProps) => {
  const appleBtnRef = useRef<HTMLDivElement>(null);
  const controlCenterBtnRef = useRef<HTMLDivElement>(null);
  const wifiBtnRef = useRef<HTMLDivElement>(null);
  const spotlightBtnRef = useRef<HTMLDivElement>(null);

  const [state, setState] = useState<TopBarState>({
    date: new Date(),
    showControlCenter: false,
    showWifiMenu: false,
    showAppleMenu: false
  });

  const { audioState, controls } = useAudioContext();

  const wifi = useStore((s) => s.wifi);
  const setVolume = useStore((s) => s.setVolume);
  const setBrightness = useStore((s) => s.setBrightness);

  useInterval(() => {
    setState((prev) => ({
      ...prev,
      date: new Date()
    }));
  }, 10000);

  useEffect(() => {
    props.setSpotlightBtnRef(spotlightBtnRef);
  }, [props.setSpotlightBtnRef]);

  const setAudioVolume = (value: number): void => {
    setVolume(value);
    controls.volume(value / 100);
  };

  const setSiteBrightness = (value: number): void => {
    setBrightness(value);
  };

  const toggleControlCenter = (): void => {
    setState((prev) => ({
      ...prev,
      showControlCenter: !prev.showControlCenter,
      showWifiMenu: false,
      showAppleMenu: false
    }));
  };

  const toggleAppleMenu = (): void => {
    setState((prev) => ({
      ...prev,
      showAppleMenu: !prev.showAppleMenu,
      showControlCenter: false,
      showWifiMenu: false
    }));
  };

  const toggleWifiMenu = (): void => {
    setState((prev) => ({
      ...prev,
      showWifiMenu: !prev.showWifiMenu,
      showControlCenter: false,
      showAppleMenu: false
    }));
  };

  const logout = (): void => {
    controls.pause();
    props.setLogin(false);
  };

  const shut = (e: React.MouseEvent<HTMLLIElement>): void => {
    controls.pause();
    props.shutMac(e);
  };

  const restart = (e: React.MouseEvent<HTMLLIElement>): void => {
    controls.pause();
    props.restartMac(e);
  };

  const sleep = (e: React.MouseEvent<HTMLLIElement>): void => {
    controls.pause();
    props.sleepMac(e);
  };

  return (
    <div
      className={`w-full h-7 px-2 fixed top-0 hstack justify-between ${
        props.hide ? "z-0 pointer-events-none" : ""
      } text-sm text-white`}
      style={{
        backdropFilter: "none",
        WebkitBackdropFilter: "none",
        background: "transparent",
        zIndex: props.hide ? 0 : 300,
        textShadow: "0 0.5px 2px rgba(0,0,0,0.25)",
        transition: "opacity 0.3s ease, transform 0.3s ease",
        opacity: props.hide ? 0 : 1,
        transform: props.hide ? "translateY(-100%)" : "translateY(0)",
        fontSize: "13px",
        fontWeight: 400,
        fontFamily: "var(--font-system)"
      }}
    >
      <div className="hstack space-x-1">
        <TopBarItem
          className="px-2"
          forceHover={state.showAppleMenu}
          onClick={toggleAppleMenu}
          ref={appleBtnRef}
        >
          <span className="i-fa6-brands:apple text-sm" aria-label="Apple Menu" />
        </TopBarItem>
        <TopBarItem
          className="font-semibold px-2"
          onMouseEnter={() => {
            if (state.showAppleMenu) toggleAppleMenu();
          }}
        >
          {props.title}
        </TopBarItem>
      </div>

      {/* Apple menu */}
      {state.showAppleMenu && (
        <AppleMenu
          logout={logout}
          shut={shut}
          restart={restart}
          sleep={sleep}
          toggleAppleMenu={toggleAppleMenu}
          openApp={props.openApp}
          openAboutMac={props.openAboutMac}
          btnRef={appleBtnRef}
        />
      )}

      <div className="hstack flex-row justify-end space-x-1.5">
        <TopBarItem hideOnMobile={true}>
          <Battery />
        </TopBarItem>
        <TopBarItem
          hideOnMobile={true}
          forceHover={state.showWifiMenu}
          onClick={toggleWifiMenu}
          ref={wifiBtnRef}
        >
          {wifi ? (
            <img src="/img/icons/sf-icons/wifi.svg" alt="Wi-Fi" style={{ width: "18px", height: "18px", filter: "invert(1)" }} />
          ) : (
            <img src="/img/icons/sf-icons/wifi.svg" alt="Wi-Fi Off" style={{ width: "18px", height: "18px", filter: "invert(1)", opacity: 0.5 }} />
          )}
        </TopBarItem>
        <TopBarItem ref={spotlightBtnRef} onClick={props.toggleSpotlight}>
          <img src="/img/icons/sf-icons/search.svg" alt="Spotlight Search" style={{ width: "17px", height: "17px", filter: "invert(1)" }} />
        </TopBarItem>
        <TopBarItem
          forceHover={state.showControlCenter}
          onClick={toggleControlCenter}
          ref={controlCenterBtnRef}
        >
          <CCMIcon size={16} />
        </TopBarItem>

        {/* Wi-Fi menu */}
        {state.showWifiMenu && (
          <WifiMenu toggleWifiMenu={toggleWifiMenu} btnRef={wifiBtnRef} />
        )}

        {/* Control Center */}
        <AnimatePresence>
          {state.showControlCenter && (
            <ControlCenterMenu
              playing={audioState.playing}
              toggleAudio={controls.toggle}
              setVolume={setAudioVolume}
              setBrightness={setSiteBrightness}
              toggleControlCenter={toggleControlCenter}
              btnRef={controlCenterBtnRef}
            />
          )}
        </AnimatePresence>

        <TopBarItem
          forceHover={props.showNotificationCenter}
          onClick={props.toggleNotificationCenter}
        >
          <span className="font-tabular">{format(state.date, "eee MMM d")}</span>
          <span className="font-tabular">{format(state.date, "h:mm aa")}</span>
        </TopBarItem>
      </div>
    </div>
  );
};

export default TopBar;
