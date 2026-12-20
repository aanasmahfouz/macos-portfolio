import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Photo {
  id: string;
  url: string;
  label: string;
  date: string;
  albums: string[];
  liked?: boolean;
  objectPosition?: string;
  link?: string;
}

const FALLBACK_PHOTO = "/img/ui/wallpaper-day.jpg";

const PHOTOS: Photo[] = [
  // Projects — real live screenshots of Anas Mahfouz's deployed work
  {
    id: "proj-toulon",
    url: "/img/photos/projects/toulon-fragrance.jpg",
    label: "Toulon Fragrance",
    date: "Luxury Perfume Store · Private Repo",
    albums: ["projects"],
    liked: true,
    objectPosition: "center top",
    link: "https://aanasmahfouz-toulon-fragrance.vercel.app/"
  },
  {
    id: "proj-adham",
    url: "/img/photos/projects/adham-portfolio.jpg",
    label: "Adham Portfolio",
    date: "Svelte 5 & Three.js WebGL",
    albums: ["projects"],
    liked: true,
    objectPosition: "center center",
    link: "https://adham-portfolio-pi.vercel.app"
  },
  {
    id: "proj-town-team",
    url: "/img/photos/projects/town-team.jpg",
    label: "Town Team",
    date: "Interactive Fashion Showcase",
    albums: ["projects"],
    objectPosition: "center center",
    link: "https://town-team-lovat.vercel.app"
  },
  {
    id: "proj-ralph-lauren",
    url: "/img/photos/projects/ralph-lauren.jpg",
    label: "Ralph Lauren Experience",
    date: "Editorial GSAP & ScrollTrigger",
    albums: ["projects"],
    objectPosition: "center top",
    link: "https://ralph-lauren-experience.vercel.app"
  },
  {
    id: "proj-orvante",
    url: "/img/photos/projects/orvante-agency.jpg",
    label: "Orvante Agency",
    date: "Brand & Digital Design Studio",
    albums: ["projects"],
    liked: true,
    objectPosition: "center top",
    link: "https://orvante-agency.vercel.app"
  },
  {
    id: "proj-leon-vasari",
    url: "/img/photos/projects/leon-vasari.jpg",
    label: "Leon Vasari Filmography",
    date: "3D Interactive VHS Archive",
    albums: ["projects"],
    objectPosition: "center center",
    link: "https://leon-vasari-filmography-tan.vercel.app"
  },
  // Egypt — curated real photographs across Egypt
  {
    id: "egypt-giza",
    url: "/img/photos/egypt/giza-pyramids.jpg",
    label: "Great Pyramid of Giza",
    date: "Giza, Egypt",
    albums: ["egypt"],
    liked: true
  },
  {
    id: "egypt-cairo",
    url: "/img/photos/egypt/cairo-nile.jpg",
    label: "Cairo & The Nile at Twilight",
    date: "Cairo, Egypt",
    albums: ["egypt"],
    liked: true
  },
  {
    id: "egypt-aswan",
    url: "/img/photos/egypt/aswan-nile.jpg",
    label: "Nile Feluccas at Sunset",
    date: "Aswan, Egypt",
    albums: ["egypt"],
    liked: true
  },
  {
    id: "egypt-alexandria",
    url: "/img/photos/egypt/alexandria-citadel.jpg",
    label: "Citadel of Qaitbay",
    date: "Alexandria, Egypt",
    albums: ["egypt"]
  },
  {
    id: "egypt-luxor",
    url: "/img/photos/egypt/luxor-temple.jpg",
    label: "Luxor Temple Colonnade",
    date: "Luxor, Egypt",
    albums: ["egypt"]
  },
  {
    id: "egypt-siwa",
    url: "/img/photos/egypt/siwa-oasis.jpg",
    label: "Siwa Oasis Sunset",
    date: "Siwa, Egypt",
    albums: ["egypt"]
  }
];

const ALBUMS = [
  { id: "recents", label: "Recents", icon: "i-ph:clock" },
  { id: "favorites", label: "Favourites", icon: "i-ph:heart-fill" },
  { id: "egypt", label: "Egypt", icon: "i-ph:buildings" },
  { id: "projects", label: "Projects", icon: "i-ph:laptop" }
];

function filterByAlbum(list: Photo[], albumId: string): Photo[] {
  if (albumId === "recents") return list;
  if (albumId === "favorites") return list.filter((p) => p.liked);
  return list.filter((p) => p.albums.includes(albumId));
}

export default function Photos() {
  const [photos, setPhotos] = useState(PHOTOS);
  const [selected, setSelected] = useState<string | null>(null);
  const [activeAlbum, setActiveAlbum] = useState("recents");
  const [viewPhoto, setViewPhoto] = useState<Photo | null>(null);
  const [mobileTab, setMobileTab] = useState<"library" | "collections" | "search">("library");

  const displayed = filterByAlbum(photos, activeAlbum);

  const toggleLike = (id: string) => {
    setPhotos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, liked: !p.liked } : p))
    );
    if (viewPhoto?.id === id)
      setViewPhoto((prev) => prev && { ...prev, liked: !prev.liked });
  };

  return (
    <div
      className="photos-app-container"
      style={{
        display: "flex",
        height: "100%",
        background: "var(--c-bg)",
        borderRadius: "0 0 14px 14px",
        overflow: "hidden",
        position: "relative",
      }}
    >
      <style>{`
        .photos-app-container .photos-mobile-only { display: none !important; }
        .photos-app-container .photos-mobile-only-block { display: none !important; }
        .photos-app-container .photo-thumb:hover .photo-hover-label { opacity: 1 !important; }

        @media (max-width: 768px) {
          .photos-app-container .photos-mobile-only { display: flex !important; }
          .photos-app-container .photos-mobile-only-block { display: block !important; }
          .photos-app-container .photos-desktop-only { display: none !important; }

          .photos-app-container .photos-sidebar { display: none !important; }
          .photos-app-container .photos-main-area { background: #F2F2F7 !important; }

          .photos-app-container .photos-header {
            padding: 24px 20px 8px 20px !important;
            border-bottom: none !important;
            background: #F2F2F7 !important;
            flex-direction: column !important;
            align-items: flex-start !important;
            position: relative;
            display: flex !important;
          }

          .photos-app-container .photos-header-title {
            font-size: 28px !important;
            font-weight: 700 !important;
            font-family: system-ui, -apple-system, sans-serif !important;
            color: #000 !important;
            margin-bottom: 2px !important;
            line-height: 1.2 !important;
          }

          .photos-app-container .photos-header-subtitle {
            font-size: 13px !important;
            color: #8E8E93 !important;
            margin-left: 0 !important;
          }

          .photos-app-container .photos-select-btn {
            position: absolute;
            top: 24px;
            right: 20px;
            background: rgba(0,0,0,0.06) !important;
            color: #007AFF !important;
            border-radius: 20px !important;
            padding: 4px 14px !important;
            font-size: 15px !important;
            font-weight: 500 !important;
            border: none;
            cursor: pointer;
          }

          .photos-app-container .photos-mobile-chips {
            flex-direction: row !important;
            overflow-x: auto !important;
            -webkit-overflow-scrolling: touch !important;
            padding: 8px 20px 16px 20px !important;
            gap: 8px !important;
            background: #F2F2F7 !important;
            width: 100%;
            box-sizing: border-box;
          }
          .photos-app-container .photos-mobile-chips::-webkit-scrollbar { display: none; }

          .photos-app-container .photos-chip {
            background: #E5E5EA !important;
            border-radius: 16px !important;
            font-size: 13px !important;
            padding: 6px 14px !important;
            white-space: nowrap !important;
            border: none !important;
            color: #000 !important;
            font-weight: 500 !important;
            cursor: pointer;
          }
          .photos-app-container .photos-chip.active {
            background: #000 !important;
            color: #fff !important;
          }

          .photos-app-container .photos-grid-container {
            padding: 0 !important;
            padding-bottom: 83px !important;
          }

          .photos-app-container .photos-grid {
            grid-template-columns: repeat(3, 1fr) !important;
            gap: 2px !important;
          }

          .photos-app-container .photo-thumb {
            aspect-ratio: 1/1 !important;
            border-radius: 4px !important;
            box-shadow: none !important;
            outline: none !important;
          }
          .photos-app-container .photo-thumb:active {
            transform: scale(0.97) !important;
            transition: transform 0.1s !important;
          }

          .photos-app-container .photo-hover-label,
          .photos-app-container .photo-like-badge { display: none !important; }

          .photos-app-container .mobile-tab-bar {
            position: absolute;
            bottom: 0;
            left: 0;
            right: 0;
            height: 83px;
            background: rgba(255,255,255,0.85);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            border-top: 0.5px solid rgba(0,0,0,0.1);
            justify-content: space-around;
            padding-top: 10px;
            padding-bottom: 24px;
            z-index: 50;
            display: flex !important;
            box-sizing: border-box;
          }

          .photos-app-container .mobile-tab-item {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 4px;
            font-size: 10px;
            font-weight: 500;
            color: #8E8E93;
            cursor: pointer;
            width: 80px;
          }

          .photos-app-container .mobile-tab-item.active { color: #007AFF; }

          .dark .photos-app-container .photos-main-area,
          .dark .photos-app-container .photos-header,
          .dark .photos-app-container .photos-mobile-chips { background: #000 !important; }
          .dark .photos-app-container .photos-header-title { color: #fff !important; }
          .dark .photos-app-container .photos-chip { background: #333 !important; color: #fff !important; }
          .dark .photos-app-container .photos-chip.active { background: #fff !important; color: #000 !important; }
          .dark .photos-app-container .mobile-tab-bar { background: rgba(0,0,0,0.85); border-top: 0.5px solid rgba(255,255,255,0.1); }
          .dark .photos-app-container .photos-select-btn { background: rgba(255,255,255,0.2) !important; }
        }
      `}</style>
      {/* Sidebar */}
      <div
        className="photos-sidebar"
        style={{
          width: "180px",
          flexShrink: 0,
          background: "var(--lg-bg-tinted)",
          backdropFilter: "var(--lg-blur-light)",
          WebkitBackdropFilter: "var(--lg-blur-light)",
          borderRight: "var(--lg-border)",
          overflowY: "auto",
          padding: "8px 0",
        }}
      >
        <div
          style={{
            fontSize: "10px",
            fontWeight: 700,
            color: "var(--c-text-tertiary)",
            textTransform: "uppercase",
            letterSpacing: "0.5px",
            padding: "8px 14px 4px",
          }}
        >
          Library
        </div>
        {ALBUMS.map((album) => {
          const active = activeAlbum === album.id;
          const count = filterByAlbum(photos, album.id).length;
          return (
            <motion.button
              key={album.id}
              onClick={() => setActiveAlbum(album.id)}
              whileHover={{ x: 1 }}
              transition={{ duration: 0.12 }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "6px 12px",
                background: active ? "var(--c-bg-tertiary)" : "transparent",
                border: "none",
                cursor: "pointer",
                width: "calc(100% - 12px)",
                margin: "1px 6px",
                borderRadius: "7px",
                transition: "background 0.15s ease",
                position: "relative",
              }}
            >
              {active && (
                <motion.div
                  layoutId="photos-sidebar-indicator"
                  style={{
                    position: "absolute",
                    left: 0,
                    top: "20%",
                    bottom: "20%",
                    width: "2.5px",
                    borderRadius: "2px",
                    background: "var(--system-blue, #007AFF)",
                  }}
                  transition={{ type: "spring", stiffness: 500, damping: 35 }}
                />
              )}
              <span
                className={album.icon}
                style={{ width: "14px", height: "14px", flexShrink: 0, color: active ? "var(--system-blue, #007AFF)" : "var(--c-text-secondary)" }}
              />
              <span
                style={{
                  flex: 1,
                  fontSize: "13px",
                  color: active ? "var(--system-blue, #007AFF)" : "var(--c-text)",
                  fontWeight: active ? 600 : 500,
                  textAlign: "left",
                }}
              >
                {album.label}
              </span>
              <span style={{ fontSize: "11px", color: "var(--c-text-tertiary)" }}>
                {count}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Grid */}
      <div className="photos-main-area" style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", background: "var(--c-bg)" }}>
        <div
          className="photos-header"
          style={{
            padding: "10px 16px",
            borderBottom: "0.5px solid var(--c-border)",
            fontSize: "16px",
            fontWeight: 700,
            color: "var(--c-text)",
            display: "block",
          }}
        >
          <span className="photos-desktop-only">{ALBUMS.find((a) => a.id === activeAlbum)?.label}</span>
          <span className="photos-mobile-only-block photos-header-title">Library</span>

          <span
            className="photos-header-subtitle"
            style={{
              marginLeft: 8,
              fontSize: "12px",
              fontWeight: 400,
              color: "var(--c-text-tertiary)",
            }}
          >
            {displayed.length} items
          </span>
          <button className="photos-mobile-only-block photos-select-btn" onClick={() => setSelected(null)}>
            Select
          </button>
        </div>

        <div className="photos-mobile-only photos-mobile-chips">
          {ALBUMS.map((album) => (
            <button
              key={album.id}
              className={`photos-chip ${activeAlbum === album.id ? "active" : ""}`}
              onClick={() => setActiveAlbum(album.id)}
            >
              {album.label}
            </button>
          ))}
        </div>

        <div
          className="photos-grid-container photos-grid"
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "12px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(128px, 1fr))",
            gap: "6px",
            alignContent: "start",
          }}
        >
          <AnimatePresence mode="popLayout">
            {displayed.map((photo, i) => (
              <motion.div
                key={photo.id}
                layout
                className="photo-thumb"
                initial={{ opacity: 0, scale: 0.88 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.88 }}
                transition={{ delay: i * 0.025, duration: 0.22, ease: [0.25, 0.46, 0.45, 0.94] }}
                onClick={() => setViewPhoto(photo)}
                style={{
                  position: "relative",
                  borderRadius: "10px",
                  overflow: "hidden",
                  cursor: "default",
                  aspectRatio: "4/3",
                  outline: selected === photo.id ? "2.5px solid var(--system-blue, #007AFF)" : "2.5px solid transparent",
                  outlineOffset: "1px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
                  transition: "outline-color 0.15s ease",
                }}
                whileHover={{ scale: 1.03, boxShadow: "0 6px 18px rgba(0,0,0,0.2)" }}
                onMouseDown={() => setSelected(photo.id)}
              >
                <img
                  src={photo.url}
                  alt={photo.label}
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.dataset.fallback) {
                      img.dataset.fallback = "1";
                      img.src = FALLBACK_PHOTO;
                    }
                  }}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: photo.objectPosition ?? "center",
                    display: "block",
                  }}
                  loading="lazy"
                />
                {/* hover label */}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 50%)",
                    opacity: 0,
                    transition: "opacity 0.2s ease",
                    display: "flex",
                    alignItems: "flex-end",
                    padding: "6px 8px",
                  }}
                  className="photo-hover-label"
                >
                  <span style={{ fontSize: "10px", color: "rgba(255,255,255,0.9)", fontWeight: 500, lineHeight: 1.2 }}>
                    {photo.label}
                  </span>
                </div>
                {photo.liked && (
                  <div className="photo-like-badge" style={{ position: "absolute", top: 5, right: 5 }}>
                    <span className="i-ph:heart-fill" style={{ width: "13px", height: "13px", color: "var(--system-pink, #FF2D55)", filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.5))" }} />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {viewPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setViewPhoto(null)}
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(0,0,0,0.72)",
              backdropFilter: "blur(28px) saturate(180%)",
              WebkitBackdropFilter: "blur(28px) saturate(180%)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 100,
              gap: "20px",
            }}
          >
            <motion.img
              src={viewPhoto.url}
              alt={viewPhoto.label}
              onError={(e) => {
                const img = e.currentTarget;
                if (!img.dataset.fallback) {
                  img.dataset.fallback = "1";
                  img.src = FALLBACK_PHOTO;
                }
              }}
              initial={{ scale: 0.82, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 360, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                maxWidth: "78%",
                maxHeight: "62%",
                objectFit: "contain",
                borderRadius: "14px",
                boxShadow: "0 32px 96px rgba(0,0,0,0.6), 0 8px 32px rgba(0,0,0,0.3)",
              }}
            />
            {/* Glass info panel */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ delay: 0.06, duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "14px",
                background: "rgba(255,255,255,0.14)",
                backdropFilter: "blur(40px) saturate(160%)",
                WebkitBackdropFilter: "blur(40px) saturate(160%)",
                border: "0.5px solid rgba(255,255,255,0.22)",
                borderRadius: "14px",
                padding: "10px 18px",
                boxShadow: "0 8px 32px rgba(0,0,0,0.28), inset 0 0.5px 0 rgba(255,255,255,0.3)",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.95)", fontWeight: 600 }}>
                  {viewPhoto.label}
                </span>
                <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)" }}>
                  {viewPhoto.date}
                </span>
              </div>
              <div style={{ width: "0.5px", height: "28px", background: "rgba(255,255,255,0.2)" }} />
              <button
                onClick={() => toggleLike(viewPhoto.id)}
                style={{
                  background: viewPhoto.liked ? "rgba(255,45,85,0.2)" : "transparent",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  padding: "5px 8px",
                  gap: "5px",
                  transition: "background 0.15s ease",
                }}
              >
                <span
                  className={viewPhoto.liked ? "i-ph:heart-fill" : "i-ph:heart"}
                  style={{ width: "16px", height: "16px", color: viewPhoto.liked ? "var(--system-pink, #FF2D55)" : "rgba(255,255,255,0.7)" }}
                />
              </button>
              {viewPhoto.link && (
                <a
                  href={viewPhoto.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    background: "rgba(0,122,255,0.28)",
                    border: "0.5px solid rgba(90,170,255,0.4)",
                    borderRadius: "8px",
                    padding: "5px 12px",
                    fontSize: "12px",
                    fontWeight: 500,
                    color: "rgba(255,255,255,0.95)",
                    textDecoration: "none",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    transition: "background 0.15s ease"
                  }}
                >
                  <span className="i-ph:arrow-up-right" style={{ width: "13px", height: "13px" }} />
                  Visit
                </a>
              )}
              <button
                onClick={() => setViewPhoto(null)}
                style={{
                  background: "rgba(255,255,255,0.15)",
                  border: "0.5px solid rgba(255,255,255,0.2)",
                  borderRadius: "8px",
                  padding: "5px 14px",
                  fontSize: "12px",
                  fontWeight: 500,
                  color: "rgba(255,255,255,0.9)",
                  cursor: "pointer",
                  transition: "background 0.15s ease",
                }}
              >
                Done
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Tab Bar */}
      <div className="photos-mobile-only mobile-tab-bar">
        <div
          className={`mobile-tab-item ${mobileTab === "library" ? "active" : ""}`}
          onClick={() => {
            setMobileTab("library");
            setActiveAlbum("recents");
          }}
        >
          <span className="i-ph:images mobile-tab-icon" style={{ width: "24px", height: "24px" }} />
          <span>Library</span>
        </div>
        <div
          className={`mobile-tab-item ${mobileTab === "collections" ? "active" : ""}`}
          onClick={() => {
            setMobileTab("collections");
            setActiveAlbum("projects");
          }}
        >
          <span className="i-ph:squares-four mobile-tab-icon" style={{ width: "24px", height: "24px" }} />
          <span>Collections</span>
        </div>
        <div
          className={`mobile-tab-item ${mobileTab === "search" ? "active" : ""}`}
          onClick={() => {
            setMobileTab("search");
            setActiveAlbum("favorites");
          }}
        >
          <span className="i-ph:heart mobile-tab-icon" style={{ width: "24px", height: "24px" }} />
          <span>Favourites</span>
        </div>
      </div>
    </div>
  );
}
