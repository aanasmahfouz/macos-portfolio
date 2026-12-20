import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useAnimationFrame,
  type MotionValue
} from "framer-motion";

// Hover effect inspired by macOS Dock magnification

const useDockHoverAnimation = (
  mouseX: MotionValue<number | null>,
  ref: React.RefObject<HTMLElement>,
  dockSize: number,
  dockMag: number
) => {
  const safeMag = Math.max(1, dockMag);
  const distanceLimit = dockSize * 6;
  // Strictly monotonic input range regardless of dockMag
  const distanceInput = [
    -distanceLimit,
    -distanceLimit * 0.6,
    -distanceLimit * 0.3,
    0,
    distanceLimit * 0.3,
    distanceLimit * 0.6,
    distanceLimit
  ];
  const extra = dockSize * (safeMag - 1);
  const widthOutput = [
    dockSize,
    dockSize + extra * 0.25,
    dockSize + extra * 0.6,
    dockSize + extra,
    dockSize + extra * 0.6,
    dockSize + extra * 0.25,
    dockSize
  ];
  const beyondTheDistanceLimit = distanceLimit + 1;

  const distance = useMotionValue(beyondTheDistanceLimit);
  const widthPX = useSpring(useTransform(distance, distanceInput, widthOutput), {
    stiffness: 1700,
    damping: 90
  });

  const width = useTransform(widthPX, (w) => `${w / 16}rem`);

  useAnimationFrame(() => {
    const el = ref.current;
    const mouseXVal = mouseX.get();
    if (el && mouseXVal !== null) {
      const rect = el.getBoundingClientRect();
      const imgCenterX = rect.left + rect.width / 2;
      const distanceDelta = mouseXVal - imgCenterX;
      distance.set(distanceDelta);
      return;
    }
    if (distance.get() !== beyondTheDistanceLimit) {
      distance.set(beyondTheDistanceLimit);
    }
  });

  return { width, widthPX };
};

interface DockItemProps {
  id: string;
  title: string;
  img: string;
  mouseX: MotionValue<number | null>;
  desktop: boolean;
  openApp: (id: string) => void;
  isOpen: boolean;
  link?: string;
  dockSize: number;
  dockMag: number;
  isBouncing?: boolean;
}

export default function DockItem({
  id,
  title,
  img,
  mouseX,
  desktop,
  openApp,
  isOpen,
  link,
  dockSize,
  dockMag,
  isBouncing
}: DockItemProps) {
  const imgRef = useRef<HTMLElement>(null);
  const { width } = useDockHoverAnimation(mouseX, imgRef, dockSize, dockMag);
  const { winWidth } = useWindowSize();

  const [isReceiving, setIsReceiving] = useState(false);
  const wasOpen = useRef(isOpen);

  useEffect(() => {
    const previouslyOpen = wasOpen.current;
    wasOpen.current = isOpen;
    if (previouslyOpen && !isOpen) {
      setIsReceiving(true);
      const timer = setTimeout(() => setIsReceiving(false), 350);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const isPortfolio = img.includes("launchpad/");

  const content = isPortfolio ? (
    <motion.div
      ref={imgRef as any}
      style={
        winWidth < 640
          ? {
              width: dockSize,
              height: dockSize,
              borderRadius: "22.5%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#121216",
              boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.1), 0 4px 6px rgba(0,0,0,0.2)",
              overflow: "hidden"
            }
          : {
              width,
              height: width,
              borderRadius: "22.5%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              willChange: "width, height",
              backgroundColor: "#121216",
              boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.1), 0 4px 6px rgba(0,0,0,0.2)",
              overflow: "hidden"
            }
      }
    >
      <img
        src={img}
        alt={title}
        title={title}
        className="w-full h-full object-cover"
        draggable={false}
      />
    </motion.div>
  ) : (
    <motion.img
      ref={imgRef as React.RefObject<HTMLImageElement>}
      src={img}
      alt={title}
      title={title}
      draggable={false}
      style={
        winWidth < 640
          ? { width: dockSize, height: dockSize, borderRadius: "22.5%", objectFit: "cover" }
          : { width, height: width, borderRadius: "22.5%", objectFit: "cover", willChange: "width, height" }
      }
    />
  );

  return (
    <li
      id={`dock-${id}`}
      onClick={(e) => {
        if (desktop || id === "launchpad") {
          const rect = e.currentTarget.getBoundingClientRect();
          const originX = rect.left + rect.width / 2;
          const originY = rect.top + rect.height / 2;
          document.documentElement.style.setProperty("--launch-origin-x", `${originX}px`);
          document.documentElement.style.setProperty("--launch-origin-y", `${originY}px`);
          openApp(id);
        }
      }}
      className={`relative flex flex-col justify-end mb-1 ${isBouncing ? "dock-bounce" : ""} ${
        isReceiving ? "dock-receive" : ""
      }`}
      style={{
        transition: isBouncing ? "none" : undefined
      }}
    >
      <p
        className="tooltip absolute left-1/2 -translate-x-1/2 w-max rounded-md px-3 py-1 text-sm text-c-black"
        style={{
          top: "calc(-100% - 10px)",
          fontSize: "12px",
          fontWeight: 500,
          letterSpacing: "0.2px"
        }}
      >
        {title}
      </p>

      {link ? (
        <a href={link} target="_blank" rel="noopener noreferrer">
          {content}
        </a>
      ) : (
        content
      )}

      {/* Shadow beneath icon */}
      <div
        aria-hidden
        style={{
          width: "60%",
          height: 4,
          margin: "1px auto 0",
          borderRadius: "50%",
          background: "radial-gradient(ellipse, rgba(0,0,0,0.28) 0%, transparent 80%)",
          filter: "blur(2px)",
          pointerEvents: "none"
        }}
      />
      {/* Open indicator dot with pulse */}
      <motion.div
        animate={isOpen ? { scale: [1, 1.5, 1], opacity: [0.85, 1, 0.85] } : { scale: 0, opacity: 0 }}
        transition={isOpen ? { duration: 2, repeat: Infinity, ease: "easeInOut" } : { duration: 0.15 }}
        style={{
          width: 4,
          height: 4,
          margin: "1px auto 0",
          borderRadius: "50%",
          backgroundColor: "rgba(255,255,255,0.9)",
          boxShadow: "0 0 6px rgba(255,255,255,0.5)"
        }}
      />
    </li>
  );
}
