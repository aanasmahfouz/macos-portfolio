import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useWindowSize } from "~/hooks/useWindowSize";
import { useStore } from "~/stores";

interface Note {
  id: string;
  title: string;
  body: string;
  date: string;
  dateISO?: string;
  pinned?: boolean;
  shared?: boolean;
  color?: string;
}

const INITIAL_NOTES: Note[] = [
  {
    id: "1",
    title: "macOS Tahoe",
    body: "Liquid Glass aesthetics, translucent depth, and responsive spring motion across the entire desktop.",
    date: "Thursday",
    dateISO: "2025-09-11",
    pinned: true,
    color: "#FFCC00",
  },
  {
    id: "2",
    title: "Creative Dev Roadmap",
    body: "1. FigPro real-time multiplayer vector tools\n2. Yoom WebRTC screen-sharing polish\n3. Town Team 60 FPS canvas scrubbing\n4. Three.js GLSL shader experiments",
    date: "Yesterday",
    dateISO: "2025-09-10",
    shared: true,
    color: "#34C759",
  },
  {
    id: "3",
    title: "Tech Stack Notes",
    body: "- Next.js 16 / React 19 / TypeScript\n- Svelte 5 & Three.js WebGL\n- GSAP ScrollTrigger & Lenis Smooth Scroll\n- Fabric.js, Liveblocks, Stream Video SDK",
    date: "Yesterday",
    dateISO: "2025-09-10",
    color: "#007AFF",
  },
  {
    id: "4",
    title: "macOS Sequoia",
    body: "The Toyota Sequoia is a full-size SUV manufactured by Toyota.",
    date: "10/24/24",
    dateISO: "2024-10-24",
  },
  {
    id: "5",
    title: "macOS Sonoma",
    body: "Sonoma is a city in Sonoma County, California.",
    date: "9/14/23",
    dateISO: "2023-09-14",
  },
  {
    id: "6",
    title: "macOS Ventura",
    body: "According to Wikipedia, Ventura is officially named San Buenaventura.",
    date: "10/21/22",
    dateISO: "2022-10-21",
  },
  {
    id: "7",
    title: "Reading List",
    body: "- Clean Code — Robert Martin\n- The Pragmatic Programmer\n- Refactoring UI — Adam Wathan & Steve Schoger",
    date: "10/21/21",
    dateISO: "2021-10-21",
  },
];

function dateBucket(note: Note): string {
  const iso = note.dateISO;
  if (!iso) {
    const d = note.date.toLowerCase();
    if (
      d === "today" ||
      d === "now" ||
      d === "thursday" ||
      d === "friday" ||
      d === "saturday" ||
      d === "sunday" ||
      d === "monday" ||
      d === "tuesday" ||
      d === "wednesday" ||
      d === "yesterday"
    )
      return "Previous 7 Days";
    return "Older";
  }
  const year = iso.slice(0, 4);
  const noteDate = new Date(iso);
  const now = new Date();
  const diffDays = (now.getTime() - noteDate.getTime()) / (1000 * 60 * 60 * 24);
  if (diffDays <= 7 && diffDays >= -1) return "Previous 7 Days";
  return /^\d{4}$/.test(year) ? year : "Older";
}

function groupNotes(notes: Note[]): { bucket: string; notes: Note[] }[] {
  const map: Record<string, Note[]> = {};
  for (const n of notes) {
    const b = dateBucket(n);
    if (!map[b]) map[b] = [];
    map[b].push(n);
  }
  const buckets = Object.keys(map).sort((a, b) => {
    if (a === "Previous 7 Days") return -1;
    if (b === "Previous 7 Days") return 1;
    if (a === "Older") return 1;
    if (b === "Older") return -1;
    return Number(b) - Number(a);
  });
  return buckets.map((b) => ({ bucket: b, notes: map[b] }));
}

interface NoteRowProps {
  note: Note;
  isSelected: boolean;
  dark: boolean;
  onSelect: (id: string) => void;
}

function NoteRow({ note, isSelected, dark, onSelect }: NoteRowProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      onClick={() => onSelect(note.id)}
      style={{
        padding: "9px 14px",
        borderRadius: "8px",
        margin: "1px 6px",
        cursor: "default",
        background: isSelected ? "rgba(255,204,0,0.22)" : "transparent",
        transition: "background 0.15s ease",
        display: "flex",
        gap: "8px",
        alignItems: "flex-start",
      }}
      onMouseEnter={(e) => {
        if (!isSelected)
          (e.currentTarget as HTMLElement).style.background = dark
            ? "rgba(255,255,255,0.06)"
            : "rgba(0,0,0,0.04)";
      }}
      onMouseLeave={(e) => {
        if (!isSelected)
          (e.currentTarget as HTMLElement).style.background = "transparent";
      }}
    >
      {note.color && (
        <div style={{ width: 3, borderRadius: 2, background: note.color, alignSelf: "stretch", flexShrink: 0 }} />
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: "13px",
            fontWeight: 600,
            color: dark ? "#f5f5f7" : "#1c1c1e",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {note.title || "Untitled"}
        </div>
        <div style={{ display: "flex", gap: "6px", marginTop: "1px" }}>
          <span style={{ fontSize: "11px", color: dark ? "rgba(255,255,255,0.45)" : "rgba(0,0,0,0.4)", flexShrink: 0 }}>
            {note.date}
          </span>
          <span
            style={{
              fontSize: "11px",
              color: dark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.35)",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {note.body.slice(0, 28) || "No additional text"}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

function GroupHeader({ label, dark }: { label: string; dark: boolean }) {
  return (
    <div
      style={{
        fontSize: "12px",
        fontWeight: 700,
        color: dark ? "rgba(255,255,255,0.45)" : "rgba(0,0,0,0.4)",
        padding: "8px 14px 3px",
        letterSpacing: "0.01em",
      }}
    >
      {label}
    </div>
  );
}

export default function Notes() {
  const dark = useStore((s) => s.dark);
  const [notes, setNotes] = useState<Note[]>(INITIAL_NOTES);
  const [selected, setSelected] = useState<string>(INITIAL_NOTES[0].id);
  const [search, setSearch] = useState("");
  const [activeSection, setActiveSection] = useState<"notes" | "shared">("notes");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const focusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { winWidth } = useWindowSize();
  const isMobile = winWidth < 768;
  const [mobileView, setMobileView] = useState<"sidebar" | "list" | "editor">("list");

  useEffect(() => {
    return () => {
      if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
    };
  }, []);

  const activeNote = notes.find((n) => n.id === selected);
  const sharedCount = notes.filter((n) => n.shared).length;

  const sectionNotes =
    activeSection === "shared" ? notes.filter((n) => n.shared) : notes;

  const filtered = search.trim()
    ? sectionNotes.filter(
        (n) =>
          n.title.toLowerCase().includes(search.toLowerCase()) ||
          n.body.toLowerCase().includes(search.toLowerCase())
      )
    : sectionNotes;

  const pinned = filtered.filter((n) => n.pinned);
  const regular = filtered.filter((n) => !n.pinned);
  const groups = groupNotes(regular);

  const updateNote = (field: "title" | "body", val: string) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === selected ? { ...n, [field]: val } : n))
    );
  };

  const newNote = () => {
    const id = Date.now().toString();
    const note: Note = {
      id,
      title: "New Note",
      body: "",
      date: "Now",
      dateISO: new Date().toISOString().slice(0, 10),
      shared: activeSection === "shared",
    };
    setNotes((prev) => [note, ...prev]);
    setSelected(id);
    if (isMobile) setMobileView("editor");
    if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
    focusTimerRef.current = setTimeout(() => textareaRef.current?.focus(), 100);
  };

  const deleteNote = (id: string) => {
    setNotes((prev) => {
      const remaining = prev.filter((n) => n.id !== id);
      if (selected === id) {
        setSelected(remaining[0]?.id ?? "");
        if (isMobile) setMobileView("list");
      }
      return remaining;
    });
  };

  const appendToBody = (snippet: string) => {
    if (!activeNote) return;
    const prefix = activeNote.body && !activeNote.body.endsWith("\n") ? "\n" : "";
    updateNote("body", `${activeNote.body}${prefix}${snippet}`);
    textareaRef.current?.focus();
  };

  const shareActiveNote = () => {
    if (!activeNote) return;
    navigator.clipboard?.writeText(`${activeNote.title}\n\n${activeNote.body}`).catch(() => {});
  };

  const toolbarIcons = [
    { icon: "i-ph:note-pencil", title: "New Note", action: newNote },
    { icon: "i-ph:text-aa", title: "Format", action: () => appendToBody("## ") },
    { icon: "i-ph:table", title: "Table", action: () => appendToBody("| Column 1 | Column 2 |\n| --- | --- |\n|  |  |") },
    { icon: "i-ph:check-square", title: "Checklist", action: () => appendToBody("- [ ] ") },
    { icon: "i-ph:paperclip", title: "Attachment", action: () => {} },
    { icon: "i-ph:tag", title: "Tags", action: () => appendToBody("#note ") },
    { icon: "i-ph:share-network", title: "Copy Note", action: shareActiveNote },
    { icon: "i-ph:dots-three", title: "More", action: () => {} },
  ];

  const textPrimary = dark ? "#f5f5f7" : "#1c1c1e";
  const textMuted = dark ? "rgba(255,255,255,0.45)" : "rgba(0,0,0,0.35)";
  const borderCol = dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)";
  const borderSubtle = dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
  const surfaceBg = dark ? "rgba(28,28,30,0.99)" : "rgba(250,250,248,0.99)";
  const sidebarBg = dark ? "rgba(34,34,36,0.99)" : "rgba(244,242,236,0.99)";
  const listBg = dark ? "rgba(31,31,33,0.99)" : "rgba(248,246,240,0.99)";
  const pillBg = dark ? "rgba(255,255,255,0.09)" : "rgba(0,0,0,0.07)";

  return (
    <div
      style={{
        display: "flex",
        height: "100%",
        background: surfaceBg,
        borderRadius: "0 0 14px 14px",
        overflow: "hidden",
      }}
    >
      {/* ── Left sidebar (iCloud/sections) ── */}
      {(!isMobile || mobileView === "sidebar") && (
        <div
          style={{
            width: isMobile ? "100%" : "180px",
            flexShrink: 0,
            borderRight: `0.5px solid ${borderCol}`,
            background: sidebarBg,
            display: "flex",
            flexDirection: "column",
            paddingTop: "8px",
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: "6px 12px 8px",
              borderBottom: `0.5px solid ${borderSubtle}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <span style={{ fontSize: "13px", fontWeight: 600, color: textPrimary }}>Notes</span>
            <button
              onClick={newNote}
              title="New Note"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "2px 4px",
                borderRadius: "5px",
                color: dark ? "#FFD60A" : "#886800",
              }}
            >
              <span className="i-ph:note-pencil" style={{ width: "16px", height: "16px" }} />
            </button>
          </div>

          {/* iCloud section */}
          <div style={{ padding: "10px 0 4px" }}>
            <div style={{ fontSize: "10px", fontWeight: 700, color: textMuted, textTransform: "uppercase", letterSpacing: "0.5px", padding: "0 12px 4px" }}>
              iCloud
            </div>
            <button
              onClick={() => {
                setActiveSection("notes");
                if (isMobile) setMobileView("list");
              }}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "5px 12px",
                width: "calc(100% - 8px)",
                background: activeSection === "notes" ? "rgba(0,122,255,0.14)" : "transparent",
                border: "none",
                borderRadius: "6px",
                margin: "0 4px",
                cursor: "pointer",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <img src="/img/icons/sf-icons/folder.svg" alt="Folder" style={{ width: "13px", height: "13px", opacity: 0.8 }} className="dark:invert" />
                <span style={{ fontSize: "12px", fontWeight: activeSection === "notes" ? 600 : 400, color: activeSection === "notes" ? "#007AFF" : textPrimary }}>
                  Notes
                </span>
              </div>
              <span style={{ fontSize: "11px", color: textMuted, background: pillBg, borderRadius: "8px", padding: "1px 6px" }}>
                {notes.length}
              </span>
            </button>
            <button
              onClick={() => {
                setActiveSection("shared");
                if (isMobile) setMobileView("list");
              }}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "5px 12px",
                width: "calc(100% - 8px)",
                margin: "0 4px",
                background: activeSection === "shared" ? "rgba(0,122,255,0.14)" : "transparent",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <img src="/img/icons/sf-icons/folder-user.svg" alt="Shared Folder" style={{ width: "13px", height: "13px", opacity: 0.6 }} className="dark:invert" />
                <span style={{ fontSize: "12px", fontWeight: activeSection === "shared" ? 600 : 400, color: activeSection === "shared" ? "#007AFF" : textPrimary }}>
                  Shared
                </span>
              </div>
              <span style={{ fontSize: "11px", color: textMuted, background: pillBg, borderRadius: "8px", padding: "1px 6px" }}>
                {sharedCount}
              </span>
            </button>
          </div>

          {/* Tags */}
          <div style={{ padding: "8px 12px 4px", borderTop: `0.5px solid ${borderSubtle}` }}>
            <div style={{ fontSize: "10px", fontWeight: 700, color: textMuted, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "6px" }}>
              Tags
            </div>
            <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" }}>
              {["All Tags", "#dev", "#macOS"].map((tag) => (
                <span
                  key={tag}
                  style={{
                    background: pillBg,
                    borderRadius: "12px",
                    padding: "3px 9px",
                    fontSize: "11px",
                    color: textPrimary,
                    cursor: "default",
                    userSelect: "none",
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Note list ── */}
      {(!isMobile || mobileView === "list") && (
        <div
          style={{
            width: isMobile ? "100%" : "220px",
            flexShrink: 0,
            borderRight: `0.5px solid ${borderCol}`,
            background: listBg,
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Search + new */}
          <div
            style={{
              padding: "8px 10px",
              borderBottom: `0.5px solid ${borderSubtle}`,
              display: "flex",
              gap: "6px",
              alignItems: "center",
            }}
          >
            {isMobile && (
              <button
                onClick={() => setMobileView("sidebar")}
                style={{ background: "none", border: "none", color: "#007AFF", fontSize: "13px", fontWeight: 500, cursor: "pointer", padding: "0 4px" }}
              >
                ‹ Folders
              </button>
            )}
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                gap: "5px",
                background: pillBg,
                borderRadius: "7px",
                padding: "4px 8px",
              }}
            >
              <img src="/img/icons/sf-icons/search.svg" alt="Search" style={{ width: "11px", height: "11px", opacity: 0.5 }} className="dark:invert" />
              <input
                ref={searchInputRef}
                placeholder="Search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ background: "none", border: "none", outline: "none", fontSize: "12px", width: "100%", color: textPrimary }}
              />
            </div>
            <button
              onClick={newNote}
              title="New Note"
              style={{
                background: "rgba(255,204,0,0.3)",
                border: "none",
                borderRadius: "7px",
                width: "28px",
                height: "28px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <span style={{ fontSize: "18px", lineHeight: 1, color: dark ? "#FFD60A" : "#886800" }}>+</span>
            </button>
          </div>

          {/* Grouped note list */}
          <div style={{ flex: 1, overflowY: "auto", paddingTop: "4px" }}>
            {pinned.length > 0 && (
              <>
                <GroupHeader label="Pinned" dark={dark} />
                {pinned.map((n) => (
                  <NoteRow
                    key={n.id}
                    note={n}
                    isSelected={selected === n.id}
                    dark={dark}
                    onSelect={(id) => {
                      setSelected(id);
                      if (isMobile) setMobileView("editor");
                    }}
                  />
                ))}
              </>
            )}
            <AnimatePresence>
              {groups.map(({ bucket, notes: gNotes }) => (
                <div key={bucket}>
                  <GroupHeader label={bucket} dark={dark} />
                  {gNotes.map((n) => (
                    <NoteRow
                      key={n.id}
                      note={n}
                      isSelected={selected === n.id}
                      dark={dark}
                      onSelect={(id) => {
                        setSelected(id);
                        if (isMobile) setMobileView("editor");
                      }}
                    />
                  ))}
                </div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* ── Editor ── */}
      {(!isMobile || mobileView === "editor") && (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", width: isMobile ? "100%" : "auto" }}>
          {activeNote ? (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
              {/* Editor toolbar */}
              {isMobile && (
                <button
                  onClick={() => setMobileView("list")}
                  style={{ padding: "8px 12px", background: "none", border: "none", color: "#007AFF", fontWeight: 500, display: "flex", alignItems: "center", gap: "4px", cursor: "pointer" }}
                >
                  ‹ Back
                </button>
              )}
              <div
                style={{
                  padding: "6px 12px",
                  borderBottom: `0.5px solid ${borderSubtle}`,
                  display: "flex",
                  alignItems: "center",
                  gap: "2px",
                  background: surfaceBg,
                }}
              >
                {toolbarIcons.map((t) => (
                  <button
                    key={t.title}
                    title={t.title}
                    onClick={t.action}
                    style={{
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      padding: "4px 6px",
                      borderRadius: "6px",
                      opacity: 0.65,
                      color: textPrimary,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "opacity 0.12s, background 0.12s",
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.opacity = "1";
                      (e.currentTarget as HTMLElement).style.background = pillBg;
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.opacity = "0.65";
                      (e.currentTarget as HTMLElement).style.background = "none";
                    }}
                  >
                    <span className={t.icon} style={{ width: "16px", height: "16px" }} />
                  </button>
                ))}
                <div style={{ flex: 1 }} />
                {/* Search in notes */}
                <button
                  title="Search"
                  onClick={() => searchInputRef.current?.focus()}
                  style={{ background: "none", border: "none", cursor: "pointer", padding: "4px 6px", borderRadius: "6px", opacity: 0.65 }}
                >
                  <img src="/img/icons/sf-icons/search.svg" alt="Search" style={{ width: "16px", height: "16px", opacity: 0.7 }} className="dark:invert" />
                </button>
                {/* Delete */}
                <button
                  onClick={() => deleteNote(activeNote.id)}
                  title="Delete"
                  style={{ background: "none", border: "none", cursor: "pointer", padding: "4px 6px", borderRadius: "6px", opacity: 0.55 }}
                >
                  <img src="/img/icons/sf-icons/trash.svg" alt="Trash" style={{ width: "14px", height: "14px", opacity: 0.7 }} className="dark:invert" />
                </button>
              </div>

              {/* Date */}
              <div style={{ fontSize: "11px", color: textMuted, padding: "10px 20px 0", textAlign: "center" }}>
                {activeNote.dateISO ?? activeNote.date}
              </div>

              {/* Title */}
              <input
                value={activeNote.title}
                onChange={(e) => updateNote("title", e.target.value)}
                className="font-display"
                style={{
                  border: "none",
                  outline: "none",
                  fontSize: "20px",
                  fontWeight: 700,
                  color: textPrimary,
                  padding: "8px 20px 4px",
                  background: "transparent",
                }}
              />

              {/* Body */}
              <textarea
                ref={textareaRef}
                value={activeNote.body}
                onChange={(e) => updateNote("body", e.target.value)}
                style={{
                  flex: 1,
                  border: "none",
                  outline: "none",
                  resize: "none",
                  fontSize: "14px",
                  lineHeight: "1.6",
                  color: textPrimary,
                  padding: "0 20px 20px",
                  background: "transparent",
                }}
              />
            </div>
          ) : (
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: textMuted, fontSize: "14px" }}>
              Select or create a note
            </div>
          )}
        </div>
      )}
    </div>
  );
}
