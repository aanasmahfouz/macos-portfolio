import { useEffect, useRef, useState } from "react";

interface BootProps {
  restart: boolean;
  sleep: boolean;
  setBooting: (value: boolean | ((prevVar: boolean) => boolean)) => void;
  initialBoot?: boolean;
  progress?: number;
  initialPercent?: number;
  onInitialBootComplete?: () => void;
}

const loadingInterval = 16;
const bootingInterval = 500;
const APPLE_LOGO_PATH =
  "M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8c-18.8-26.9-47.2-41.7-84.7-44.6c-35.5-2.8-74.3 20.7-88.5 20.7c-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2c25.2-.6 43-17.9 75.8-17.9c31.8 0 48.3 17.9 76.4 17.9c48.6-.7 90.4-82.5 102.6-119.3c-65.2-30.7-61.7-90-61.7-91.9m-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5c-24.1 1.4-52 16.4-67.9 34.9c-17.5 19.8-27.8 44.3-25.6 71.9c26.1 2 49.9-11.4 69.5-34.3";

export default function Boot({
  restart,
  sleep,
  setBooting,
  initialBoot = false,
  progress = 0,
  initialPercent = 0,
  onInitialBootComplete
}: BootProps) {
  const [loading, setLoading] = useState<boolean>(initialBoot);
  const [percent, setPercent] = useState<number>(initialBoot ? initialPercent : 0);
  const [showContent, setShowContent] = useState<boolean>(initialBoot);

  const doneTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finishedRef = useRef<boolean>(false);
  const targetProgressRef = useRef<number>(Math.max(initialPercent, progress));
  const currentPercentRef = useRef<number>(initialBoot ? initialPercent : 0);
  const onCompleteRef = useRef(onInitialBootComplete);
  onCompleteRef.current = onInitialBootComplete;

  useEffect(() => {
    if (initialBoot) {
      targetProgressRef.current = Math.max(targetProgressRef.current, progress);
    }
  }, [initialBoot, progress]);

  useEffect(() => {
    if (initialBoot) {
      setShowContent(true);
      return;
    }
    const timer = setTimeout(() => setShowContent(true), 100);
    return () => clearTimeout(timer);
  }, [initialBoot]);

  useEffect(() => {
    if (!initialBoot && restart && !sleep) setLoading(true);
  }, [initialBoot, restart, sleep]);

  useEffect(() => {
    return () => {
      if (doneTimerRef.current) clearTimeout(doneTimerRef.current);
    };
  }, []);

  // Initial real-resource-bound boot bar animation (never runs ahead of real loaded resources)
  useEffect(() => {
    if (!initialBoot) return;

    finishedRef.current = false;
    let rafId = 0;
    let lastTs = performance.now();

    const step = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0.008, (ts - lastTs) / 1000));
      lastTs = ts;

      const target = targetProgressRef.current;
      const cur = currentPercentRef.current;

      if (cur < target) {
        // Smooth Apple boot curve: catches up smoothly without jarring jumps,
        // and still completes cleanly (~0.75s) when everything loads from cache.
        const gap = target - cur;
        const speed = target >= 100 ? Math.max(gap * 5.8, 72) : Math.max(gap * 4.5, 18);
        const next = Math.min(target, cur + speed * dt);
        currentPercentRef.current = next;
        setPercent(next);
      }

      if (target >= 100 && currentPercentRef.current >= 99.7 && !finishedRef.current) {
        finishedRef.current = true;
        currentPercentRef.current = 100;
        setPercent(100);
        doneTimerRef.current = setTimeout(() => {
          onCompleteRef.current?.();
        }, 260);
        return;
      }

      if (!finishedRef.current) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (doneTimerRef.current) {
        clearTimeout(doneTimerRef.current);
        doneTimerRef.current = null;
      }
    };
  }, [initialBoot]);

  // Manual Apple-menu Restart / Boot animation
  useInterval(
    () => {
      if (initialBoot || finishedRef.current) return;
      setPercent((prev) => {
        const next = Math.min(100, prev + 1.2);
        if (next >= 100 && !finishedRef.current) {
          finishedRef.current = true;
          doneTimerRef.current = setTimeout(() => {
            setBooting(false);
            setLoading(false);
          }, bootingInterval);
        }
        return next;
      });
    },
    !initialBoot && loading && !finishedRef.current ? loadingInterval : null
  );

  const handleClick = () => {
    if (initialBoot) return;
    if (sleep) setBooting(false);
    else if (restart || loading) return;
    else setLoading(true);
  };

  const barVisible = initialBoot || loading;

  return (
    <div
      className="size-full bg-black flex flex-col items-center justify-center select-none"
      onClick={handleClick}
      role={barVisible ? "progressbar" : undefined}
      aria-label={barVisible ? "Starting macOS" : undefined}
      aria-valuemin={barVisible ? 0 : undefined}
      aria-valuemax={barVisible ? 100 : undefined}
      aria-valuenow={barVisible ? Math.round(percent) : undefined}
      style={{
        position: "relative",
        backgroundColor: "#000000",
        cursor: initialBoot ? "default" : "pointer"
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transform: showContent ? "translateY(-12px) scale(1)" : "translateY(-12px) scale(0.94)",
          opacity: showContent ? 1 : 0,
          transition: initialBoot ? "none" : "opacity 0.6s ease, transform 0.6s ease"
        }}
      >
        {/* Crisp official Apple logo SVG — matches index.html splash pixel-for-pixel */}
        <svg
          viewBox="0 0 384 512"
          aria-hidden="true"
          style={{
            width: "clamp(68px, 11vw, 88px)",
            height: "auto",
            color: "#ffffff",
            display: "block"
          }}
        >
          <path fill="currentColor" d={APPLE_LOGO_PATH} />
        </svg>

        {/* Authentic macOS boot progress bar */}
        <div
          style={{
            marginTop: "64px",
            width: "min(240px, 56vw)",
            height: "5px",
            borderRadius: "9999px",
            backgroundColor: "rgba(255, 255, 255, 0.22)",
            boxShadow: "inset 0 0 0 0.5px rgba(255, 255, 255, 0.1)",
            overflow: "hidden",
            position: "relative",
            opacity: barVisible ? 1 : 0,
            pointerEvents: "none",
            transition: initialBoot ? "none" : "opacity 0.35s ease"
          }}
        >
          <span
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              bottom: 0,
              width: `${Math.max(0, Math.min(100, percent))}%`,
              borderRadius: "9999px",
              backgroundColor: "#ffffff",
              willChange: "width"
            }}
          />
        </div>
      </div>

      {/* Sleep / Shut down wake prompt */}
      {!initialBoot && !restart && !loading && (
        <div
          className="absolute inset-x-0 text-center"
          style={{
            top: "62%",
            opacity: showContent ? 0.65 : 0,
            transition: "opacity 0.8s ease 0.4s",
            animation: showContent ? "subtlePulse 2s ease-in-out infinite 1.4s" : "none"
          }}
        >
          <span className="text-sm text-gray-300 tracking-wide">
            Click to {sleep ? "wake up" : "boot"}
          </span>
        </div>
      )}
    </div>
  );
}
