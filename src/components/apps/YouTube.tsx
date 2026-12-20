import React from "react";
import { useStore } from "~/stores";

const YOUTUBE_URL =
  import.meta.env.VITE_YOUTUBE_URL ??
  "https://www.youtube.com/embed/jfKfPfyJRdk";

export default function YouTube() {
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
          backgroundColor: dark ? "#1c1c1e" : "#ffffff",
          color: dark ? "#f5f5f7" : "#1c1c1e",
        }}
      >
        <span className="i-ph:wifi-slash" style={{ width: "32px", height: "32px", opacity: 0.5 }} />
        <div style={{ fontSize: "15px", fontWeight: 600 }}>You are offline</div>
        <div style={{ fontSize: "12px", opacity: 0.6 }}>Turn on Wi-Fi to watch YouTube.</div>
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
        backgroundColor: dark ? "#1c1c1e" : "#ffffff",
      }}
    >
      <iframe
        src={YOUTUBE_URL}
        title="YouTube"
        style={{
          width: "100%",
          height: "100%",
          border: "none",
          backgroundColor: "transparent",
        }}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        loading="lazy"
        allowFullScreen
      />
    </div>
  );
}
