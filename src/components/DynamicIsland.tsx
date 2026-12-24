import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAudioContext } from "~/context/AudioContext";

type IslandState = "idle" | "compact" | "expanded";
type NotifType = "generic" | "music" | "appLaunch" | "timer";

interface IslandNotif {
  message: string;
  type: NotifType;
  timerEnd?: number;
}

interface DynamicIslandProps {
  currentApp?: string;
}

const VALID_TYPES: NotifType[] = ["generic", "music", "appLaunch", "timer"];

const formatTime = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const safe = Math.floor(seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

export default function DynamicIsland(_props: DynamicIslandProps) {
  const [state, setState] = useState<IslandState>("idle");
  const [isHovered, setIsHovered] = useState(false);
  const [isBarHovered, setIsBarHovered] = useState(false);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [scrubTime, setScrubTime] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [interactionTick, setInteractionTick] = useState(0);
  const [notification, setNotification] = useState<IslandNotif | null>(null);
  const [timerDisplay, setTimerDisplay] = useState("");

  const collapseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const notifDismissRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const isScrubbingRef = useRef(false);
  const lastScrubEndRef = useRef(0);

  const { audio, audioState, controls, currentTrack, prevTrack, nextTrack } = useAudioContext();

  // Keep currentTime & duration in sync with the real audio element
  useEffect(() => {
    if (!audio) return;

    const syncFromAudio = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
      if (!isScrubbingRef.current) {
        setCurrentTime(Number.isFinite(audio.currentTime) ? audio.currentTime : 0);
      }
    };

    syncFromAudio();
    audio.addEventListener("timeupdate", syncFromAudio);
    audio.addEventListener("loadedmetadata", syncFromAudio);
    audio.addEventListener("durationchange", syncFromAudio);
    audio.addEventListener("canplay", syncFromAudio);
    audio.addEventListener("seeked", syncFromAudio);

    return () => {
      audio.removeEventListener("timeupdate", syncFromAudio);
      audio.removeEventListener("loadedmetadata", syncFromAudio);
      audio.removeEventListener("durationchange", syncFromAudio);
      audio.removeEventListener("canplay", syncFromAudio);
      audio.removeEventListener("seeked", syncFromAudio);
    };
  }, [audio, currentTrack.id]);

  // Auto-collapse after expand — paused while hovering or scrubbing
  useEffect(() => {
    if (collapseTimeoutRef.current) clearTimeout(collapseTimeoutRef.current);
    if (
      state === "expanded" &&
      !isHovered &&
      !isScrubbing &&
      notification?.type !== "timer"
    ) {
      collapseTimeoutRef.current = setTimeout(() => {
        setState("compact");
      }, 6000);
    }
    return () => {
      if (collapseTimeoutRef.current) clearTimeout(collapseTimeoutRef.current);
    };
  }, [state, notification, isHovered, isScrubbing, interactionTick]);

  // Timer countdown display
  useEffect(() => {
    if (notification?.type === "timer" && notification.timerEnd) {
      const update = () => {
        const remaining = Math.max(0, notification.timerEnd! - Date.now());
        const m = Math.floor(remaining / 60000);
        const s = Math.floor((remaining % 60000) / 1000);
        setTimerDisplay(`${m}:${s.toString().padStart(2, "0")}`);
        if (remaining === 0 && timerRef.current) {
          clearInterval(timerRef.current);
        }
      };
      update();
      timerRef.current = setInterval(update, 1000);
      return () => {
        if (timerRef.current) clearInterval(timerRef.current);
      };
    }
  }, [notification]);

  // Listen for notifications
  useEffect(() => {
    const handleNotification = (e: Event) => {
      const detail = (e as CustomEvent).detail || {};
      const type: NotifType = VALID_TYPES.includes(detail.type) ? detail.type : "generic";
      const durationSec = typeof detail.duration === "number" ? detail.duration : 60;
      const timerEnd = type === "timer" ? Date.now() + durationSec * 1000 : undefined;

      if (notifDismissRef.current) clearTimeout(notifDismissRef.current);

      setNotification({ message: detail.message || "New notification", type, timerEnd });
      setState("expanded");

      const dismissMs = type === "timer" ? (durationSec + 2) * 1000 : 4000;
      notifDismissRef.current = setTimeout(() => {
        setNotification(null);
        setState("idle");
      }, dismissMs);
    };

    window.addEventListener("island:notify", handleNotification);
    return () => {
      window.removeEventListener("island:notify", handleNotification);
      if (notifDismissRef.current) clearTimeout(notifDismissRef.current);
    };
  }, []);

  const getEffectiveDuration = useCallback((): number => {
    if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
      return audio.duration;
    }
    return duration;
  }, [audio, duration]);

  const computeTimeFromClientX = useCallback(
    (clientX: number): number | null => {
      const bar = progressBarRef.current;
      const total = getEffectiveDuration();
      if (!bar || total <= 0) return null;
      const rect = bar.getBoundingClientRect();
      if (rect.width <= 0) return null;
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      return ratio * total;
    },
    [getEffectiveDuration]
  );

  const commitSeek = useCallback(
    (targetTime: number) => {
      const total = getEffectiveDuration();
      if (!audio || total <= 0) return;
      const clamped = Math.max(0, Math.min(total, targetTime));
      audio.currentTime = clamped;
      setCurrentTime(clamped);
      setInteractionTick((t) => t + 1);
    },
    [audio, getEffectiveDuration]
  );

  const handleScrubPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.preventDefault();
    const target = computeTimeFromClientX(e.clientX);
    if (target === null) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    isScrubbingRef.current = true;
    setIsScrubbing(true);
    setScrubTime(target);
    commitSeek(target);
  };

  const handleScrubPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbingRef.current) return;
    e.stopPropagation();
    const target = computeTimeFromClientX(e.clientX);
    if (target !== null) {
      setScrubTime(target);
      commitSeek(target);
    }
  };

  const handleScrubPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbingRef.current) return;
    e.stopPropagation();
    const target = computeTimeFromClientX(e.clientX);
    if (target !== null) {
      commitSeek(target);
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    isScrubbingRef.current = false;
    lastScrubEndRef.current = Date.now();
    setIsScrubbing(false);
    setScrubTime(null);
  };

  const handleScrubKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const total = getEffectiveDuration();
    if (total <= 0) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      e.stopPropagation();
      commitSeek(currentTime + 5);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      e.stopPropagation();
      commitSeek(currentTime - 5);
    } else if (e.key === "Home") {
      e.preventDefault();
      e.stopPropagation();
      commitSeek(0);
    } else if (e.key === "End") {
      e.preventDefault();
      e.stopPropagation();
      commitSeek(total);
    }
  };

  const handleClick = () => {
    // Prevent accidental collapse immediately after releasing a scrub drag
    if (Date.now() - lastScrubEndRef.current < 250) return;
    if (state === "idle" || state === "compact") {
      setState("expanded");
    } else {
      setState("idle");
    }
  };

  const getWidth = () => {
    if (state === "expanded") return Math.min(400, (typeof window !== "undefined" ? window.innerWidth : 420) - 24);
    if (state === "compact" || isHovered) return 180;
    return 126;
  };

  const notifIcon = () => {
    if (!notification) return null;
    const icons: Record<NotifType, string> = {
      generic: "i-ph:bell",
      music: "i-ph:music-notes",
      appLaunch: "i-ph:arrow-square-out",
      timer: "i-ph:timer"
    };
    const colors: Record<NotifType, string> = {
      generic: "linear-gradient(135deg, var(--accent-blue), var(--accent-purple))",
      music: "linear-gradient(135deg, var(--accent-pink), var(--accent-orange))",
      appLaunch: "linear-gradient(135deg, var(--accent-green), var(--accent-blue))",
      timer: "linear-gradient(135deg, var(--accent-orange), var(--accent-red))"
    };
    return { icon: icons[notification.type], color: colors[notification.type] };
  };

  const handlePrevTrack = (e: React.MouseEvent) => {
    e.stopPropagation();
    prevTrack();
    setCurrentTime(0);
    setInteractionTick((t) => t + 1);
  };

  const handleNextTrack = (e: React.MouseEvent) => {
    e.stopPropagation();
    nextTrack();
    setCurrentTime(0);
    setInteractionTick((t) => t + 1);
  };

  const handleTogglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    void Promise.resolve(controls.toggle(!audioState.playing)).catch(() => {});
    setInteractionTick((t) => t + 1);
  };

  const displayTime = isScrubbing && scrubTime !== null ? scrubTime : currentTime;
  const totalDuration = getEffectiveDuration();
  const progressRatio = totalDuration > 0 ? Math.max(0, Math.min(1, displayTime / totalDuration)) : 0;
  const scrubberActive = isBarHovered || isScrubbing;

  return (
    <div
      className="fixed top-1.5 left-1/2 z-[310]"
      style={{ transform: "translateX(-50%)" }}
    >
      <motion.div
        layout
        onClick={handleClick}
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        animate={{
          width: getWidth(),
          height: state === "expanded" ? "auto" : 32
        }}
        transition={{
          type: "spring",
          stiffness: 320,
          damping: 28,
          mass: 0.6
        }}
        style={{
          background: "#1a1a1a",
          borderRadius: state === "expanded" ? 24 : 36,
          cursor: "pointer",
          overflow: "hidden",
          boxShadow: "var(--shadow-dynamic-island)",
          minHeight: 32
        }}
      >
        <AnimatePresence mode="wait">
          {state === "expanded" ? (
            <motion.div
              key="expanded"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              style={{ padding: "12px 16px" }}
            >
              {notification ? (
                <div className="flex items-center gap-3">
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      background: notifIcon()?.color,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0
                    }}
                  >
                    <span className={`${notifIcon()?.icon} text-white text-lg`} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        color: "rgba(255,255,255,0.6)",
                        fontSize: 11,
                        fontWeight: 500,
                        textTransform: "uppercase",
                        letterSpacing: "0.5px"
                      }}
                    >
                      {notification.type === "music"
                        ? "Now Playing"
                        : notification.type === "appLaunch"
                        ? "App Launched"
                        : notification.type === "timer"
                        ? "Timer"
                        : "Notification"}
                    </div>
                    {notification.type === "timer" ? (
                      <div style={{ color: "white", fontSize: 22, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
                        {timerDisplay}
                      </div>
                    ) : (
                      <div
                        style={{
                          color: "white",
                          fontSize: 13,
                          fontWeight: 500,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis"
                        }}
                      >
                        {notification.message}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-3">
                    <img
                      src={currentTrack.cover}
                      alt={currentTrack.title}
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 9,
                        objectFit: "cover",
                        flexShrink: 0,
                        border: "1px solid rgba(255,255,255,0.12)",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.45)"
                      }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          color: "white",
                          fontSize: 13,
                          fontWeight: 600,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis"
                        }}
                      >
                        {currentTrack.title}
                      </div>
                      <div
                        style={{
                          color: "rgba(255,255,255,0.55)",
                          fontSize: 11,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis"
                        }}
                      >
                        {currentTrack.artist}
                      </div>
                    </div>
                    <div className="flex items-center gap-1" style={{ flexShrink: 0 }}>
                      <button
                        aria-label="Previous track"
                        title="Previous track"
                        onClick={handlePrevTrack}
                        className="opacity-85 hover:opacity-100 active:scale-90 transition"
                        style={{
                          background: "none",
                          border: "none",
                          color: "white",
                          cursor: "pointer",
                          padding: 5,
                          display: "flex",
                          alignItems: "center"
                        }}
                      >
                        <span className="i-ph:skip-back-fill text-base" />
                      </button>
                      <button
                        aria-label={audioState.playing ? "Pause" : "Play"}
                        title={audioState.playing ? "Pause" : "Play"}
                        onClick={handleTogglePlay}
                        className="opacity-95 hover:opacity-100 active:scale-90 transition"
                        style={{
                          background: "none",
                          border: "none",
                          color: "white",
                          cursor: "pointer",
                          padding: 5,
                          display: "flex",
                          alignItems: "center"
                        }}
                      >
                        {audioState.playing ? (
                          <span className="i-ph:pause-fill text-xl" />
                        ) : (
                          <span className="i-ph:play-fill text-xl" />
                        )}
                      </button>
                      <button
                        aria-label="Next track"
                        title="Next track"
                        onClick={handleNextTrack}
                        className="opacity-85 hover:opacity-100 active:scale-90 transition"
                        style={{
                          background: "none",
                          border: "none",
                          color: "white",
                          cursor: "pointer",
                          padding: 5,
                          display: "flex",
                          alignItems: "center"
                        }}
                      >
                        <span className="i-ph:skip-forward-fill text-base" />
                      </button>
                    </div>
                  </div>

                  {/* Interactive click + drag seek bar with live timestamps */}
                  <div
                    className="flex items-center gap-2 select-none"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span
                      style={{
                        color: "rgba(255,255,255,0.55)",
                        fontSize: 10,
                        fontWeight: 500,
                        fontVariantNumeric: "tabular-nums",
                        minWidth: 28,
                        textAlign: "left"
                      }}
                    >
                      {formatTime(displayTime)}
                    </span>

                    <div
                      ref={progressBarRef}
                      role="slider"
                      tabIndex={0}
                      aria-label="Seek audio position"
                      aria-valuemin={0}
                      aria-valuemax={Math.round(totalDuration)}
                      aria-valuenow={Math.round(displayTime)}
                      onPointerEnter={() => setIsBarHovered(true)}
                      onPointerLeave={() => setIsBarHovered(false)}
                      onPointerDown={handleScrubPointerDown}
                      onPointerMove={handleScrubPointerMove}
                      onPointerUp={handleScrubPointerEnd}
                      onPointerCancel={handleScrubPointerEnd}
                      onKeyDown={handleScrubKeyDown}
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        flex: 1,
                        padding: "7px 0",
                        cursor: isScrubbing ? "grabbing" : "pointer",
                        touchAction: "none",
                        display: "flex",
                        alignItems: "center",
                        outline: "none"
                      }}
                    >
                      <div
                        style={{
                          position: "relative",
                          width: "100%",
                          height: scrubberActive ? 6 : 4,
                          borderRadius: 999,
                          background: "rgba(255,255,255,0.18)",
                          transition: "height 0.15s ease"
                        }}
                      >
                        <div
                          style={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                            bottom: 0,
                            width: `${progressRatio * 100}%`,
                            borderRadius: 999,
                            background: "var(--accent-green)",
                            transition: isScrubbing ? "none" : "width 0.12s linear"
                          }}
                        />
                        <div
                          style={{
                            position: "absolute",
                            top: "50%",
                            left: `${progressRatio * 100}%`,
                            width: 11,
                            height: 11,
                            borderRadius: "50%",
                            background: "#ffffff",
                            boxShadow: "0 1px 4px rgba(0,0,0,0.65)",
                            transform: `translate(-50%, -50%) scale(${scrubberActive ? 1 : 0})`,
                            opacity: scrubberActive ? 1 : 0,
                            transition: isScrubbing
                              ? "transform 0.12s ease, opacity 0.12s ease"
                              : "left 0.12s linear, transform 0.15s ease, opacity 0.15s ease",
                            pointerEvents: "none"
                          }}
                        />
                      </div>
                    </div>

                    <span
                      style={{
                        color: "rgba(255,255,255,0.55)",
                        fontSize: 10,
                        fontWeight: 500,
                        fontVariantNumeric: "tabular-nums",
                        minWidth: 28,
                        textAlign: "right"
                      }}
                    >
                      {totalDuration > 0 ? formatTime(totalDuration) : "--:--"}
                    </span>
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="compact"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="flex items-center justify-between h-full px-3"
              style={{ height: 32 }}
            >
              <div className="flex items-center gap-1.5">
                {audioState.playing && (
                  <motion.div
                    className="flex items-center gap-0.5"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 25 }}
                  >
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        animate={{ height: [3, 10, 5, 8, 3] }}
                        transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }}
                        style={{ width: 2.5, borderRadius: 2, background: "var(--accent-green)" }}
                      />
                    ))}
                  </motion.div>
                )}
              </div>
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: "radial-gradient(circle, #1f1f1f 30%, #0a0a0a 100%)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  boxShadow: "inset 0 1px 2px rgba(0,0,0,0.5)"
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
