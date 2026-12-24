import { useEffect, useMemo, useRef, useState } from "react";

export interface HTMLAudioState {
  volume: number;
  playing: boolean;
}

export interface HTMLAudioProps {
  src: string;
  autoReplay?: boolean;
  onEnded?: () => void;
}

export function useAudio(props: HTMLAudioProps) {
  const ref = useRef<HTMLAudioElement | null>(null);
  const onEndedRef = useRef(props.onEnded);
  onEndedRef.current = props.onEnded;

  if (ref.current === null && typeof Audio !== "undefined") {
    ref.current = new Audio(props.src);
    ref.current.preload = "metadata";
  }

  const [state, setState] = useState<HTMLAudioState>({
    volume: 1,
    playing: false
  });

  const controls = useMemo(
    () => ({
      play: (): Promise<void> | void => {
        const el = ref.current;
        if (!el) return;
        const p = el.play();
        if (p && typeof p.then === "function") {
          return p
            .then(() => {
              setState((prev) => ({ ...prev, playing: true }));
            })
            .catch(() => {
              setState((prev) => ({ ...prev, playing: false }));
            });
        }
        setState((prev) => ({ ...prev, playing: true }));
      },

      pause: (): void => {
        const el = ref.current;
        if (!el) return;
        el.pause();
        setState((prev) => ({ ...prev, playing: false }));
      },

      toggle: (play?: boolean): Promise<void> | void => {
        const el = ref.current;
        if (!el) return;
        const shouldPlay = play !== undefined ? play : el.paused;
        if (shouldPlay) {
          return controls.play();
        }
        controls.pause();
      },

      volume: (value: number): void => {
        const el = ref.current;
        if (!el) return;
        const clamped = Math.min(1, Math.max(0, value));
        el.volume = clamped;
        setState((prev) => ({ ...prev, volume: clamped }));
      }
    }),
    []
  );

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handleEnded = () => {
      if (onEndedRef.current) {
        onEndedRef.current();
      } else if (props.autoReplay) {
        el.currentTime = 0;
        void controls.play();
      } else {
        setState((prev) => ({ ...prev, playing: false }));
      }
    };

    const handlePlay = () => setState((prev) => ({ ...prev, playing: true }));
    const handlePause = () => setState((prev) => ({ ...prev, playing: false }));

    el.addEventListener("ended", handleEnded);
    el.addEventListener("play", handlePlay);
    el.addEventListener("pause", handlePause);
    return () => {
      el.removeEventListener("ended", handleEnded);
      el.removeEventListener("play", handlePlay);
      el.removeEventListener("pause", handlePause);
    };
  }, [props.autoReplay, controls]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.getAttribute("src") !== props.src) {
      const wasPlaying = !el.paused;
      el.src = props.src;
      el.load();
      if (wasPlaying) {
        void controls.play();
      }
    }
  }, [props.src, controls]);

  useEffect(() => {
    return () => {
      ref.current?.pause();
    };
  }, []);

  return [ref.current as HTMLAudioElement, state, controls, ref] as const;
}
