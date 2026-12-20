import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useWindowSize } from "~/hooks/useWindowSize";
import user from "~/configs/user";

type ViewMode = "icons" | "list" | "columns";
type SortKey = "name" | "date" | "size" | "kind";

interface FileItem {
  id: string;
  name: string;
  kind: "folder" | "file";
  ext?: string;
  size?: string;
  sizeBytes?: number;
  date: string;
  dateOrder?: number;
  icon: string;
  color?: string;
  link?: string;
  children?: FileItem[];
}

const FILESYSTEM: Record<string, FileItem[]> = {
  home: [
    {
      id: "desktop",
      name: "Desktop",
      kind: "folder",
      date: "Today",
      dateOrder: 100,
      icon: "/img/icons/sf-icons/desktop.svg",
      color: "#4A90E2",
      children: [
        { id: "readme", name: "README.md", kind: "file", ext: "md", size: "4 KB", sizeBytes: 4096, date: "Today", dateOrder: 100, icon: "/img/icons/sf-icons/doc.svg" },
        { id: "notes", name: "contact.txt", kind: "file", ext: "txt", size: "1 KB", sizeBytes: 1024, date: "Yesterday", dateOrder: 95, icon: "/img/icons/sf-icons/doc.svg" }
      ]
    },
    {
      id: "documents",
      name: "Documents",
      kind: "folder",
      date: "Yesterday",
      dateOrder: 95,
      icon: "/img/icons/sf-icons/folder.svg",
      color: "#F5A623",
      children: [
        { id: "bio", name: "Anas_Mahfouz_Profile.md", kind: "file", ext: "md", size: "12 KB", sizeBytes: 12288, date: "Today", dateOrder: 100, icon: "/img/icons/sf-icons/doc.svg" },
        { id: "projects-folder", name: "Projects", kind: "folder", date: "Today", dateOrder: 98, icon: "/img/icons/sf-icons/folder.svg", color: "#F5A623", children: [
          { id: "proj-toulon", name: "toulon-fragrance (Private)", kind: "folder", date: "Dec 2026", dateOrder: 95, icon: "/img/icons/sf-icons/folder.svg", link: "https://aanasmahfouz-toulon-fragrance.vercel.app/" },
          { id: "proj-adham", name: "adham-portfolio", kind: "folder", date: "Nov 2026", dateOrder: 94, icon: "/img/icons/sf-icons/folder.svg", link: "https://adham-portfolio-pi.vercel.app" },
          { id: "proj-figpro", name: "figma-clone", kind: "folder", date: "Nov 2026", dateOrder: 90, icon: "/img/icons/sf-icons/folder.svg", link: "https://github.com/aanasmahfouz/figma-clone" },
          { id: "proj-yoom", name: "zoom-clone", kind: "folder", date: "Nov 2026", dateOrder: 89, icon: "/img/icons/sf-icons/folder.svg", link: "https://github.com/aanasmahfouz/zoom-clone" },
          { id: "proj-townteam", name: "town-team", kind: "folder", date: "Nov 2026", dateOrder: 88, icon: "/img/icons/sf-icons/folder.svg", link: "https://town-team-lovat.vercel.app" }
        ] }
      ]
    },
    {
      id: "downloads",
      name: "Downloads",
      kind: "folder",
      date: "Today",
      dateOrder: 100,
      icon: "/img/icons/sf-icons/download.svg",
      color: "#7B68EE",
      children: [
        { id: "nextjs-zip", name: "nextjs-starter.zip", kind: "file", ext: "zip", size: "2.1 MB", sizeBytes: 2202009, date: "Today", dateOrder: 100, icon: "/img/icons/sf-icons/doc.svg" },
        { id: "wallpaper", name: "macOS_Tahoe.jpg", kind: "file", ext: "jpg", size: "4.8 MB", sizeBytes: 5033164, date: "Today", dateOrder: 99, icon: "/img/icons/sf-icons/image.svg" }
      ]
    },
    {
      id: "pictures",
      name: "Pictures",
      kind: "folder",
      date: "Dec 2026",
      dateOrder: 92,
      icon: "/img/icons/sf-icons/image.svg",
      color: "#FF6B6B",
      children: [
        { id: "avatar", name: "Anas_Portrait.jpg", kind: "file", ext: "jpg", size: "180 KB", sizeBytes: 184320, date: "Today", dateOrder: 100, icon: "/img/icons/sf-icons/image.svg" }
      ]
    },
    {
      id: "music",
      name: "Music",
      kind: "folder",
      date: "Dec 2026",
      dateOrder: 90,
      icon: "/img/icons/sf-icons/sound.svg",
      color: "#FF2D55",
      children: [
        { id: "toms-diner", name: "Tom's Diner (Cover).mp3", kind: "file", ext: "mp3", size: "5.3 MB", sizeBytes: 5515509, date: "Dec 2026", dateOrder: 98, icon: "/img/icons/sf-icons/sound.svg" },
        { id: "lovesong", name: "Adele - Lovesong.mp3", kind: "file", ext: "mp3", size: "6.1 MB", sizeBytes: 6438256, date: "Dec 2026", dateOrder: 97, icon: "/img/icons/sf-icons/sound.svg" },
        { id: "hayloft-ii", name: "Mother Mother - Hayloft II.mp3", kind: "file", ext: "mp3", size: "4.1 MB", sizeBytes: 4341104, date: "Dec 2026", dateOrder: 96, icon: "/img/icons/sf-icons/sound.svg" },
        { id: "zombie", name: "The Cranberries - Zombie.mp3", kind: "file", ext: "mp3", size: "5.0 MB", sizeBytes: 5232394, date: "Dec 2026", dateOrder: 95, icon: "/img/icons/sf-icons/sound.svg" }
      ]
    },
    {
      id: "repos",
      name: "Repositories",
      kind: "folder",
      date: "Today",
      dateOrder: 100,
      icon: "/img/icons/sf-icons/desktop.svg",
      color: "#34C759",
      children: [
        { id: "repo-toulon", name: "toulon-fragrance (Private)", kind: "folder", date: "Dec 2026", dateOrder: 96, icon: "/img/icons/sf-icons/folder.svg", color: "#D4AF37", link: "https://aanasmahfouz-toulon-fragrance.vercel.app/" },
        { id: "repo-adham", name: "adham-portfolio", kind: "folder", date: "Nov 2026", dateOrder: 95, icon: "/img/icons/sf-icons/folder.svg", color: "#34C759", link: "https://adham-portfolio-pi.vercel.app" },
        { id: "repo-figma", name: "figma-clone", kind: "folder", date: "Nov 2026", dateOrder: 94, icon: "/img/icons/sf-icons/folder.svg", color: "#34C759", link: "https://github.com/aanasmahfouz/figma-clone" },
        { id: "repo-zoom", name: "zoom-clone", kind: "folder", date: "Nov 2026", dateOrder: 93, icon: "/img/icons/sf-icons/folder.svg", color: "#34C759", link: "https://github.com/aanasmahfouz/zoom-clone" },
        { id: "repo-town-team", name: "town-team", kind: "folder", date: "Nov 2026", dateOrder: 92, icon: "/img/icons/sf-icons/folder.svg", color: "#34C759", link: "https://github.com/aanasmahfouz/town-team" },
        { id: "repo-star-studio", name: "star-studio", kind: "folder", date: "Nov 2026", dateOrder: 91, icon: "/img/icons/sf-icons/folder.svg", color: "#34C759", link: "https://github.com/aanasmahfouz/star-studio" },
        { id: "repo-ralph-lauren", name: "ralph-lauren-experience", kind: "folder", date: "Nov 2026", dateOrder: 90, icon: "/img/icons/sf-icons/folder.svg", color: "#34C759", link: "https://github.com/aanasmahfouz/ralph-lauren-experience" },
        { id: "repo-orvante", name: "orvante-agency", kind: "folder", date: "Nov 2026", dateOrder: 89, icon: "/img/icons/sf-icons/folder.svg", color: "#34C759", link: "https://github.com/aanasmahfouz/orvante-agency" }
      ]
    }
  ]
};

function findItemById(id: string, items: FileItem[] = FILESYSTEM.home): FileItem | null {
  for (const item of items) {
    if (item.id === id) return item;
    if (item.children) {
      const found = findItemById(id, item.children);
      if (found) return found;
    }
  }
  return null;
}

function flattenAllItems(items: FileItem[] = FILESYSTEM.home): FileItem[] {
  const result: FileItem[] = [];
  for (const item of items) {
    result.push(item);
    if (item.children) {
      result.push(...flattenAllItems(item.children));
    }
  }
  return result;
}

const SIDEBAR_SECTIONS = [
  {
    id: "quick",
    title: "",
    items: [
      { id: "recents", label: "Recents", icon: "/img/icons/sf-icons/clock.svg" },
      { id: "repos", label: "Repositories", icon: "/img/icons/sf-icons/shared.svg", parent: "home" }
    ]
  },
  {
    id: "favorites",
    title: "Favorites",
    items: [
      { id: "home", label: user.name, icon: "/img/icons/sf-icons/applications.svg" },
      { id: "desktop", label: "Desktop", icon: "/img/icons/sf-icons/desktop.svg", parent: "home" },
      { id: "documents", label: "Documents", icon: "/img/icons/sf-icons/doc.svg", parent: "home" },
      { id: "downloads", label: "Downloads", icon: "/img/icons/sf-icons/download.svg", parent: "home" },
      { id: "pictures", label: "Pictures", icon: "/img/icons/sf-icons/image.svg", parent: "home" }
    ]
  },
  {
    id: "icloud",
    title: "iCloud",
    items: [{ id: "icloud-drive", label: "iCloud Drive", icon: "/img/icons/sf-icons/cloud.svg" }]
  },
  {
    id: "locations",
    title: "Locations",
    items: [
      { id: "macintosh-hd", label: "Macintosh HD", icon: "/img/icons/sf-icons/hard-drive.svg" },
      { id: "airdrop", label: "AirDrop", icon: "/img/icons/sf-icons/airdrop.svg" },
      { id: "network", label: "Network", icon: "/img/icons/sf-icons/network.svg" },
      { id: "trash", label: "Trash", icon: "/img/icons/sf-icons/trash.svg" }
    ]
  },
  {
    id: "tags",
    title: "Tags",
    items: [
      { id: "tag-red", label: "Red", tagColor: "#FF3B30" },
      { id: "tag-orange", label: "Orange", tagColor: "#FF9500" },
      { id: "tag-blue", label: "Blue", tagColor: "#007AFF" },
      { id: "tag-green", label: "Green", tagColor: "#34C759" }
    ]
  }
];

const FileIcon = ({ item, size = 56 }: { item: FileItem; size?: number }) => {
  if (item.kind === "folder") {
    let customImg = "/img/icons/folder-generic.png";
    if (item.id === "repos" || item.id === "projects-folder") {
      customImg = "/img/icons/folder-dock.png";
    } else if (item.id === "home") {
      customImg = "/img/icons/folder-home.png";
    }

    return (
      <img
        src={customImg}
        alt={item.name}
        style={{ width: size, height: size, display: "inline-block", filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.1))", objectFit: "contain" }}
      />
    );
  }

  let customImg = "/img/icons/codefile.png";
  if (["mp3", "wav", "m4a", "flac", "audio"].includes(item.ext || "")) {
    customImg = "/img/icons/audio_Tahoe.png";
  } else if (["mp4", "mov", "avi", "mkv", "video"].includes(item.ext || "")) {
    customImg = "/img/icons/sf-icons/mp4file.svg";
  }

  return (
    <img
      src={customImg}
      alt={item.name}
      style={{ width: size, height: size, display: "inline-block", filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.1))", objectFit: "contain" }}
    />
  );
};

export default function Finder() {
  const [location, setLocation] = useState<string>("home");
  const [pathStack, setPathStack] = useState<string[]>(["home"]);
  const [forwardStack, setForwardStack] = useState<string[][]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>("icons");
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string | null>(null);

  const dark = useStore((s) => s.dark);
  const size = useWindowSize();
  const isMobile = size.winWidth < 768;
  const [mobileView, setMobileView] = useState<"sidebar" | "content">("content");

  const getSegmentLabel = (seg: string): string => {
    if (seg === "home") return user.firstName;
    if (seg === "recents") return "Recents";
    if (seg === "trash") return "Trash";
    if (seg === "airdrop") return "AirDrop";
    if (seg === "network") return "Network";
    return findItemById(seg)?.name ?? seg;
  };

  const getChildrenOf = (id: string): FileItem[] => {
    if (id === "home") return FILESYSTEM.home;
    if (id === "recents") return flattenAllItems().filter((f) => f.kind === "file");
    if (id === "trash" || id === "airdrop" || id === "network" || id.startsWith("tag-")) return [];
    return findItemById(id)?.children ?? [];
  };

  const currentItems = (): FileItem[] => {
    if (search.trim()) {
      const q = search.toLowerCase();
      return flattenAllItems().filter((f) => f.name.toLowerCase().includes(q));
    }
    return getChildrenOf(location);
  };

  const sortItems = (items: FileItem[]) =>
    [...items].sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === "folder" ? -1 : 1;
      if (sortKey === "name") return a.name.localeCompare(b.name);
      if (sortKey === "date") return (b.dateOrder ?? 0) - (a.dateOrder ?? 0);
      if (sortKey === "size") return (b.sizeBytes ?? 0) - (a.sizeBytes ?? 0);
      if (sortKey === "kind") return (a.ext ?? "folder").localeCompare(b.ext ?? "folder");
      return 0;
    });

  const sorted = sortItems(currentItems());

  const navigate = (item: FileItem) => {
    if (item.link) {
      window.open(item.link, "_blank", "noopener,noreferrer");
      return;
    }
    if (item.kind === "folder") {
      setSearch("");
      setForwardStack([]);
      setPathStack((p) => (p[p.length - 1] === item.id ? p : [...p, item.id]));
      setLocation(item.id);
      setSelected(null);
    }
  };

  const goBack = () => {
    if (pathStack.length <= 1) return;
    setForwardStack((f) => [pathStack, ...f]);
    const newStack = pathStack.slice(0, -1);
    setPathStack(newStack);
    setLocation(newStack[newStack.length - 1]);
    setSelected(null);
  };

  const goForward = () => {
    if (forwardStack.length === 0) return;
    const [nextStack, ...rest] = forwardStack;
    setForwardStack(rest);
    setPathStack(nextStack);
    setLocation(nextStack[nextStack.length - 1]);
    setSelected(null);
  };

  const sidebarClick = (id: string, parent?: string) => {
    setSearch("");
    setForwardStack([]);
    if (id === "icloud-drive" || id === "macintosh-hd" || id === "home") {
      setLocation("home");
      setPathStack(["home"]);
    } else if (parent === "home") {
      setPathStack(["home", id]);
      setLocation(id);
    } else {
      setPathStack([id]);
      setLocation(id);
    }
    setSelected(null);
    setMobileView("content");
  };

  const renderColumns = () => (
    <div style={{ display: "flex", height: "100%", minHeight: "100%" }}>
      {pathStack.map((segId, colIdx) => {
        const items = sortItems(getChildrenOf(segId));
        const activeChild = pathStack[colIdx + 1];
        return (
          <div
            key={`${segId}-${colIdx}`}
            style={{
              width: "200px",
              flexShrink: 0,
              borderRight: "0.5px solid var(--c-border)",
              overflowY: "auto",
              padding: "6px 6px"
            }}
          >
            {items.length === 0 && (
              <div style={{ fontSize: "11px", color: "var(--c-text-tertiary)", padding: "8px" }}>
                Empty
              </div>
            )}
            {items.map((item) => {
              const isActive = item.id === activeChild;
              const isSelected = colIdx === pathStack.length - 1 && item.id === selected;
              const highlight = isActive || isSelected;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    if (item.link) {
                      window.open(item.link, "_blank", "noopener,noreferrer");
                      return;
                    }
                    if (item.kind === "folder") {
                      setPathStack([...pathStack.slice(0, colIdx + 1), item.id]);
                      setLocation(item.id);
                      setSelected(null);
                    } else {
                      setPathStack(pathStack.slice(0, colIdx + 1));
                      setLocation(segId);
                      setSelected(item.id);
                    }
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "7px",
                    padding: "4px 8px",
                    borderRadius: "6px",
                    cursor: "default",
                    userSelect: "none",
                    background: highlight ? "rgba(0,122,255,0.9)" : "transparent",
                    color: highlight ? "#fff" : "var(--c-text)",
                    transition: "background 0.1s ease"
                  }}
                  onMouseEnter={(e) => {
                    if (!highlight) e.currentTarget.style.background = "rgba(120,120,128,0.12)";
                  }}
                  onMouseLeave={(e) => {
                    if (!highlight) e.currentTarget.style.background = "transparent";
                  }}
                >
                  <FileIcon item={item} size={16} />
                  <span style={{ fontSize: "12px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>
                    {item.name}
                  </span>
                  {item.kind === "folder" && (
                    <div
                      style={{
                        width: "11px",
                        height: "11px",
                        backgroundColor: highlight ? "rgba(255,255,255,0.9)" : "var(--c-text-tertiary)",
                        WebkitMask: "url(/img/icons/sf-icons/caret-right.svg) center/contain no-repeat",
                        mask: "url(/img/icons/sf-icons/caret-right.svg) center/contain no-repeat"
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );

  const renderIcons = () =>
    sorted.length === 0 ? (
      <div style={{ padding: "40px 16px", textAlign: "center", fontSize: "13px", color: "var(--c-text-tertiary)" }}>
        This folder is empty
      </div>
    ) : (
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(90px, 1fr))",
          gap: "4px",
          padding: "16px"
        }}
      >
        {sorted.map((item, i) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.025, duration: 0.25, ease: [0.34, 1.56, 0.64, 1] }}
            onClick={() => setSelected(item.id)}
            onDoubleClick={() => navigate(item)}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              padding: "8px 4px",
              borderRadius: "10px",
              cursor: "default",
              background: selected === item.id ? "rgba(0,122,255,0.2)" : "transparent",
              border: selected === item.id ? "1.5px solid rgba(0,122,255,0.4)" : "1.5px solid transparent",
              transition: "background 0.15s ease, border 0.15s ease",
              userSelect: "none"
            }}
            onMouseEnter={(e) => {
              if (selected !== item.id) e.currentTarget.style.background = "rgba(120,120,128,0.12)";
            }}
            onMouseLeave={(e) => {
              if (selected !== item.id) e.currentTarget.style.background = "transparent";
            }}
          >
            <FileIcon item={item} size={52} />
            <span
              style={{
                marginTop: "6px",
                fontSize: "11px",
                color: "var(--c-text)",
                textAlign: "center",
                lineHeight: "1.3",
                maxWidth: "82px",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap"
              }}
            >
              {item.name}
            </span>
          </motion.div>
        ))}
      </div>
    );

  const renderList = () => (
    <div style={{ padding: "0" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 80px 80px 80px",
          padding: "4px 16px",
          borderBottom: "0.5px solid var(--c-border)",
          background: "var(--c-bg-tertiary)"
        }}
      >
        {["Name", "Date", "Size", "Kind"].map((h) => (
          <button
            key={h}
            onClick={() => setSortKey(h.toLowerCase() as SortKey)}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: "11px",
              fontWeight: sortKey === h.toLowerCase() ? 600 : 400,
              color: sortKey === h.toLowerCase() ? "#007AFF" : "var(--c-text-secondary)",
              textAlign: "left",
              padding: 0
            }}
          >
            {h} {sortKey === h.toLowerCase() ? "↑" : ""}
          </button>
        ))}
      </div>
      {sorted.map((item, i) => (
        <motion.div
          key={item.id}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.02, duration: 0.2 }}
          onClick={() => setSelected(item.id)}
          onDoubleClick={() => navigate(item)}
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 80px 80px 80px",
            padding: "5px 16px",
            cursor: "default",
            background:
              selected === item.id
                ? "rgba(0,122,255,0.15)"
                : i % 2 === 0
                ? "transparent"
                : dark
                ? "rgba(255,255,255,0.02)"
                : "rgba(0,0,0,0.015)",
            transition: "background 0.1s ease",
            borderRadius: "4px"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
            <FileIcon item={item} size={18} />
            <span style={{ fontSize: "12px", color: "var(--c-text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {item.name}
            </span>
          </div>
          <span style={{ fontSize: "11px", color: "var(--c-text-secondary)", alignSelf: "center" }}>{item.date}</span>
          <span style={{ fontSize: "11px", color: "var(--c-text-secondary)", alignSelf: "center" }}>{item.size ?? "—"}</span>
          <span style={{ fontSize: "11px", color: "var(--c-text-secondary)", alignSelf: "center" }}>
            {item.kind === "folder" ? "Folder" : item.ext?.toUpperCase() ?? "File"}
          </span>
        </motion.div>
      ))}
    </div>
  );

  const toolbarBtn = (label: string, icon: string, active = false, action = () => {}) => (
    <motion.button
      title={label}
      onClick={action}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.94 }}
      transition={{ duration: 0.1 }}
      style={{
        background: active ? "rgba(0,122,255,0.15)" : "transparent",
        border: active ? "0.5px solid rgba(0,122,255,0.25)" : "0.5px solid transparent",
        borderRadius: "6px",
        cursor: "pointer",
        padding: "4px 7px",
        fontSize: "14px",
        color: active ? "#007AFF" : "var(--c-text-secondary)",
        transition: "background 0.12s ease, border-color 0.12s ease, color 0.12s ease",
        lineHeight: 1
      }}
    >
      {icon}
    </motion.button>
  );

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        background: "var(--c-bg)",
        color: "var(--c-text)",
        borderRadius: "0 0 14px 14px",
        overflow: "hidden"
      }}
    >
      {/* Toolbar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          padding: "6px 12px",
          borderBottom: "0.5px solid var(--c-border)",
          background: "var(--c-bg-secondary)",
          backdropFilter: "blur(20px)",
          flexWrap: isMobile ? "wrap" : "nowrap"
        }}
      >
        {isMobile && (
          <button
            onClick={() => setMobileView(mobileView === "sidebar" ? "content" : "sidebar")}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: 500,
              color: "#007AFF",
              padding: "4px 8px"
            }}
          >
            {mobileView === "sidebar" ? "Done" : "Browse"}
          </button>
        )}

        <button
          onClick={goBack}
          disabled={pathStack.length <= 1}
          style={{
            background: "none",
            border: "none",
            color: "var(--c-text)",
            cursor: pathStack.length > 1 ? "pointer" : "default",
            fontSize: "16px",
            opacity: pathStack.length > 1 ? 1 : 0.3,
            padding: "2px 6px"
          }}
        >
          ‹
        </button>
        <button
          onClick={goForward}
          disabled={forwardStack.length === 0}
          style={{
            background: "none",
            border: "none",
            color: "var(--c-text)",
            cursor: forwardStack.length > 0 ? "pointer" : "default",
            fontSize: "16px",
            opacity: forwardStack.length > 0 ? 1 : 0.3,
            padding: "2px 6px"
          }}
        >
          ›
        </button>

        <span style={{ flex: 1, fontSize: "13px", fontWeight: 600, color: "var(--c-text)", textAlign: "center" }}>
          {getSegmentLabel(location)}
        </span>

        <div style={{ display: "flex", gap: "2px" }}>
          {toolbarBtn("Icons", "⊞", viewMode === "icons", () => setViewMode("icons"))}
          {toolbarBtn("List", "≡", viewMode === "list", () => setViewMode("list"))}
          {toolbarBtn("Columns", "⊟", viewMode === "columns", () => setViewMode("columns"))}
        </div>

        <select
          value={sortKey}
          onChange={(e) => setSortKey(e.target.value as SortKey)}
          style={{
            fontSize: "11px",
            background: "var(--c-bg-tertiary)",
            border: "none",
            borderRadius: "5px",
            padding: "3px 6px",
            cursor: "pointer",
            outline: "none",
            color: "var(--c-text)"
          }}
        >
          <option value="name">Name</option>
          <option value="date">Date</option>
          <option value="size">Size</option>
          <option value="kind">Kind</option>
        </select>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            background: "var(--c-bg-tertiary)",
            borderRadius: "6px",
            padding: "2px 8px",
            gap: "4px"
          }}
        >
          <div
            style={{
              width: "11px",
              height: "11px",
              opacity: 0.5,
              backgroundColor: "currentColor",
              WebkitMask: "url(/img/icons/sf-icons/magnifying-glass.svg) center/contain no-repeat",
              mask: "url(/img/icons/sf-icons/magnifying-glass.svg) center/contain no-repeat"
            }}
          />
          <input
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              background: "none",
              border: "none",
              outline: "none",
              fontSize: "12px",
              width: "100px",
              color: "var(--c-text)"
            }}
          />
        </div>
      </div>

      {/* Tab strip */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "2px",
          padding: "3px 12px",
          borderBottom: "0.5px solid var(--c-border)",
          background: "var(--c-bg-secondary)",
          overflowX: "auto"
        }}
      >
        {pathStack.map((seg, i) => {
          const isActive = i === pathStack.length - 1;
          return (
            <button
              key={`${seg}-${i}`}
              onClick={() => {
                const newStack = pathStack.slice(0, i + 1);
                setPathStack(newStack);
                setLocation(newStack[newStack.length - 1]);
              }}
              style={{
                background: isActive ? "var(--c-bg-tertiary)" : "transparent",
                border: "none",
                borderRadius: "6px",
                padding: "2px 10px",
                fontSize: "12px",
                fontWeight: isActive ? 600 : 400,
                color: "var(--c-text)",
                cursor: "pointer",
                whiteSpace: "nowrap"
              }}
            >
              {getSegmentLabel(seg)}
            </button>
          );
        })}
      </div>

      {/* Body */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {(!isMobile || mobileView === "sidebar") && (
          <div
            style={{
              width: isMobile ? "100%" : "160px",
              flexShrink: 0,
              borderRight: isMobile ? "none" : "var(--lg-border)",
              background: "var(--lg-bg-tinted)",
              backdropFilter: "var(--lg-blur-light)",
              WebkitBackdropFilter: "var(--lg-blur-light)",
              overflowY: "auto",
              padding: "8px 0"
            }}
          >
            {SIDEBAR_SECTIONS.map((section) => (
              <div key={section.id} style={{ marginBottom: "4px" }}>
                {section.title && (
                  <div
                    style={{
                      fontSize: "10px",
                      fontWeight: 700,
                      color: "var(--c-text-tertiary)",
                      letterSpacing: "0.5px",
                      textTransform: "uppercase",
                      padding: "8px 12px 2px"
                    }}
                  >
                    {section.title}
                  </div>
                )}
                {section.items.map((item: any) => {
                  const active = location === item.id;
                  return (
                    <motion.button
                      key={item.id}
                      onClick={() => sidebarClick(item.id, item.parent)}
                      whileHover={{ x: 1 }}
                      transition={{ duration: 0.1 }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "5px 12px",
                        background: active ? "rgba(0,122,255,0.13)" : "transparent",
                        border: "none",
                        cursor: "pointer",
                        borderRadius: "6px",
                        margin: "0 4px",
                        width: "calc(100% - 8px)",
                        transition: "background 0.12s ease",
                        position: "relative"
                      }}
                    >
                      {active && (
                        <motion.div
                          layoutId="finder-sidebar-indicator"
                          style={{
                            position: "absolute",
                            left: 0,
                            top: "18%",
                            bottom: "18%",
                            width: "2.5px",
                            borderRadius: "2px",
                            background: "#007AFF"
                          }}
                          transition={{ type: "spring", stiffness: 500, damping: 35 }}
                        />
                      )}
                      {item.tagColor ? (
                        <div style={{ width: 10, height: 10, borderRadius: "50%", background: item.tagColor, flexShrink: 0 }} />
                      ) : (
                        <div
                          style={{
                            width: "14px",
                            height: "14px",
                            flexShrink: 0,
                            backgroundColor: active ? "#007AFF" : "var(--c-text-secondary)",
                            WebkitMask: `url(${item.icon}) center/contain no-repeat`,
                            mask: `url(${item.icon}) center/contain no-repeat`
                          }}
                        />
                      )}
                      <span
                        style={{
                          fontSize: "12px",
                          color: active ? "#007AFF" : "var(--c-text)",
                          fontWeight: active ? 600 : 400,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap"
                        }}
                      >
                        {item.label}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        {(!isMobile || mobileView === "content") && (
          <div style={{ flex: 1, overflowY: "auto", overflowX: viewMode === "columns" && !search.trim() ? "auto" : "hidden" }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={location + viewMode}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                style={viewMode === "columns" && !search.trim() ? { height: "100%" } : undefined}
              >
                {search.trim()
                  ? renderIcons()
                  : viewMode === "columns"
                  ? renderColumns()
                  : viewMode === "list"
                  ? renderList()
                  : renderIcons()}
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Path bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "4px",
          padding: "4px 12px",
          borderTop: "0.5px solid var(--c-border)",
          background: "var(--c-bg-secondary)",
          fontSize: "11px",
          color: "var(--c-text-secondary)"
        }}
      >
        {pathStack.map((seg, i) => (
          <React.Fragment key={`${seg}-${i}`}>
            {i > 0 && <span>›</span>}
            <button
              onClick={() => {
                const newStack = pathStack.slice(0, i + 1);
                setPathStack(newStack);
                setLocation(newStack[newStack.length - 1]);
              }}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                fontSize: "11px",
                color: i === pathStack.length - 1 ? "var(--c-text)" : "#007AFF",
                fontWeight: i === pathStack.length - 1 ? 500 : 400,
                padding: "0 2px"
              }}
            >
              {getSegmentLabel(seg)}
            </button>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
