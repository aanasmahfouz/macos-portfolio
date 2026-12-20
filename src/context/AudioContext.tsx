import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from "react";
import { playlist } from "~/configs/music";
import { useAudio, type HTMLAudioState } from "~/hooks/useAudio";
import { useStore } from "~/stores";
import type { MusicData } from "~/types";

interface AudioContextType {
  audio: HTMLAudioElement;
  audioState: HTMLAudioState;
  controls: {
    play: () => Promise<void> | void;
    pause: () => Promise<void> | void;
    toggle: (play?: boolean) => Promise<void> | void;
    volume: (value: number) => void;
  };
  audioRef: React.RefObject<HTMLAudioElement | null>;
  playlist: MusicData[];
  currentTrackIndex: number;
  currentTrack: MusicData;
  selectTrack: (index: number, autoPlay?: boolean) => void;
  nextTrack: () => void;
  prevTrack: () => void;
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export const AudioProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const currentTrack = playlist[currentTrackIndex] ?? playlist[0];

  const handleTrackEnded = useCallback(() => {
    setCurrentTrackIndex((prev) => (prev + 1) % playlist.length);
  }, []);

  const [audio, audioState, controls, audioRef] = useAudio({
    src: currentTrack.audio,
    autoReplay: false,
    onEnded: handleTrackEnded
  });

  const storeVolume = useStore((s) => s.volume);

  // Keep HTMLAudioElement volume synced whenever store volume changes anywhere
  useEffect(() => {
    controls.volume(storeVolume / 100);
  }, [storeVolume, controls]);

  const selectTrack = useCallback(
    (index: number, autoPlay = true) => {
      const normalized = ((index % playlist.length) + playlist.length) % playlist.length;
      const target = playlist[normalized];
      setCurrentTrackIndex(normalized);

      const el = audioRef.current;
      if (el) {
        if (el.getAttribute("src") !== target.audio) {
          el.src = target.audio;
          el.load();
        } else {
          el.currentTime = 0;
        }
        if (autoPlay) {
          void controls.play();
        }
      }
    },
    [audioRef, controls]
  );

  const nextTrack = useCallback(() => {
    selectTrack(currentTrackIndex + 1, true);
  }, [currentTrackIndex, selectTrack]);

  const prevTrack = useCallback(() => {
    const el = audioRef.current;
    if (el && el.currentTime > 3) {
      el.currentTime = 0;
      return;
    }
    selectTrack(currentTrackIndex - 1, true);
  }, [audioRef, currentTrackIndex, selectTrack]);

  // Auto-play next track after automatic advancement on `ended`
  const wasEndedAutoAdvanceRef = React.useRef(false);
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const markAuto = () => {
      wasEndedAutoAdvanceRef.current = true;
    };
    el.addEventListener("ended", markAuto);
    return () => el.removeEventListener("ended", markAuto);
  }, [audioRef]);

  useEffect(() => {
    if (wasEndedAutoAdvanceRef.current) {
      wasEndedAutoAdvanceRef.current = false;
      void controls.play();
    }
  }, [currentTrackIndex, controls]);

  const value = useMemo(
    () => ({
      audio,
      audioState,
      controls,
      audioRef,
      playlist,
      currentTrackIndex,
      currentTrack,
      selectTrack,
      nextTrack,
      prevTrack
    }),
    [
      audio,
      audioState,
      controls,
      audioRef,
      currentTrackIndex,
      currentTrack,
      selectTrack,
      nextTrack,
      prevTrack
    ]
  );

  return <AudioContext.Provider value={value}>{children}</AudioContext.Provider>;
};

export const useAudioContext = () => {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error("useAudioContext must be used within an AudioProvider");
  }
  return context;
};
