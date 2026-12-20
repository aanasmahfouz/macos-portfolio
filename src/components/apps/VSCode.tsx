import { useMemo, useState } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import user from "~/configs/user";

interface CodeFile {
  id: string;
  name: string;
  path: string;
  folder?: string;
  language: string;
  languageLabel: string;
  iconColor: string;
  repoUrl?: string;
  content: string;
}

const FILES: CodeFile[] = [
  {
    id: "readme",
    name: "README.md",
    path: "README.md",
    language: "markdown",
    languageLabel: "Markdown",
    iconColor: "#519ABA",
    repoUrl: user.githubUrl,
    content: `# ${user.name} — ${user.role}

Welcome to my interactive **macOS 26 Tahoe** portfolio workspace.

## About Me
- 📍 Based in **${user.location}**
- 💻 Stack: **Next.js, React, TypeScript, Svelte 5, Three.js, GSAP, Framer Motion, Fabric.js, Liveblocks**
- 📧 Email: \`${user.email}\`
- 📱 Phone: \`${user.phone}\`
- 🐙 GitHub: \`https://github.com/${user.github}\`

## Featured Repositories
| Project | Stack | Description |
| --- | --- | --- |
| **Toulon Fragrance** *(Private Repo)* | Next.js, Upstash Redis, Resend | Luxury Egyptian perfume house — [Live Demo](https://aanasmahfouz-toulon-fragrance.vercel.app/) |
| **Adham Portfolio** | Svelte 5, Three.js GLSL Shaders | Awwwards-inspired creative developer showcase |
| **FigPro** (\`figma-clone\`) | Next.js 16, Fabric.js, Liveblocks | Real-time collaborative vector design editor |
| **Yoom** (\`zoom-clone\`) | Next.js 15, Stream Video SDK, Clerk | Enterprise real-time video conferencing platform |
| **Town Team** | Vite, GSAP ScrollTrigger, Lenis | 60 FPS canvas-scrubbing fashion showcase |
| **Star Studio** | React, Locomotive Scroll, Framer Motion | Haute Couture & Avant-Garde fashion editorial |

> Open any file in the Explorer sidebar to inspect project architectures, or click **Source Control** to browse repositories on GitHub.
`,
  },
  {
    id: "toulon",
    name: "toulon-fragrance.ts",
    path: "src/projects/toulon-fragrance.ts",
    folder: "src/projects",
    language: "typescript",
    languageLabel: "TypeScript",
    iconColor: "#D4AF37",
    repoUrl: "https://aanasmahfouz-toulon-fragrance.vercel.app/",
    content: `// Toulon Fragrance (طولون — عطور مصرية فاخرة)
// Visibility: PRIVATE GitHub Repository
// Live Site:  https://aanasmahfouz-toulon-fragrance.vercel.app/

export const toulonFragrance = {
  brand: "Toulon Fragrance — طولون",
  repository: "Private on GitHub",
  liveUrl: "https://aanasmahfouz-toulon-fragrance.vercel.app/",
  stack: ["Next.js", "TypeScript", "RTL Arabic UI", "Upstash Redis", "Resend", "Vercel"],
  highlights: [
    "Luxury Egyptian & Oriental perfumery e-commerce storefront",
    "Bespoke Arabic typography & editorial product storytelling",
    "Edge caching via Upstash Redis & automated Resend email delivery",
  ],
} as const;
`,
  },
  {
    id: "profile",
    name: "profile.ts",
    path: "src/profile.ts",
    folder: "src",
    language: "typescript",
    languageLabel: "TypeScript",
    iconColor: "#3178C6",
    repoUrl: user.githubUrl,
    content: `export interface DeveloperProfile {
  name: string;
  role: string;
  location: string;
  contact: {
    email: string;
    phone: string;
    github: string;
  };
  coreStack: string[];
  creativeTech: string[];
  availableForWork: boolean;
}

export const anasMahfouz: DeveloperProfile = {
  name: "${user.name}",
  role: "${user.role}",
  location: "${user.location}",
  contact: {
    email: "${user.email}",
    phone: "${user.phone}",
    github: "${user.githubUrl}",
  },
  coreStack: [
    "Next.js 16",
    "React 19",
    "TypeScript",
    "Svelte 5",
    "Node.js",
    "Tailwind CSS",
  ],
  creativeTech: [
    "GSAP & ScrollTrigger",
    "Three.js & WebGL GLSL",
    "Framer Motion",
    "Fabric.js Canvas",
    "Lenis & Locomotive Scroll",
  ],
  availableForWork: true,
};
`,
  },
  {
    id: "figpro",
    name: "figpro.ts",
    path: "src/projects/figpro.ts",
    folder: "src/projects",
    language: "typescript",
    languageLabel: "TypeScript",
    iconColor: "#3178C6",
    repoUrl: "https://github.com/aanasmahfouz/figma-clone",
    content: `// FigPro — Real-Time Collaborative Vector Design Editor
// Repository: https://github.com/aanasmahfouz/figma-clone

import type { Canvas } from "fabric";

export interface MultiplayerCursor {
  connectionId: number;
  x: number;
  y: number;
  message?: string;
}

export interface FigProConfig {
  framework: "Next.js 16";
  engine: "Fabric.js";
  realtime: "Liveblocks";
  features: readonly string[];
}

export const figPro: FigProConfig = {
  framework: "Next.js 16",
  engine: "Fabric.js",
  realtime: "Liveblocks",
  features: [
    "Live multi-cursor presence & reactions",
    "Vector shapes, freeform drawing & image uploads",
    "Synchronized canvas state with Undo/Redo history",
    "Export workspace directly to PDF",
  ],
};

export function syncCanvasObject(canvas: Canvas, objectId: string, props: Record<string, unknown>) {
  const target = canvas.getObjects().find((obj) => (obj as any).objectId === objectId);
  if (!target) return;
  target.set(props);
  canvas.renderAll();
}
`,
  },
  {
    id: "yoom",
    name: "yoom.ts",
    path: "src/projects/yoom.ts",
    folder: "src/projects",
    language: "typescript",
    languageLabel: "TypeScript",
    iconColor: "#3178C6",
    repoUrl: "https://github.com/aanasmahfouz/zoom-clone",
    content: `// Yoom — Enterprise Real-Time Video Conferencing Platform
// Repository: https://github.com/aanasmahfouz/zoom-clone

export type MeetingLayout = "grid" | "speaker-left" | "speaker-right";

export interface MeetingSession {
  id: string;
  host: string;
  startsAt: Date;
  recordingEnabled: boolean;
  layout: MeetingLayout;
}

export const yoomStack = {
  framework: "Next.js 15 + React 19",
  video: "Stream Video SDK (WebRTC)",
  auth: "Clerk Authentication",
  styling: "Tailwind CSS + Shadcn UI",
} as const;

export function createInstantMeeting(host = "${user.name}"): MeetingSession {
  return {
    id: crypto.randomUUID(),
    host,
    startsAt: new Date(),
    recordingEnabled: true,
    layout: "grid",
  };
}
`,
  },
  {
    id: "town-team",
    name: "town-team.ts",
    path: "src/projects/town-team.ts",
    folder: "src/projects",
    language: "typescript",
    languageLabel: "TypeScript",
    iconColor: "#3178C6",
    repoUrl: "https://github.com/aanasmahfouz/town-team",
    content: `// Town Team — 60 FPS Canvas Scrubbing Fashion Experience
// Live: https://town-team-lovat.vercel.app
// Repository: https://github.com/aanasmahfouz/town-team

export interface ScrollFrameSequence {
  totalFrames: number;
  fps: 60;
  smoothing: "Lenis";
  triggers: "GSAP ScrollTrigger";
}

export const townTeamHero: ScrollFrameSequence = {
  totalFrames: 140,
  fps: 60,
  smoothing: "Lenis",
  triggers: "GSAP ScrollTrigger",
};

export function renderFrame(
  ctx: CanvasRenderingContext2D,
  frame: HTMLImageElement,
  width: number,
  height: number
) {
  ctx.clearRect(0, 0, width, height);
  const scale = Math.max(width / frame.width, height / frame.height);
  const x = (width - frame.width * scale) / 2;
  const y = (height - frame.height * scale) / 2;
  ctx.drawImage(frame, x, y, frame.width * scale, frame.height * scale);
}
`,
  },
  {
    id: "adham-shader",
    name: "adham-shader.glsl",
    path: "src/projects/adham-shader.glsl",
    folder: "src/projects",
    language: "glsl",
    languageLabel: "GLSL",
    iconColor: "#A855F7",
    repoUrl: "https://github.com/aanasmahfouz/adham-portfolio",
    content: `// Adham Portfolio — Custom WebGL Distortion Shader (Svelte 5 + Three.js)
// Live: https://adham-portfolio-pi.vercel.app
// Repository: https://github.com/aanasmahfouz/adham-portfolio

uniform float uTime;
uniform float uVelocity;
uniform sampler2D uTexture;
varying vec2 vUv;

void main() {
  vec2 uv = vUv;
  float wave = sin(uv.y * 8.0 + uTime * 1.4) * 0.012 * uVelocity;
  vec2 distortedUv = vec2(uv.x + wave, uv.y);

  float r = texture2D(uTexture, distortedUv + vec2(0.004 * uVelocity, 0.0)).r;
  float g = texture2D(uTexture, distortedUv).g;
  float b = texture2D(uTexture, distortedUv - vec2(0.004 * uVelocity, 0.0)).b;

  gl_FragColor = vec4(r, g, b, 1.0);
}
`,
  },
  {
    id: "package",
    name: "package.json",
    path: "package.json",
    language: "json",
    languageLabel: "JSON",
    iconColor: "#CBCB41",
    repoUrl: user.githubUrl,
    content: `{
  "name": "anas-mahfouz-macos-portfolio",
  "version": "26.0.0",
  "author": "${user.name} <${user.email}>",
  "homepage": "${user.githubUrl}",
  "dependencies": {
    "react": "^18.3.1",
    "framer-motion": "^11.1.7",
    "zustand": "^4.5.2",
    "react-markdown": "^9.0.1",
    "react-rnd": "^10.4.10"
  },
  "devDependencies": {
    "typescript": "^5.4.5",
    "unocss": "^0.59.4",
    "vite": "^5.4.21"
  }
}
`,
  },
];

const REPOS = [
  { name: "toulon-fragrance (Private)", label: "Toulon — Luxury Egyptian Perfume House (Live)", url: "https://aanasmahfouz-toulon-fragrance.vercel.app/" },
  { name: "adham-portfolio", label: "Adham Portfolio — Svelte 5 & Three.js", url: "https://github.com/aanasmahfouz/adham-portfolio" },
  { name: "figma-clone", label: "FigPro — Collaborative Design Editor", url: "https://github.com/aanasmahfouz/figma-clone" },
  { name: "zoom-clone", label: "Yoom — Real-Time Video Platform", url: "https://github.com/aanasmahfouz/zoom-clone" },
  { name: "town-team", label: "Town Team — 60 FPS Motion Showcase", url: "https://github.com/aanasmahfouz/town-team" },
  { name: "star-studio", label: "Star Studio — Avant-Garde Fashion", url: "https://github.com/aanasmahfouz/star-studio" },
  { name: "ralph-lauren-experience", label: "Ralph Lauren Editorial Experience", url: "https://github.com/aanasmahfouz/ralph-lauren-experience" },
  { name: "orvante-agency", label: "Orvante — Brand & Digital Agency", url: "https://github.com/aanasmahfouz/orvante-agency" },
  { name: "grilli", label: "Grilli — Fine Dining & 3D Parallax", url: "https://github.com/aanasmahfouz/grilli" },
  { name: "leon-vasari-filmography", label: "Leon Vasari — 3D VHS Filmography", url: "https://github.com/aanasmahfouz/leon-vasari-filmography" },
];

type ActivityTab = "explorer" | "search" | "git";

export default function VSCode() {
  const [activity, setActivity] = useState<ActivityTab>("explorer");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [openTabIds, setOpenTabIds] = useState<string[]>(["readme", "toulon", "adham-shader", "profile"]);
  const [activeId, setActiveId] = useState<string>("readme");
  const [projectsExpanded, setProjectsExpanded] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const activeFile = FILES.find((f) => f.id === activeId) ?? FILES[0];
  const openTabs = openTabIds
    .map((id) => FILES.find((f) => f.id === id))
    .filter((f): f is CodeFile => Boolean(f));

  const openFile = (id: string) => {
    if (!openTabIds.includes(id)) {
      setOpenTabIds((prev) => [...prev, id]);
    }
    setActiveId(id);
  };

  const closeTab = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = openTabIds.filter((t) => t !== id);
    setOpenTabIds(next);
    if (activeId === id) {
      setActiveId(next[next.length - 1] ?? "");
    }
  };

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const matches: { file: CodeFile; lineNum: number; preview: string }[] = [];
    for (const file of FILES) {
      const lines = file.content.split("\n");
      lines.forEach((line, idx) => {
        if (line.toLowerCase().includes(q)) {
          matches.push({ file, lineNum: idx + 1, preview: line.trim() });
        }
      });
    }
    return matches.slice(0, 30);
  }, [searchQuery]);

  const handleCopy = () => {
    if (!activeFile) return;
    navigator.clipboard?.writeText(activeFile.content).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }).catch(() => {});
  };

  const lineCount = activeFile ? activeFile.content.split("\n").length : 0;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        background: "#1e1e1e",
        color: "#cccccc",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        fontSize: "13px",
        userSelect: "none",
        overflow: "hidden",
      }}
    >
      {/* Main Workbench */}
      <div style={{ display: "flex", flex: 1, minHeight: 0, overflow: "hidden" }}>
        {/* Activity Bar */}
        <div
          style={{
            width: "48px",
            flexShrink: 0,
            background: "#333333",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "8px 0",
            borderRight: "1px solid #252526",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "4px", width: "100%" }}>
            {(
              [
                { id: "explorer", icon: "i-ph:files", title: "Explorer" },
                { id: "search", icon: "i-ph:magnifying-glass", title: "Search" },
                { id: "git", icon: "i-ph:git-branch", title: "Source Control (GitHub)" },
              ] as const
            ).map((item) => {
              const isActive = sidebarOpen && activity === item.id;
              return (
                <button
                  key={item.id}
                  title={item.title}
                  onClick={() => {
                    if (activity === item.id) {
                      setSidebarOpen((v) => !v);
                    } else {
                      setActivity(item.id);
                      setSidebarOpen(true);
                    }
                  }}
                  style={{
                    width: "48px",
                    height: "44px",
                    background: "transparent",
                    border: "none",
                    borderLeft: isActive ? "2px solid #ffffff" : "2px solid transparent",
                    color: isActive ? "#ffffff" : "#858585",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <span className={item.icon} style={{ width: "22px", height: "22px" }} />
                </button>
              );
            })}
          </div>

          <a
            href={user.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={`Open @${user.github} on GitHub`}
            style={{
              width: "48px",
              height: "44px",
              color: "#858585",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              textDecoration: "none",
            }}
          >
            <span className="i-ph:github-logo" style={{ width: "22px", height: "22px" }} />
          </a>
        </div>

        {/* Sidebar */}
        {sidebarOpen && (
          <div
            style={{
              width: "220px",
              flexShrink: 0,
              background: "#252526",
              borderRight: "1px solid #1e1e1e",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                padding: "10px 14px 8px",
                fontSize: "11px",
                fontWeight: 600,
                letterSpacing: "0.06em",
                color: "#bbbbbb",
                textTransform: "uppercase",
              }}
            >
              {activity === "explorer"
                ? "Explorer"
                : activity === "search"
                ? "Search"
                : "Source Control"}
            </div>

            {activity === "explorer" && (
              <div style={{ flex: 1, overflowY: "auto", paddingBottom: "12px" }}>
                <div
                  style={{
                    padding: "4px 10px",
                    fontSize: "11px",
                    fontWeight: 700,
                    color: "#e0e0e0",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                    letterSpacing: "0.03em",
                  }}
                >
                  <span className="i-ph:caret-down" style={{ width: "12px", height: "12px" }} />
                  ANAS MAHFOUZ
                </div>

                {/* Root files */}
                {FILES.filter((f) => !f.folder).map((file) => (
                  <button
                    key={file.id}
                    onClick={() => openFile(file.id)}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      gap: "7px",
                      padding: "4px 12px 4px 22px",
                      background: activeId === file.id ? "#37373d" : "transparent",
                      color: activeId === file.id ? "#ffffff" : "#cccccc",
                      border: "none",
                      cursor: "pointer",
                      textAlign: "left",
                      fontSize: "12.5px",
                    }}
                  >
                    <span className="i-ph:file-code" style={{ width: "14px", height: "14px", color: file.iconColor, flexShrink: 0 }} />
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {file.name}
                    </span>
                  </button>
                ))}

                {/* src/ folder */}
                <button
                  onClick={() => setProjectsExpanded((v) => !v)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    gap: "5px",
                    padding: "4px 12px 4px 18px",
                    background: "transparent",
                    color: "#cccccc",
                    border: "none",
                    cursor: "pointer",
                    textAlign: "left",
                    fontSize: "12.5px",
                  }}
                >
                  <span
                    className={projectsExpanded ? "i-ph:caret-down" : "i-ph:caret-right"}
                    style={{ width: "12px", height: "12px", flexShrink: 0 }}
                  />
                  <span className="i-ph:folder-open" style={{ width: "14px", height: "14px", color: "#dcb67a", flexShrink: 0 }} />
                  <span>src</span>
                </button>

                {projectsExpanded &&
                  FILES.filter((f) => f.folder).map((file) => (
                    <button
                      key={file.id}
                      onClick={() => openFile(file.id)}
                      style={{
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        gap: "7px",
                        padding: "4px 12px 4px 36px",
                        background: activeId === file.id ? "#37373d" : "transparent",
                        color: activeId === file.id ? "#ffffff" : "#cccccc",
                        border: "none",
                        cursor: "pointer",
                        textAlign: "left",
                        fontSize: "12.5px",
                      }}
                    >
                      <span className="i-ph:file-code" style={{ width: "14px", height: "14px", color: file.iconColor, flexShrink: 0 }} />
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {file.name}
                      </span>
                    </button>
                  ))}
              </div>
            )}

            {activity === "search" && (
              <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", padding: "0 10px 10px" }}>
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search workspace files..."
                  style={{
                    width: "100%",
                    background: "#3c3c3c",
                    color: "#ffffff",
                    border: "1px solid #007acc",
                    borderRadius: "3px",
                    padding: "5px 8px",
                    fontSize: "12px",
                    outline: "none",
                    marginBottom: "8px",
                    boxSizing: "border-box",
                  }}
                />
                <div style={{ flex: 1, overflowY: "auto" }}>
                  {searchQuery.trim() && searchResults.length === 0 && (
                    <div style={{ fontSize: "12px", color: "#858585", padding: "6px 2px" }}>
                      No matches found.
                    </div>
                  )}
                  {searchResults.map((m, idx) => (
                    <button
                      key={`${m.file.id}-${m.lineNum}-${idx}`}
                      onClick={() => openFile(m.file.id)}
                      style={{
                        width: "100%",
                        textAlign: "left",
                        background: "transparent",
                        border: "none",
                        padding: "5px 4px",
                        cursor: "pointer",
                        color: "#cccccc",
                        borderBottom: "1px solid rgba(255,255,255,0.05)",
                      }}
                    >
                      <div style={{ fontSize: "11px", color: "#4fc1ff", fontWeight: 600 }}>
                        {m.file.name}:{m.lineNum}
                      </div>
                      <div style={{ fontSize: "11px", color: "#a0a0a0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {m.preview}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activity === "git" && (
              <div style={{ flex: 1, overflowY: "auto", padding: "0 10px 12px" }}>
                <div style={{ fontSize: "11px", color: "#858585", marginBottom: "8px", padding: "0 4px" }}>
                  GitHub · @{user.github} ({REPOS.length} repos)
                </div>
                {REPOS.map((repo) => (
                  <a
                    key={repo.name}
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "block",
                      padding: "6px 8px",
                      borderRadius: "4px",
                      color: "#cccccc",
                      textDecoration: "none",
                      marginBottom: "2px",
                      background: "rgba(255,255,255,0.03)",
                    }}
                  >
                    <div style={{ fontSize: "12px", fontWeight: 600, color: "#4fc1ff" }}>
                      {repo.name}
                    </div>
                    <div style={{ fontSize: "11px", color: "#9a9a9a", marginTop: "1px" }}>
                      {repo.label}
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Editor Area */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, overflow: "hidden" }}>
          {/* Tabs Bar */}
          <div
            style={{
              height: "36px",
              background: "#252526",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: "1px solid #1e1e1e",
              overflowX: "auto",
            }}
          >
            <div style={{ display: "flex", height: "100%", overflowX: "auto" }}>
              {openTabs.map((tab) => {
                const isActive = tab.id === activeId;
                return (
                  <div
                    key={tab.id}
                    onClick={() => setActiveId(tab.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "7px",
                      padding: "0 12px",
                      height: "100%",
                      background: isActive ? "#1e1e1e" : "#2d2d2d",
                      color: isActive ? "#ffffff" : "#969696",
                      borderTop: isActive ? "1px solid #007acc" : "1px solid transparent",
                      borderRight: "1px solid #252526",
                      cursor: "pointer",
                      fontSize: "12.5px",
                      flexShrink: 0,
                    }}
                  >
                    <span className="i-ph:file-code" style={{ width: "13px", height: "13px", color: tab.iconColor }} />
                    <span>{tab.name}</span>
                    <button
                      onClick={(e) => closeTab(tab.id, e)}
                      aria-label={`Close ${tab.name}`}
                      style={{
                        background: "none",
                        border: "none",
                        color: "inherit",
                        cursor: "pointer",
                        padding: "0 2px",
                        fontSize: "13px",
                        opacity: 0.7,
                      }}
                    >
                      ×
                    </button>
                  </div>
                );
              })}
            </div>

            {activeId && activeFile && (
              <div style={{ display: "flex", alignItems: "center", gap: "6px", paddingRight: "10px", flexShrink: 0 }}>
                <button
                  onClick={handleCopy}
                  title="Copy file contents"
                  style={{
                    background: "rgba(255,255,255,0.08)",
                    border: "none",
                    borderRadius: "4px",
                    color: copied ? "#4ec9b0" : "#cccccc",
                    fontSize: "11px",
                    padding: "3px 8px",
                    cursor: "pointer",
                  }}
                >
                  {copied ? "Copied" : "Copy"}
                </button>
                <a
                  href={activeFile.repoUrl ?? user.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    background: "#007acc",
                    borderRadius: "4px",
                    color: "#ffffff",
                    fontSize: "11px",
                    padding: "3px 8px",
                    textDecoration: "none",
                  }}
                >
                  GitHub ↗
                </a>
              </div>
            )}
          </div>

          {/* Breadcrumb */}
          {activeId && activeFile ? (
            <>
              <div
                style={{
                  height: "24px",
                  background: "#1e1e1e",
                  padding: "0 14px",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "11.5px",
                  color: "#858585",
                  borderBottom: "1px solid rgba(255,255,255,0.04)",
                }}
              >
                <span>Anas Mahfouz</span>
                {activeFile.path.split("/").map((part) => (
                  <span key={part} style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                    <span>›</span>
                    <span style={{ color: "#cccccc" }}>{part}</span>
                  </span>
                ))}
              </div>

              {/* Code Content */}
              <div style={{ flex: 1, overflow: "auto", userSelect: "text" }}>
                <SyntaxHighlighter
                  language={activeFile.language}
                  style={vscDarkPlus}
                  showLineNumbers
                  customStyle={{
                    margin: 0,
                    padding: "12px 8px",
                    background: "#1e1e1e",
                    fontSize: "13px",
                    lineHeight: "1.6",
                    minHeight: "100%",
                  }}
                  lineNumberStyle={{
                    minWidth: "38px",
                    paddingRight: "14px",
                    color: "#6e7681",
                    userSelect: "none",
                  }}
                >
                  {activeFile.content}
                </SyntaxHighlighter>
              </div>
            </>
          ) : (
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "10px",
                color: "#6e7681",
              }}
            >
              <span className="i-ph:code" style={{ width: "48px", height: "48px", opacity: 0.35 }} />
              <div style={{ fontSize: "14px", color: "#9a9a9a" }}>
                {user.name} · Visual Studio Code
              </div>
              <div style={{ fontSize: "12px" }}>
                Select a file from the Explorer to inspect the code.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Status Bar */}
      <div
        style={{
          height: "22px",
          flexShrink: 0,
          background: "#007acc",
          color: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 10px",
          fontSize: "11px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
            <span className="i-ph:git-branch" style={{ width: "12px", height: "12px" }} />
            main
          </span>
          <span>0 Errors · 0 Warnings</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <span>Ln {lineCount}, Col 1</span>
          <span>Spaces: 2</span>
          <span>UTF-8</span>
          <span>{activeFile?.languageLabel ?? "Plain Text"}</span>
        </div>
      </div>
    </div>
  );
}
