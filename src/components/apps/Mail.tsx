import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import user from "~/configs/user";

type MailFolder = "Inbox" | "Sent" | "Drafts" | "Starred" | "Trash";

interface MailMessage {
  id: string;
  folder: MailFolder;
  from: string;
  fromEmail: string;
  subject: string;
  preview: string;
  body: string;
  time: string;
  unread?: boolean;
  starred?: boolean;
  avatar: string;
}

const INITIAL_MESSAGES: MailMessage[] = [
  {
    id: "1",
    folder: "Inbox",
    from: "GitHub",
    fromEmail: "noreply@github.com",
    subject: "aanasmahfouz/figma-clone — PR merged",
    preview: "Real-time multiplayer canvas sync & Liveblocks cursors merged into main.",
    body: "Congratulations Anas!\n\nYour pull request on aanasmahfouz/figma-clone has been merged into main.\n\nChanges included:\n• Fabric.js vector shape engine\n• Liveblocks real-time multiplayer presence\n• Next.js 16 & TypeScript performance optimizations\n\nView repository: https://github.com/aanasmahfouz/figma-clone",
    time: "10:42 AM",
    unread: true,
    avatar: "🐙"
  },
  {
    id: "2",
    folder: "Inbox",
    from: "Vercel",
    fromEmail: "noreply@vercel.com",
    subject: "Deployment ready — town-team",
    preview: "Your project town-team has been deployed to production.",
    body: "Your project town-team has been deployed to production.\n\nDeployment URL: https://town-team-lovat.vercel.app\nBranch: main\nStatus: Ready\n\n60 FPS canvas lookbook scrubbing and GSAP ScrollTrigger animations are now live.",
    time: "10:38 AM",
    unread: true,
    avatar: "▲"
  },
  {
    id: "3",
    folder: "Inbox",
    from: "Engineering Recruiter",
    fromEmail: "talent@techstudio.io",
    subject: "Creative Frontend & Full-Stack Role",
    preview: "Hi Anas, I came across your portfolio and was impressed by your work.",
    body: `Hi ${user.firstName},\n\nI came across your GitHub (@${user.github}) and interactive macOS portfolio — the Liquid Glass UI and your GSAP/WebGL projects like Town Team and FigPro really stood out.\n\nWould you be available for a quick intro call this week? You can reach me directly or reply here.\n\nBest regards,\nEngineering Recruiting Team`,
    time: "9:15 AM",
    unread: true,
    starred: true,
    avatar: "T"
  },
  {
    id: "4",
    folder: "Inbox",
    from: user.name,
    fromEmail: user.email,
    subject: "Contact & Portfolio Details",
    preview: `Direct contact: ${user.email} · ${user.phone}`,
    body: `Contact Details — ${user.name}\n\n• Role: ${user.role}\n• Email: ${user.email}\n• Phone: ${user.phone} (${user.phoneRaw})\n• GitHub: ${user.githubUrl}\n• Location: ${user.location}`,
    time: "Yesterday",
    starred: true,
    avatar: "A"
  },
  {
    id: "5",
    folder: "Inbox",
    from: "npm",
    fromEmail: "npm@npmjs.com",
    subject: "Security audit: 0 vulnerabilities",
    preview: "Your macOS portfolio audit found no issues.",
    body: "Your weekly npm audit found:\n\n✓ 0 vulnerabilities\n✓ TypeScript strict checks passing\n✓ Production bundle ready\n\nKeep building!",
    time: "Dec 12",
    avatar: "i-ph:envelope-simple"
  }
];

const FOLDERS: MailFolder[] = ["Inbox", "Sent", "Drafts", "Starred", "Trash"];

export default function Mail() {
  const [messages, setMessages] = useState<MailMessage[]>(INITIAL_MESSAGES);
  const [selected, setSelected] = useState<string>(INITIAL_MESSAGES[0].id);
  const [activeFolder, setActiveFolder] = useState<MailFolder>("Inbox");
  const [search, setSearch] = useState("");
  const [composing, setComposing] = useState(false);
  const [composeTo, setComposeTo] = useState(user.email);
  const [composeSubject, setComposeSubject] = useState("");
  const [composeBody, setComposeBody] = useState("");

  const folderMessages = messages.filter((m) => {
    if (activeFolder === "Starred") return !!m.starred && m.folder !== "Trash";
    return m.folder === activeFolder;
  });

  const filtered = search.trim()
    ? folderMessages.filter((m) => {
        const q = search.toLowerCase();
        return (
          m.subject.toLowerCase().includes(q) ||
          m.from.toLowerCase().includes(q) ||
          m.fromEmail.toLowerCase().includes(q) ||
          m.preview.toLowerCase().includes(q) ||
          m.body.toLowerCase().includes(q)
        );
      })
    : folderMessages;

  const activeMsg = filtered.find((m) => m.id === selected) ?? filtered[0] ?? null;

  const handleSelectMessage = (id: string) => {
    setSelected(id);
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, unread: false } : m)));
  };

  const handleSend = () => {
    if (!composeSubject.trim() && !composeBody.trim()) return;
    const newMsg: MailMessage = {
      id: String(Date.now()),
      folder: "Sent",
      from: `To: ${composeTo.trim() || user.email}`,
      fromEmail: composeTo.trim() || user.email,
      subject: composeSubject.trim() || "(No Subject)",
      preview: composeBody.trim().slice(0, 80) || "Message sent",
      body: composeBody.trim(),
      time: "Just now",
      unread: false,
      avatar: "A"
    };
    setMessages((prev) => [newMsg, ...prev]);
    setComposeSubject("");
    setComposeBody("");
    setComposing(false);
    setActiveFolder("Sent");
    setSelected(newMsg.id);
  };

  const unreadCount = messages.filter((m) => m.folder === "Inbox" && m.unread).length;

  return (
    <div
      style={{
        display: "flex",
        height: "100%",
        position: "relative",
        background: "var(--c-bg-secondary)",
        borderRadius: "0 0 14px 14px",
        overflow: "hidden"
      }}
    >
      {/* Sidebar — folders */}
      <div
        style={{
          width: "160px",
          flexShrink: 0,
          background: "var(--lg-bg-tinted)",
          borderRight: "0.5px solid var(--c-border)",
          display: "flex",
          flexDirection: "column",
          padding: "8px 0"
        }}
      >
        <div
          style={{
            fontSize: "11px",
            fontWeight: 700,
            color: "var(--c-text-tertiary)",
            textTransform: "uppercase",
            letterSpacing: "0.5px",
            padding: "6px 14px 4px"
          }}
        >
          Mailboxes
        </div>
        {FOLDERS.map((folder) => (
          <div
            key={folder}
            onClick={() => setActiveFolder(folder)}
            style={{
              padding: "6px 14px",
              borderRadius: "7px",
              margin: "1px 6px",
              cursor: "default",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: activeFolder === folder ? "rgba(0,122,255,0.14)" : "transparent",
              color: activeFolder === folder ? "#007AFF" : "var(--c-text)",
              fontSize: "13px",
              transition: "background 0.15s ease"
            }}
          >
            <span>{folder}</span>
            {folder === "Inbox" && unreadCount > 0 && (
              <span
                style={{
                  background: "#007AFF",
                  color: "#fff",
                  borderRadius: "10px",
                  fontSize: "10px",
                  fontWeight: 600,
                  padding: "1px 6px",
                  minWidth: "18px",
                  textAlign: "center"
                }}
              >
                {unreadCount}
              </span>
            )}
          </div>
        ))}
        <div style={{ flex: 1 }} />
        <button
          onClick={() => setComposing(true)}
          style={{
            margin: "8px 12px",
            background: "#007AFF",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            padding: "7px",
            fontSize: "13px",
            fontWeight: 600,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "4px"
          }}
        >
          <span style={{ fontSize: "16px", lineHeight: 1 }}>+</span> Compose
        </button>
      </div>

      {/* Message list */}
      <div
        style={{
          width: "260px",
          flexShrink: 0,
          borderRight: "0.5px solid var(--c-border)",
          background: "var(--c-bg-secondary)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden"
        }}
      >
        <div style={{ padding: "8px 10px", borderBottom: "0.5px solid var(--c-border)" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "5px",
              background: "var(--c-bg-tertiary)",
              borderRadius: "7px",
              padding: "5px 8px"
            }}
          >
            <span className="i-ph:magnifying-glass" style={{ width: "11px", height: "11px", opacity: 0.5, color: "var(--c-text)" }} />
            <input
              placeholder="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                background: "none",
                border: "none",
                outline: "none",
                fontSize: "12px",
                width: "100%",
                color: "var(--c-text)"
              }}
            />
          </div>
        </div>

        <div style={{ overflowY: "auto", flex: 1 }}>
          {filtered.length === 0 ? (
            <div style={{ padding: "24px 12px", textAlign: "center", fontSize: "12px", color: "var(--c-text-tertiary)" }}>
              No messages in {activeFolder}
            </div>
          ) : (
            filtered.map((msg) => (
              <motion.div
                key={msg.id}
                onClick={() => handleSelectMessage(msg.id)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{
                  padding: "10px 14px",
                  borderBottom: "0.5px solid var(--c-border)",
                  cursor: "default",
                  background: activeMsg?.id === msg.id ? "rgba(0,122,255,0.12)" : "transparent",
                  transition: "background 0.12s ease",
                  position: "relative"
                }}
              >
                <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "50%",
                      background: msg.unread ? "rgba(0,122,255,0.15)" : "var(--c-bg-tertiary)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "16px",
                      flexShrink: 0,
                      fontWeight: 600,
                      color: msg.unread ? "#007AFF" : "var(--c-text-secondary)"
                    }}
                  >
                    {msg.avatar.startsWith("i-") ? (
                      <span className={msg.avatar} style={{ width: "18px", height: "18px" }} />
                    ) : (
                      msg.avatar
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span
                        style={{
                          fontSize: "13px",
                          fontWeight: msg.unread ? 700 : 500,
                          color: "var(--c-text)",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          flex: 1
                        }}
                      >
                        {msg.from}
                      </span>
                      <span style={{ fontSize: "10px", color: "var(--c-text-tertiary)", flexShrink: 0, marginLeft: "6px" }}>
                        {msg.time}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: "12px",
                        color: "var(--c-text)",
                        fontWeight: msg.unread ? 600 : 400,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        marginTop: "1px"
                      }}
                    >
                      {msg.subject}
                    </div>
                    <div
                      style={{
                        fontSize: "11px",
                        color: "var(--c-text-tertiary)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        marginTop: "1px"
                      }}
                    >
                      {msg.preview}
                    </div>
                  </div>
                </div>
                {msg.unread && (
                  <div
                    style={{
                      position: "absolute",
                      left: "6px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      background: "#007AFF"
                    }}
                  />
                )}
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* Message view */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {activeMsg ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeMsg.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="select-text"
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                padding: "24px 28px",
                overflowY: "auto",
                background: "var(--c-bg)"
              }}
            >
              <h2 style={{ fontSize: "20px", fontWeight: 700, color: "var(--c-text)", margin: "0 0 12px" }}>
                {activeMsg.subject}
              </h2>
              <div style={{ display: "flex", gap: "12px", alignItems: "center", marginBottom: "20px" }}>
                <div
                  style={{
                    width: "42px",
                    height: "42px",
                    borderRadius: "50%",
                    background: "rgba(0,122,255,0.12)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "18px",
                    fontWeight: 600,
                    color: "#007AFF"
                  }}
                >
                  {activeMsg.avatar.startsWith("i-") ? (
                    <span className={activeMsg.avatar} style={{ width: "20px", height: "20px" }} />
                  ) : (
                    activeMsg.avatar
                  )}
                </div>
                <div>
                  <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--c-text)" }}>{activeMsg.from}</div>
                  <div style={{ fontSize: "11px", color: "var(--c-text-tertiary)" }}>
                    {activeMsg.fromEmail} · {activeMsg.time}
                  </div>
                </div>
                {activeMsg.starred && (
                  <span style={{ marginLeft: "auto" }}>
                    <span className="i-ph:star-fill" style={{ width: "18px", height: "18px", color: "#FF9500" }} />
                  </span>
                )}
              </div>
              <div style={{ fontSize: "14px", lineHeight: "1.65", color: "var(--c-text)", whiteSpace: "pre-wrap" }}>
                {activeMsg.body}
              </div>
            </motion.div>
          </AnimatePresence>
        ) : (
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--c-text-tertiary)", fontSize: "14px", background: "var(--c-bg)" }}>
            Select a message
          </div>
        )}
      </div>

      {/* Compose overlay */}
      <AnimatePresence>
        {composing && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            style={{
              position: "absolute",
              bottom: "20px",
              right: "20px",
              width: "min(420px, calc(100% - 40px))",
              background: "var(--c-bg)",
              borderRadius: "12px",
              boxShadow: "0 16px 60px rgba(0,0,0,0.25), 0 4px 16px rgba(0,0,0,0.12)",
              border: "0.5px solid var(--c-border)",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              zIndex: 10
            }}
          >
            <div
              style={{
                padding: "10px 14px",
                background: "var(--c-bg-secondary)",
                borderBottom: "0.5px solid var(--c-border)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between"
              }}
            >
              <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--c-text)" }}>New Message</span>
              <button
                onClick={() => setComposing(false)}
                style={{ background: "none", border: "none", cursor: "pointer", fontSize: "16px", color: "var(--c-text-tertiary)", lineHeight: 1, padding: "2px" }}
              >
                ×
              </button>
            </div>

            <div style={{ padding: "8px 14px", borderBottom: "0.5px solid var(--c-border)", display: "flex", gap: "8px", alignItems: "center" }}>
              <span style={{ fontSize: "12px", color: "var(--c-text-tertiary)", width: "46px" }}>To:</span>
              <input
                value={composeTo}
                onChange={(e) => setComposeTo(e.target.value)}
                style={{ flex: 1, border: "none", outline: "none", fontSize: "13px", background: "transparent", color: "var(--c-text)" }}
              />
            </div>

            <div style={{ padding: "8px 14px", borderBottom: "0.5px solid var(--c-border)", display: "flex", gap: "8px", alignItems: "center" }}>
              <span style={{ fontSize: "12px", color: "var(--c-text-tertiary)", width: "46px" }}>Subject:</span>
              <input
                value={composeSubject}
                onChange={(e) => setComposeSubject(e.target.value)}
                placeholder="Subject"
                style={{ flex: 1, border: "none", outline: "none", fontSize: "13px", background: "transparent", color: "var(--c-text)" }}
              />
            </div>

            <textarea
              placeholder={`Write your message to ${user.name}...`}
              value={composeBody}
              onChange={(e) => setComposeBody(e.target.value)}
              style={{
                flex: 1,
                border: "none",
                outline: "none",
                resize: "none",
                fontSize: "13px",
                lineHeight: "1.6",
                color: "var(--c-text)",
                padding: "12px 14px",
                background: "transparent",
                height: "180px"
              }}
            />
            <div style={{ padding: "8px 14px", borderTop: "0.5px solid var(--c-border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <a
                href={`mailto:${encodeURIComponent(composeTo)}?subject=${encodeURIComponent(composeSubject)}&body=${encodeURIComponent(composeBody)}`}
                style={{ fontSize: "11px", color: "#007AFF", textDecoration: "none" }}
              >
                Open in Mail App
              </a>
              <button
                onClick={handleSend}
                style={{
                  background: "#007AFF",
                  color: "#fff",
                  border: "none",
                  borderRadius: "7px",
                  padding: "6px 16px",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer"
                }}
              >
                Send
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
