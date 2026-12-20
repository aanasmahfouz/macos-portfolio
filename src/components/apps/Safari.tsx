import React, { useState, useEffect, useCallback } from "react";
import websites from "~/configs/websites";
import { checkURL } from "~/utils";
import { useStore } from "~/stores";
import type { SiteSectionData, SiteData } from "~/types";

interface SafariProps {
  width?: number;
}

interface NavProps {
  width: number;
  setGoURL: (url: string) => void;
}

interface NavSectionProps extends NavProps {
  section: SiteSectionData;
}

const NavSection = ({ width, section, setGoURL }: NavSectionProps) => {
  return (
    <div style={{ margin: "0 auto", width: "100%", maxWidth: "800px", padding: "32px 16px 0" }}>
      <div style={{ fontWeight: 600, marginLeft: "8px", fontSize: width < 640 ? "20px" : "24px", color: "var(--lg-text-primary, #1c1c1e)" }}>
        {section.title}
      </div>
      <div style={{ marginTop: "16px", display: "grid", gridTemplateColumns: width < 640 ? "repeat(4, 1fr)" : "repeat(8, 1fr)", gap: "16px" }}>
        {section.sites.map((site: SiteData) => (
          <div key={`safari-nav-${site.id}`} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "14px",
                overflow: "hidden",
                background: "var(--lg-bg)",
                boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "1px solid rgba(0,0,0,0.05)",
              }}
              onClick={
                site.inner
                  ? () => setGoURL(site.link)
                  : () => window.open(site.link, "_blank", "noopener,noreferrer")
              }
            >
              {site.img ? (
                <img src={site.img} alt={site.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <span style={{ fontSize: "18px", color: "var(--lg-text-primary, #1c1c1e)" }}>
                  {site.title.substring(0, 2)}
                </span>
              )}
            </div>
            <span style={{ marginTop: "8px", fontSize: "12px", color: "var(--lg-text-secondary, rgba(0,0,0,0.6))", textAlign: "center" }}>
              {site.title}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const numTracker = Math.floor(Math.random() * 99 + 1);

const NavPage = ({ width, setGoURL }: NavProps) => {
  const dark = useStore((state) => state.dark);
  const activeWallpaperSet = useStore((state) => state.activeWallpaperSet);
  const getWallpaper = useStore((state) => state.getWallpaper);
  const wallpaper = getWallpaper();
  const wallpaperUrl = dark ? wallpaper.night : wallpaper.day;
  void activeWallpaperSet;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        overflowY: "auto",
        backgroundPosition: "center",
        backgroundSize: "cover",
        backgroundImage: `url(${wallpaperUrl})`,
      }}
    >
      <div
        style={{
          width: "100%",
          minHeight: "100%",
          paddingTop: "32px",
          background: "var(--lg-bg-tinted)",
          backdropFilter: "var(--lg-blur-heavy)",
          WebkitBackdropFilter: "var(--lg-blur-heavy)",
        }}
      >
        <NavSection section={websites.favorites} setGoURL={setGoURL} width={width} />
        <NavSection section={websites.freq} setGoURL={setGoURL} width={width} />

        {/* Privacy Report */}
        <div style={{ margin: "0 auto", width: "100%", maxWidth: "800px", padding: "48px 16px 64px" }}>
          <div style={{ fontWeight: 600, fontSize: width < 640 ? "20px" : "24px", color: "var(--lg-text-primary, #1c1c1e)", marginBottom: "16px" }}>
            Privacy Report
          </div>
          <div
            style={{
              height: "64px",
              width: "100%",
              display: "flex",
              alignItems: "center",
              background: "var(--lg-bg)",
              border: "1px solid var(--c-border)",
              boxShadow: "0 4px 16px rgba(0,0,0,0.05)",
              borderRadius: "16px",
              padding: "0 20px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px", borderRight: "1px solid var(--c-border)", paddingRight: "20px" }}>
              <span className="i-ph:shield-check-fill" style={{ fontSize: "24px", color: "#34C759" }} />
              <span style={{ fontSize: "24px", fontWeight: 700, color: "var(--lg-text-primary, #1c1c1e)" }}>{numTracker}</span>
            </div>
            <div style={{ paddingLeft: "20px", fontSize: "14px", color: "var(--lg-text-secondary, rgba(0,0,0,0.6))" }}>
              In the last seven days, Safari has prevented {numTracker} trackers from profiling you.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const NoInternetPage = () => {
  const dark = useStore((state) => state.dark);
  const activeWallpaperSet = useStore((state) => state.activeWallpaperSet);
  const getWallpaper = useStore((state) => state.getWallpaper);
  const wallpaper = getWallpaper();
  const wallpaperUrl = dark ? wallpaper.night : wallpaper.day;
  void activeWallpaperSet;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        overflowY: "auto",
        backgroundPosition: "center",
        backgroundSize: "cover",
        backgroundImage: `url(${wallpaperUrl})`,
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--lg-bg-tinted)",
          backdropFilter: "var(--lg-blur-heavy)",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "24px", fontWeight: 700, color: "var(--lg-text-primary, #1c1c1e)" }}>
            You Are Not Connected to the Internet
          </div>
          <div style={{ paddingTop: "16px", fontSize: "14px", color: "var(--lg-text-secondary, rgba(0,0,0,0.6))" }}>
            This page can&apos;t be displayed because your computer is currently offline.
          </div>
        </div>
      </div>
    </div>
  );
};

const Safari = ({ width = 800 }: SafariProps) => {
  const wifi = useStore((state) => state.wifi);
  const safariUrl = useStore((state) => state.safariUrl);
  const setSafariUrl = useStore((state) => state.setSafariUrl);

  const [history, setHistory] = useState<string[]>([""]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [currentURL, setCurrentURL] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const goURL = history[historyIndex] ?? "";

  const navigate = useCallback((rawUrl: string) => {
    let url = rawUrl.trim();
    if (url !== "") {
      const isValid = checkURL(url);
      if (isValid) {
        if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
      } else {
        url = `https://www.bing.com/search?q=${encodeURIComponent(url)}`;
      }
    }

    setHistory((prev) => {
      const next = prev.slice(0, historyIndex + 1);
      next.push(url);
      return next;
    });
    setHistoryIndex((idx) => idx + 1);
    setCurrentURL(url);
  }, [historyIndex]);

  useEffect(() => {
    if (safariUrl) {
      navigate(safariUrl);
      setSafariUrl("");
    }
  }, [safariUrl, setSafariUrl, navigate]);

  const canGoBack = historyIndex > 0;
  const canGoForward = historyIndex < history.length - 1;

  const goBack = () => {
    if (!canGoBack) return;
    const nextIdx = historyIndex - 1;
    setHistoryIndex(nextIdx);
    setCurrentURL(history[nextIdx]);
  };

  const goForward = () => {
    if (!canGoForward) return;
    const nextIdx = historyIndex + 1;
    setHistoryIndex(nextIdx);
    setCurrentURL(history[nextIdx]);
  };

  const pressURL = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      navigate(e.currentTarget.value);
    }
  };

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "var(--lg-bg)" }}>
      {/* browser topbar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          height: "52px",
          background: "var(--lg-bg-tinted)",
          backdropFilter: "var(--lg-blur-light)",
          borderBottom: "var(--lg-border)",
          padding: "0 12px",
          gap: "12px",
        }}
      >
        <div style={{ display: "flex", gap: "8px" }}>
          <button
            onClick={goBack}
            disabled={!canGoBack}
            aria-label="Back"
            style={{
              background: "transparent",
              border: "none",
              color: canGoBack ? "var(--c-text-secondary, rgba(0,0,0,0.6))" : "var(--c-text-tertiary, rgba(0,0,0,0.3))",
              cursor: canGoBack ? "pointer" : "default",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "28px",
              height: "28px",
              borderRadius: "6px",
            }}
          >
            <span className="i-ph:caret-left-bold" style={{ fontSize: "16px" }} />
          </button>
          <button
            onClick={goForward}
            disabled={!canGoForward}
            aria-label="Forward"
            style={{
              background: "transparent",
              border: "none",
              color: canGoForward ? "var(--c-text-secondary, rgba(0,0,0,0.6))" : "var(--c-text-tertiary, rgba(0,0,0,0.3))",
              cursor: canGoForward ? "pointer" : "default",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "28px",
              height: "28px",
              borderRadius: "6px",
            }}
          >
            <span className="i-ph:caret-right-bold" style={{ fontSize: "16px" }} />
          </button>
        </div>

        <div style={{ flex: 1, display: "flex", justifyContent: "center" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              width: "100%",
              maxWidth: "500px",
              background: "var(--c-bg-tertiary, rgba(0,0,0,0.06))",
              border: "0.5px solid var(--c-border, rgba(0,0,0,0.04))",
              borderRadius: "8px",
              padding: "4px 12px",
              gap: "8px",
            }}
          >
            <span className="i-ph:shield-check" style={{ color: "var(--c-text-tertiary, rgba(0,0,0,0.4))" }} />
            <input
              type="text"
              value={currentURL}
              onChange={(e) => setCurrentURL(e.target.value)}
              onKeyDown={pressURL}
              placeholder="Search or enter website name"
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                outline: "none",
                fontSize: "13px",
                textAlign: "center",
                color: "var(--c-text, rgba(0,0,0,0.8))",
              }}
            />
            <button
              onClick={() => setReloadKey((k) => k + 1)}
              aria-label="Reload page"
              style={{ background: "none", border: "none", padding: 0, cursor: "pointer", display: "flex", alignItems: "center" }}
            >
              <span className="i-ph:arrow-clockwise" style={{ color: "var(--c-text-tertiary, rgba(0,0,0,0.4))" }} />
            </button>
          </div>
        </div>

        <div style={{ display: "flex", gap: "8px" }}>
          <button
            title={goURL ? "Open in new tab" : "Open Start Page"}
            onClick={() => {
              if (goURL) window.open(goURL, "_blank", "noopener,noreferrer");
            }}
            style={{
              background: "transparent",
              border: "none",
              color: goURL ? "var(--c-text-secondary, rgba(0,0,0,0.6))" : "var(--c-text-tertiary, rgba(0,0,0,0.3))",
              cursor: goURL ? "pointer" : "default",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "28px",
              height: "28px",
              borderRadius: "6px",
            }}
          >
            <span className="i-ph:share-network" style={{ fontSize: "16px" }} />
          </button>
          <button
            title="Start Page"
            onClick={() => navigate("")}
            style={{
              background: "transparent",
              border: "none",
              color: "var(--c-text-secondary, rgba(0,0,0,0.6))",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "28px",
              height: "28px",
              borderRadius: "6px",
            }}
          >
            <span className="i-ph:tabs" style={{ fontSize: "16px" }} />
          </button>
        </div>
      </div>

      {/* browser content */}
      <div style={{ flex: 1, position: "relative", zIndex: 0 }}>
        {wifi ? (
          goURL === "" ? (
            <NavPage setGoURL={navigate} width={width} />
          ) : (
            <iframe
              key={`${goURL}-${reloadKey}`}
              title="Safari browser"
              src={goURL}
              style={{ width: "100%", height: "100%", border: "none", background: "#fff" }}
            />
          )
        ) : (
          <NoInternetPage />
        )}
      </div>
    </div>
  );
};

export default Safari;
