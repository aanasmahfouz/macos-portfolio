import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAudioContext } from "~/context/AudioContext";
import { useStore } from "~/stores";

const fmt = (s: number) => {
  if (!Number.isFinite(s) || s < 0) return "0:00";
  const safe = Math.floor(s);
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
};

export default function MusicApp() {
  const {
    audio,
    audioState,
    controls,
    playlist,
    currentTrackIndex,
    currentTrack,
    selectTrack,
    nextTrack,
    prevTrack
  } = useAudioContext();
  const volume = useStore((s) => s.volume);
  const setVolume = useStore((s) => s.setVolume);

  const [activeSection, setActiveSection] = useState("Library");
  const [search, setSearch] = useState("");
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const syncTime = () => {
      setCurrentTime(audio.currentTime || 0);
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    };
    syncTime();
    audio.addEventListener("timeupdate", syncTime);
    audio.addEventListener("loadedmetadata", syncTime);
    audio.addEventListener("durationchange", syncTime);
    return () => {
      audio.removeEventListener("timeupdate", syncTime);
      audio.removeEventListener("loadedmetadata", syncTime);
      audio.removeEventListener("durationchange", syncTime);
    };
  }, [audio, currentTrackIndex]);

  const safeToggle = (play?: boolean) => {
    Promise.resolve(controls.toggle(play)).catch(() => {});
  };

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const filteredTracks = search.trim()
    ? playlist
        .map((track, idx) => ({ track, idx }))
        .filter(
          ({ track }) =>
            track.title.toLowerCase().includes(search.toLowerCase()) ||
            track.artist.toLowerCase().includes(search.toLowerCase()) ||
            track.album.toLowerCase().includes(search.toLowerCase())
        )
    : playlist.map((track, idx) => ({ track, idx }));

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        background: "var(--lg-bg)",
        backdropFilter: "var(--lg-blur-light)",
        WebkitBackdropFilter: "var(--lg-blur-light)",
        borderRadius: "0 0 14px 14px",
        overflow: "hidden",
        color: "var(--c-text)",
      }}
    >
      {/* Player bar (Top) */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          borderBottom: "var(--lg-border)",
          background: "var(--lg-bg-tinted)",
          backdropFilter: "var(--lg-blur-light)",
          WebkitBackdropFilter: "var(--lg-blur-light)",
          padding: "12px 24px",
          gap: "24px",
          height: "72px",
          flexShrink: 0,
        }}
      >
        {/* Controls */}
        <div style={{ display: "flex", alignItems: "center", gap: "20px", width: "180px" }}>
          <button
            onClick={prevTrack}
            aria-label="Previous track"
            style={{ background: "none", border: "none", color: "var(--c-text-secondary)", cursor: "pointer", padding: 0, display: "flex", alignItems: "center" }}
          >
            <span className="i-ph:skip-back-fill" style={{ width: "24px", height: "24px" }} />
          </button>
          <button
            onClick={() => safeToggle(!audioState.playing)}
            aria-label={audioState.playing ? "Pause" : "Play"}
            style={{
              background: "var(--system-pink, #FF2D55)",
              border: "none",
              borderRadius: "50%",
              width: 40,
              height: 40,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              boxShadow: "0 4px 12px rgba(255,45,85,0.3)",
            }}
          >
            <span className={audioState.playing ? "i-ph:pause-fill" : "i-ph:play-fill"} style={{ width: "20px", height: "20px" }} />
          </button>
          <button
            onClick={nextTrack}
            aria-label="Next track"
            style={{ background: "none", border: "none", color: "var(--c-text-secondary)", cursor: "pointer", padding: 0, display: "flex", alignItems: "center" }}
          >
            <span className="i-ph:skip-forward-fill" style={{ width: "24px", height: "24px" }} />
          </button>
        </div>

        {/* Track info & Progress (LCD Display) */}
        <div style={{ flex: 1, maxWidth: "500px", margin: "0 auto", background: "var(--c-bg-tertiary)", borderRadius: "8px", border: "1px solid var(--c-border)", padding: "6px 12px", display: "flex", flexDirection: "column", gap: "4px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
            <img src={currentTrack.cover} alt="" style={{ width: 20, height: 20, borderRadius: 4, objectFit: "cover", boxShadow: "0 1px 4px rgba(0,0,0,0.1)" }} />
            <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--c-text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {currentTrack.title}{" "}
              <span style={{ fontWeight: 400, color: "var(--c-text-secondary)" }}>— {currentTrack.artist}</span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <span style={{ fontSize: "10px", color: "var(--c-text-tertiary)", minWidth: 28 }}>{fmt(currentTime)}</span>
            <div
              style={{ flex: 1, height: 4, background: "var(--c-border)", borderRadius: 2, overflow: "hidden", cursor: "pointer" }}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                if (rect.width <= 0 || !duration) return;
                const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                audio.currentTime = ratio * duration;
                setCurrentTime(ratio * duration);
              }}
            >
              <div style={{ width: `${progress}%`, height: "100%", background: "var(--c-text)", borderRadius: 2, transition: "width 0.15s linear" }} />
            </div>
            <span style={{ fontSize: "10px", color: "var(--c-text-tertiary)", minWidth: 28, textAlign: "right" }}>
              {duration > 0 ? `-${fmt(duration - currentTime)}` : "--:--"}
            </span>
          </div>
        </div>

        {/* Volume */}
        <div style={{ width: "180px", display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "8px" }}>
          <button
            onClick={() => setVolume(0)}
            aria-label="Mute"
            style={{ background: "none", border: "none", padding: 0, cursor: "pointer", display: "flex", alignItems: "center" }}
          >
            <span className="i-ph:speaker-low" style={{ width: "16px", height: "16px", color: "var(--c-text-secondary)" }} />
          </button>
          <div
            style={{ width: "80px", height: 4, background: "var(--c-border)", borderRadius: 2, overflow: "hidden", cursor: "pointer" }}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              if (rect.width <= 0) return;
              const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
              setVolume(Math.round(ratio * 100));
            }}
          >
            <div style={{ width: `${volume}%`, height: "100%", background: "var(--c-text-secondary)", borderRadius: 2 }} />
          </div>
          <button
            onClick={() => setVolume(100)}
            aria-label="Max volume"
            style={{ background: "none", border: "none", padding: 0, cursor: "pointer", display: "flex", alignItems: "center" }}
          >
            <span className="i-ph:speaker-high" style={{ width: "16px", height: "16px", color: "var(--c-text-secondary)" }} />
          </button>
        </div>
      </div>

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* Sidebar */}
        <div
          style={{
            width: "200px",
            flexShrink: 0,
            borderRight: "var(--lg-border)",
            background: "var(--lg-bg-tinted)",
            backdropFilter: "var(--lg-blur-light)",
            WebkitBackdropFilter: "var(--lg-blur-light)",
            display: "flex",
            flexDirection: "column",
            padding: "16px 12px",
            gap: "4px",
          }}
        >
          {/* Search */}
          <div style={{ marginBottom: "16px", padding: "0 8px" }}>
            <div style={{ display: "flex", alignItems: "center", background: "var(--c-bg-tertiary)", borderRadius: "6px", padding: "4px 8px", gap: "6px" }}>
              <span className="i-ph:magnifying-glass" style={{ width: "12px", height: "12px", color: "var(--c-text-secondary)", flexShrink: 0 }} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search"
                style={{
                  background: "none",
                  border: "none",
                  outline: "none",
                  fontSize: "12px",
                  color: "var(--c-text)",
                  width: "100%",
                }}
              />
            </div>
          </div>

          {[
            { icon: "i-ph:music-note", label: "Listen Now" },
            { icon: "i-ph:magnifying-glass", label: "Browse" },
            { icon: "i-ph:radio", label: "Radio" },
            { icon: "i-ph:music-notes-simple", label: "Library" },
          ].map(({ icon, label }) => {
            const isActive = activeSection === label;
            return (
              <button
                key={label}
                onClick={() => setActiveSection(label)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "8px 12px",
                  background: isActive ? "rgba(255,45,85,0.15)" : "transparent",
                  border: "none",
                  cursor: "pointer",
                  color: isActive ? "var(--system-pink, #FF2D55)" : "var(--c-text)",
                  fontSize: "13px",
                  fontWeight: isActive ? 600 : 500,
                  borderRadius: "6px",
                  textAlign: "left",
                  width: "100%",
                  transition: "background 0.15s ease",
                }}
              >
                <span className={icon} style={{ width: "16px", height: "16px", flexShrink: 0, color: "var(--system-pink, #FF2D55)" }} />
                {label}
              </button>
            );
          })}

          <div
            style={{
              fontSize: "11px",
              fontWeight: 700,
              color: "var(--c-text-tertiary)",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
              padding: "16px 12px 4px",
            }}
          >
            Library
          </div>
          {["Songs", "Albums", "Artists", "Playlists"].map((item) => {
            const isActive = activeSection === item;
            return (
              <button
                key={item}
                onClick={() => setActiveSection(item)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "6px 12px",
                  background: isActive ? "rgba(255,45,85,0.15)" : "transparent",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  color: isActive ? "var(--system-pink, #FF2D55)" : "var(--c-text)",
                  fontSize: "13px",
                  fontWeight: isActive ? 600 : 500,
                  textAlign: "left",
                  width: "100%",
                }}
              >
                {item}
              </button>
            );
          })}
        </div>

        {/* Main content */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          <div style={{ flex: 1, overflowY: "auto", padding: "24px 32px" }}>
            <div
              style={{
                fontSize: "32px",
                fontWeight: 800,
                padding: "0 0 24px 0",
                color: "var(--c-text)",
                letterSpacing: "-0.5px",
              }}
            >
              {activeSection}
            </div>
            {filteredTracks.map(({ track, idx }, renderIdx) => {
              const isSelected = idx === currentTrackIndex;
              return (
                <motion.div
                  key={track.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: renderIdx * 0.03 }}
                  onClick={() => selectTrack(idx, true)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "16px",
                    padding: "12px 16px",
                    cursor: "pointer",
                    background: isSelected ? "rgba(255,45,85,0.1)" : "transparent",
                    borderRadius: "12px",
                    margin: "4px 0",
                    transition: "background 0.15s ease",
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected)
                      (e.currentTarget as HTMLElement).style.background = "var(--c-bg-tertiary)";
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected)
                      (e.currentTarget as HTMLElement).style.background = "transparent";
                  }}
                >
                  <img
                    src={track.cover}
                    alt={track.album}
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 8,
                      objectFit: "cover",
                      flexShrink: 0,
                      boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: "14px",
                        fontWeight: isSelected ? 600 : 500,
                        color: isSelected ? "var(--system-pink, #FF2D55)" : "var(--c-text)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {track.title}
                    </div>
                    <div
                      style={{
                        fontSize: "13px",
                        color: "var(--c-text-secondary)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {track.artist}
                    </div>
                  </div>
                  <span style={{ fontSize: "12px", color: "var(--c-text-tertiary)", flexShrink: 0 }}>
                    {track.album}
                  </span>
                  {isSelected && audioState.playing && (
                    <div style={{ display: "flex", gap: "3px", alignItems: "flex-end", flexShrink: 0 }}>
                      {[0, 1, 2].map((barIdx) => (
                        <motion.div
                          key={barIdx}
                          animate={{ height: [4, 12, 6, 10, 4] }}
                          transition={{ duration: 0.8, repeat: Infinity, delay: barIdx * 0.15 }}
                          style={{
                            width: 3,
                            borderRadius: 2,
                            background: "var(--system-pink, #FF2D55)",
                          }}
                        />
                      ))}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
