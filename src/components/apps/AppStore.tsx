import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import user from "~/configs/user";

interface AppEntry {
  id: string;
  name: string;
  category: string;
  tab: string;
  subtitle: string;
  description: string;
  icon: string;
  color: string;
  link: string;
}

const PROJECTS: AppEntry[] = [
  {
    id: "toulon-fragrance",
    name: "Toulon Fragrance (Private)",
    subtitle: "Luxury Egyptian perfume house · Private Repo",
    category: "Discover",
    tab: "create",
    icon: "/img/icons/launchpad/toulon.svg",
    description: "Luxury Egyptian perfume house e-commerce crafted in RTL Arabic with Next.js, Upstash Redis & Resend. Source code is private on GitHub — open to explore the live site.",
    color: "linear-gradient(135deg, #1A1510 0%, #7C5C1C 100%)",
    link: "https://aanasmahfouz-toulon-fragrance.vercel.app/"
  },
  {
    id: "adham-portfolio",
    name: "Adham Portfolio",
    subtitle: "Svelte 5 & Three.js GLSL shaders.",
    category: "Develop",
    tab: "develop",
    icon: "/img/icons/launchpad/adham-portfolio.svg",
    description: "Awwwards-inspired editorial portfolio featuring WebGL Three.js displacement shaders & momentum scrolling.",
    color: "linear-gradient(135deg, #0F172A 0%, #0369A1 100%)",
    link: "https://adham-portfolio-pi.vercel.app"
  },
  {
    id: "figpro",
    name: "FigPro (Figma Clone)",
    subtitle: "Real-time collaborative vector editor.",
    category: "Create",
    tab: "create",
    icon: "/img/icons/launchpad/figpro.svg",
    description: "Enterprise-grade real-time collaborative vector design editor built with Next.js 16, Fabric.js, Liveblocks & TypeScript.",
    color: "linear-gradient(135deg, #1E1E24 0%, #4C1D95 100%)",
    link: "https://github.com/aanasmahfouz/figma-clone"
  },
  {
    id: "yoom",
    name: "Yoom (Zoom Clone)",
    subtitle: "Real-time video conferencing.",
    category: "Work",
    tab: "work",
    icon: "/img/icons/launchpad/yoom.svg",
    description: "Enterprise real-time video conferencing platform built with Next.js 15, React 19, Stream Video SDK & Clerk Auth.",
    color: "linear-gradient(135deg, #2D8CFF 0%, #0B5CFF 100%)",
    link: "https://github.com/aanasmahfouz/zoom-clone"
  },
  {
    id: "town-team",
    name: "Town Team",
    subtitle: "60 FPS fashion lookbook editorial.",
    category: "Discover",
    tab: "create",
    icon: "/img/icons/launchpad/town-team.svg",
    description: "High-end interactive e-commerce fashion showcase with canvas frame scrubbing, GSAP ScrollTrigger & Lenis.",
    color: "linear-gradient(135deg, #292524 0%, #785A28 100%)",
    link: "https://town-team-lovat.vercel.app"
  },
  {
    id: "star-studio",
    name: "Star Studio",
    subtitle: "Haute couture editorial house.",
    category: "Create",
    tab: "create",
    icon: "/img/icons/launchpad/star-studio.svg",
    description: "Avant-garde editorial fashion house crafted with Locomotive Scroll, GSAP & Framer Motion.",
    color: "linear-gradient(135deg, #27221E 0%, #5C4738 100%)",
    link: "https://github.com/aanasmahfouz/star-studio"
  },
  {
    id: "ralph-lauren",
    name: "Ralph Lauren Experience",
    subtitle: "Award-winning editorial web story.",
    category: "Create",
    tab: "create",
    icon: "/img/icons/launchpad/ralph-lauren.svg",
    description: "Editorial web experience built with HTML5, CSS3, GSAP, ScrollTrigger & Locomotive Scroll.",
    color: "linear-gradient(135deg, #0A1931 0%, #1E3A5F 100%)",
    link: "https://ralph-lauren-experience.vercel.app"
  },
  {
    id: "orvante-agency",
    name: "Orvante Agency",
    subtitle: "Brand & digital design studio.",
    category: "Work",
    tab: "work",
    icon: "/img/icons/launchpad/orvante.svg",
    description: "Strategic brand & digital design agency editorial landing page.",
    color: "linear-gradient(135deg, #18181B 0%, #3F3F46 100%)",
    link: "https://orvante-agency.vercel.app"
  },
  {
    id: "grilli",
    name: "Grilli",
    subtitle: "Fine dining & 3D parallax.",
    category: "Play",
    tab: "play",
    icon: "/img/icons/launchpad/grilli.svg",
    description: "Premier fine dining culinary restaurant showcase with 3D parallax, hero slider & table reservations.",
    color: "linear-gradient(135deg, #292524 0%, #92400E 100%)",
    link: "https://aanasmahfouz.github.io/grilli/"
  },
  {
    id: "leon-vasari",
    name: "Leon Vasari Filmography",
    subtitle: "Interactive 3D VHS archive.",
    category: "Play",
    tab: "play",
    icon: "/img/icons/launchpad/leon-vasari.svg",
    description: "Archival interactive 3D VHS filmography hero crafted in pure HTML5, CSS3 3D Transforms & ES6+ JS.",
    color: "linear-gradient(135deg, #431407 0%, #9A3412 100%)",
    link: "https://leon-vasari-filmography-tan.vercel.app"
  }
];

function openProjectLink(link: string) {
  window.open(link, "_blank", "noopener,noreferrer");
}

function AppIcon({ icon, color, size = 64 }: { icon: string; color: string; size?: number }) {
  const isImage = icon.includes("/");
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.225,
        background: isImage ? "transparent" : color,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: isImage ? "0 2px 8px rgba(0,0,0,0.16)" : "0 4px 12px rgba(0,0,0,0.15), inset 0 1px 1px rgba(255,255,255,0.3)",
        border: isImage ? "none" : "0.5px solid rgba(0,0,0,0.1)",
        flexShrink: 0,
        overflow: "hidden"
      }}
    >
      {isImage ? (
        <img
          src={icon}
          alt="App Icon"
          style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: size * 0.225 }}
        />
      ) : (
        <span className={icon} style={{ width: size * 0.5, height: size * 0.5, color: "white" }} />
      )}
    </div>
  );
}

function FeaturedCard({ app, index }: { app: AppEntry; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.05 + 0.1, duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
      onClick={() => openProjectLink(app.link)}
      style={{
        borderRadius: "16px",
        overflow: "hidden",
        cursor: "pointer",
        flexShrink: 0,
        width: "360px",
        height: "260px",
        position: "relative",
        boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
        border: "0.5px solid var(--c-border, rgba(0,0,0,0.1))",
        display: "flex",
        flexDirection: "column",
        background: "var(--c-bg-secondary)"
      }}
      whileHover={{ scale: 1.015, boxShadow: "0 8px 24px rgba(0,0,0,0.18)", transition: { duration: 0.2 } }}
    >
      <div
        style={{
          background: app.color,
          height: "180px",
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px",
          overflow: "hidden",
          textAlign: "center"
        }}
      >
        <div style={{ position: "absolute", opacity: 0.12, backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)", backgroundSize: "16px 16px", inset: 0 }} />
        <img
          src={app.icon}
          alt={app.name}
          style={{ width: 64, height: 64, borderRadius: 15, boxShadow: "0 8px 24px rgba(0,0,0,0.35)", position: "relative", zIndex: 1 }}
        />
        <p style={{ marginTop: 10, fontSize: 12, color: "rgba(255,255,255,0.85)", maxWidth: 280, lineHeight: 1.4, position: "relative", zIndex: 1 }}>
          {app.description}
        </p>
      </div>

      <div
        style={{
          flex: 1,
          padding: "16px 20px",
          background: "var(--c-bg)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0, flex: 1 }}>
          <AppIcon icon={app.icon} color={app.color} size={48} />
          <div style={{ minWidth: 0, paddingRight: "16px" }}>
            <div style={{ fontSize: "11px", fontWeight: 700, color: "var(--system-blue, #007AFF)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "2px" }}>
              {app.category}
            </div>
            <div style={{ fontSize: "15px", fontWeight: 600, color: "var(--c-text)", letterSpacing: "-0.2px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {app.name}
            </div>
            <div style={{ fontSize: "13px", color: "var(--c-text-secondary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {app.subtitle}
            </div>
          </div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            openProjectLink(app.link);
          }}
          style={{
            background: "var(--c-bg-tertiary)",
            color: "var(--system-blue, #007AFF)",
            border: "none",
            borderRadius: "14px",
            padding: "4px 16px",
            fontSize: "13px",
            fontWeight: 700,
            cursor: "pointer",
            flexShrink: 0,
            height: "28px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "background 0.2s ease"
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "var(--c-border)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "var(--c-bg-tertiary)")}
        >
          VIEW
        </button>
      </div>
    </motion.div>
  );
}

function AppRow({ app, index, showBorder = true }: { app: AppEntry; index: number; showBorder?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 + 0.1, duration: 0.35, ease: "easeOut" }}
      onClick={() => openProjectLink(app.link)}
      style={{
        display: "flex",
        alignItems: "center",
        padding: "12px 0",
        borderBottom: showBorder ? "0.5px solid var(--c-border)" : "none",
        cursor: "pointer",
        position: "relative"
      }}
      whileHover={{ backgroundColor: "rgba(128,128,128,0.08)", borderRadius: "8px", paddingLeft: "8px", paddingRight: "8px", margin: "0 -8px" }}
    >
      <AppIcon icon={app.icon} color={app.color} size={64} />

      <div style={{ flex: 1, minWidth: 0, marginLeft: "16px", paddingRight: "16px" }}>
        <div style={{ fontSize: "15px", fontWeight: 600, color: "var(--c-text)", letterSpacing: "-0.2px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {app.name}
        </div>
        <div style={{ fontSize: "13px", color: "var(--c-text-secondary)", marginTop: "2px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {app.subtitle || app.category}
        </div>
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          openProjectLink(app.link);
        }}
        style={{
          background: "var(--c-bg-tertiary)",
          color: "var(--system-blue, #007AFF)",
          border: "none",
          borderRadius: "14px",
          padding: "4px 20px",
          fontSize: "13px",
          fontWeight: 700,
          cursor: "pointer",
          flexShrink: 0,
          height: "28px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "background 0.2s ease"
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = "var(--c-border)")}
        onMouseLeave={(e) => (e.currentTarget.style.background = "var(--c-bg-tertiary)")}
      >
        VIEW
      </button>
    </motion.div>
  );
}

const SIDEBAR_ITEMS = [
  { id: "discover", label: "Discover", icon: "i-ph:compass" },
  { id: "create", label: "Create", icon: "i-ph:paint-brush" },
  { id: "work", label: "Work", icon: "i-ph:briefcase" },
  { id: "play", label: "Play", icon: "i-ph:play-circle" },
  { id: "develop", label: "Develop", icon: "i-ph:code" },
  { id: "categories", label: "All Projects", icon: "i-ph:squares-four" }
];

export default function AppStore() {
  const [activeTab, setActiveTab] = useState("discover");
  const [search, setSearch] = useState("");

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = PROJECTS;
    if (activeTab !== "discover" && activeTab !== "categories") {
      list = PROJECTS.filter((p) => p.tab === activeTab);
    }
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }
    return list;
  }, [activeTab, search]);

  const featured = PROJECTS.slice(0, 3);
  const col1 = filteredProjects.filter((_, i) => i % 2 === 0);
  const col2 = filteredProjects.filter((_, i) => i % 2 === 1);

  return (
    <div
      style={{
        display: "flex",
        height: "100%",
        background: "var(--c-bg)",
        borderRadius: "0 0 14px 14px",
        overflow: "hidden"
      }}
    >
      {/* Sidebar - Liquid Glass */}
      <div
        className="mac-sidebar"
        style={{
          width: "220px",
          flexShrink: 0,
          borderRight: "var(--lg-border)",
          background: "var(--lg-bg-tinted)",
          backdropFilter: "var(--lg-blur-light)",
          WebkitBackdropFilter: "var(--lg-blur-light)",
          overflowY: "auto",
          padding: "16px 12px",
          display: "flex",
          flexDirection: "column",
          gap: "4px"
        }}
      >
        {/* Search */}
        <div style={{ marginBottom: "20px", padding: "0 4px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              background: "var(--c-bg-tertiary)",
              borderRadius: "6px",
              padding: "6px 8px",
              gap: "8px",
              border: "0.5px solid var(--c-border)"
            }}
          >
            <span className="i-ph:magnifying-glass" style={{ width: "14px", height: "14px", color: "var(--c-text-tertiary)", flexShrink: 0 }} />
            <input
              placeholder="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                background: "transparent",
                border: "none",
                outline: "none",
                fontSize: "13px",
                width: "100%",
                color: "var(--c-text)"
              }}
            />
          </div>
        </div>

        {SIDEBAR_ITEMS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "8px 12px",
                background: active ? "var(--c-bg-tertiary)" : "transparent",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                textAlign: "left",
                transition: "background 0.15s ease",
                color: active ? "var(--c-text)" : "var(--c-text-secondary)",
                fontWeight: active ? 600 : 500
              }}
            >
              <span className={item.icon} style={{ width: "18px", height: "18px", color: active ? "var(--system-blue, #007AFF)" : "inherit" }} />
              <span style={{ fontSize: "14px" }}>{item.label}</span>
            </button>
          );
        })}

        {/* User Account Item at the bottom */}
        <div style={{ flex: 1 }} />
        <button
          onClick={() => openProjectLink(user.githubUrl)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "8px 12px",
            background: "transparent",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            textAlign: "left",
            transition: "background 0.15s ease",
            color: "var(--c-text-secondary)",
            fontWeight: 500,
            marginTop: "16px"
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "var(--c-bg-tertiary)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
        >
          <img
            src={user.avatar}
            alt={user.name}
            style={{ width: "26px", height: "26px", borderRadius: "50%", objectFit: "cover", objectPosition: "center 22%", flexShrink: 0 }}
          />
          <span style={{ fontSize: "14px", flex: 1, color: "var(--c-text)" }}>{user.name}</span>
        </button>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, overflowY: "auto", background: "var(--c-bg)", position: "relative", WebkitFontSmoothing: "antialiased" }}>
        <div style={{ padding: "40px 44px", maxWidth: "1040px", margin: "0 auto" }}>
          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px", borderBottom: "0.5px solid var(--c-border)", paddingBottom: "16px" }}>
            <h1 style={{ fontSize: "34px", fontWeight: 700, color: "var(--c-text)", margin: 0, letterSpacing: "-0.5px" }}>
              {SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label ?? "Discover"}
            </h1>
            <button
              onClick={() => openProjectLink(user.githubUrl)}
              title="Open GitHub Profile"
              style={{ background: "none", border: "none", color: "var(--c-text-secondary)", cursor: "pointer", display: "flex", alignItems: "center" }}
            >
              <span className="i-fa6-brands:github" style={{ width: "22px", height: "22px" }} />
            </button>
          </div>

          {/* Horizontal Scroll section (Large Featured Cards on Discover) */}
          {activeTab === "discover" && !search.trim() && (
            <div style={{ marginBottom: "48px" }}>
              <div
                style={{
                  display: "flex",
                  gap: "24px",
                  overflowX: "auto",
                  margin: "0 -8px",
                  padding: "0 8px 24px",
                  scrollSnapType: "x mandatory",
                  WebkitOverflowScrolling: "touch"
                }}
              >
                {featured.map((app, i) => (
                  <div key={app.id} style={{ scrollSnapAlign: "start" }}>
                    <FeaturedCard app={app} index={i} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* List Section (Projects) */}
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
              <h2 style={{ fontSize: "24px", fontWeight: 700, color: "var(--c-text)", margin: 0, letterSpacing: "-0.3px" }}>
                {search.trim() ? `Results for "${search.trim()}"` : "Top Projects"}
              </h2>
              {activeTab !== "categories" && (
                <button
                  onClick={() => {
                    setSearch("");
                    setActiveTab("categories");
                  }}
                  style={{ background: "none", border: "none", fontSize: "15px", color: "var(--system-blue, #007AFF)", cursor: "pointer", fontWeight: 500 }}
                >
                  See All
                </button>
              )}
            </div>

            {filteredProjects.length === 0 ? (
              <div style={{ padding: "40px 0", textAlign: "center", color: "var(--c-text-tertiary)", fontSize: "14px" }}>
                No matching projects found.
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "0 48px" }}>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  {col1.map((app, i) => (
                    <AppRow key={app.id} app={app} index={i} showBorder={i !== col1.length - 1} />
                  ))}
                </div>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  {col2.map((app, i) => (
                    <AppRow key={app.id} app={app} index={i + col1.length} showBorder={i !== col2.length - 1} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
