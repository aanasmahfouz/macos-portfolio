import React from "react";
import { useStore } from "~/stores";

const SPOTIFY_URL =
  import.meta.env.VITE_SPOTIFY_URL ??
  "https://open.spotify.com/embed/playlist/37i9dQZF1DXcBWIGoYBM5M?utm_source=generator&theme=0";

export default function Spotify() {
  const dark = useStore((state) => state.dark);
  const wifi = useStore((state) => state.wifi);

  if (!wifi) {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "8px",
          backgroundColor: dark ? "#121212" : "#ffffff",
          color: dark ? "#f5f5f7" : "#1c1c1e",
        }}
      >
        <span className="i-ph:wifi-slash" style={{ width: "32px", height: "32px", opacity: 0.5 }} />
        <div style={{ fontSize: "15px", fontWeight: 600 }}>You are offline</div>
        <div style={{ fontSize: "12px", opacity: 0.6 }}>Turn on Wi-Fi to stream Spotify.</div>
      </div>
    );
  }

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        overflow: "hidden",
        fontFamily:
          "'SF Pro Text', 'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Inter', 'Helvetica Neue', sans-serif",
        backgroundColor: dark ? "#121212" : "#ffffff",
      }}
    >
      <iframe
        src={SPOTIFY_URL}
        title="Spotify"
        style={{
          width: "100%",
          height: "100%",
          border: "none",
          backgroundColor: "transparent",
        }}
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
        allowFullScreen
      />
    </div>
  );
}
