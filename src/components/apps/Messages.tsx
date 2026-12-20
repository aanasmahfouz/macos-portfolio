import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import user from "~/configs/user";
import { useStore } from "~/stores";
import {
  adminDeleteMessage,
  adminLogin,
  adminLogout,
  adminReplyMessage,
  fetchAdminMessages,
  fetchPublicMessages,
  submitPortfolioMessage,
  type MessageScope,
  type PortfolioMessage
} from "~/utils/messagesApi";

function formatTimestamp(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return "";
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function MessagesApp() {
  const dark = useStore((s) => s.dark);
  const [activeChannel, setActiveChannel] = useState<MessageScope>("public");
  const [publicMessages, setPublicMessages] = useState<PortfolioMessage[]>([]);
  const [privateMessages, setPrivateMessages] = useState<PortfolioMessage[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [offlineApi, setOfflineApi] = useState(false);
  const [search, setSearch] = useState("");

  // Public append-only composer state
  const [visitorName, setVisitorName] = useState("");
  const [visitorEmail, setVisitorEmail] = useState("");
  const [visitorText, setVisitorText] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sendSuccess, setSendSuccess] = useState(false);
  const composerReadyAtRef = useRef<number>(Date.now());

  // Admin unlock state
  const [adminPassword, setAdminPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Admin reply state
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    const pubRes = await fetchPublicMessages();
    if (pubRes.offlineApi) {
      setOfflineApi(true);
      setLoading(false);
      return;
    }
    setOfflineApi(false);

    if (pubRes.ok && pubRes.data) {
      setPublicMessages(pubRes.data.messages || []);
      const authed = Boolean(pubRes.data.authenticated);
      setIsAdmin(authed);

      if (authed) {
        const adminRes = await fetchAdminMessages();
        if (adminRes.ok && adminRes.data) {
          setPublicMessages(adminRes.data.publicMessages || []);
          setPrivateMessages(adminRes.data.privateMessages || []);
        }
      } else {
        setPrivateMessages([]);
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadMessages();
    composerReadyAtRef.current = Date.now();
  }, [loadMessages]);

  // Auto-refresh when a visitor sends a message from the floating Contact widget
  useEffect(() => {
    const onMessageSent = () => {
      void loadMessages();
    };
    window.addEventListener("portfolio:messageSent", onMessageSent);
    return () => window.removeEventListener("portfolio:messageSent", onMessageSent);
  }, [loadMessages]);

  const handleAdminUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminPassword.trim()) return;
    setAuthLoading(true);
    setAuthError(null);

    const res = await adminLogin(adminPassword);
    setAuthLoading(false);

    if (!res.ok) {
      setAuthError(res.error || "Incorrect admin password.");
      return;
    }

    setAdminPassword("");
    setIsAdmin(true);
    await loadMessages();
  };

  const handleAdminLock = async () => {
    await adminLogout();
    setIsAdmin(false);
    setPrivateMessages([]);
    setReplyingToId(null);
  };

  const handlePublicPost = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendError(null);
    setSendSuccess(false);

    if (visitorName.trim().length < 2) {
      setSendError("Please enter your name (at least 2 characters).");
      return;
    }
    if (visitorText.trim().length < 2) {
      setSendError("Please write a message first.");
      return;
    }

    setSending(true);
    const res = await submitPortfolioMessage({
      name: visitorName.trim(),
      email: visitorEmail.trim() || undefined,
      text: visitorText.trim(),
      visibility: "public",
      website: honeypot,
      startedAt: composerReadyAtRef.current
    });
    setSending(false);

    if (!res.ok) {
      setSendError(res.error || "Unable to post message right now.");
      return;
    }

    setVisitorText("");
    setSendSuccess(true);
    setTimeout(() => setSendSuccess(false), 3000);
    await loadMessages();
  };

  const handleSaveReply = async (id: string, scope: MessageScope) => {
    const cleanReply = replyDraft.trim();
    if (!cleanReply) return;
    setActionBusyId(id);
    const res = await adminReplyMessage(id, scope, cleanReply);
    setActionBusyId(null);
    if (res.ok) {
      setReplyingToId(null);
      setReplyDraft("");
      await loadMessages();
    }
  };

  const handleDelete = async (id: string, scope: MessageScope) => {
    setActionBusyId(id);
    const res = await adminDeleteMessage(id, scope);
    setActionBusyId(null);
    if (res.ok) {
      await loadMessages();
    }
  };

  const activeList = activeChannel === "public" ? publicMessages : privateMessages;
  const filteredList = search.trim()
    ? activeList.filter(
        (m) =>
          m.name.toLowerCase().includes(search.toLowerCase()) ||
          m.text.toLowerCase().includes(search.toLowerCase()) ||
          (m.email && m.email.toLowerCase().includes(search.toLowerCase()))
      )
    : activeList;

  const surfaceBg = dark ? "rgba(28,28,30,0.99)" : "rgba(248,248,250,0.99)";
  const sidebarBg = dark ? "rgba(36,36,38,0.98)" : "rgba(242,242,247,0.98)";
  const borderCol = dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)";
  const textPrimary = dark ? "#f5f5f7" : "#1c1c1e";
  const textSecondary = dark ? "rgba(255,255,255,0.55)" : "rgba(0,0,0,0.5)";
  const pillBg = dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)";

  return (
    <div
      style={{
        display: "flex",
        height: "100%",
        background: surfaceBg,
        borderRadius: "0 0 14px 14px",
        overflow: "hidden",
        color: textPrimary
      }}
    >
      {/* Sidebar */}
      <div
        style={{
          width: "235px",
          flexShrink: 0,
          borderRight: `0.5px solid ${borderCol}`,
          background: sidebarBg,
          display: "flex",
          flexDirection: "column"
        }}
      >
        {/* Search */}
        <div
          style={{
            padding: "10px",
            borderBottom: `0.5px solid ${borderCol}`,
            display: "flex",
            alignItems: "center",
            gap: "6px"
          }}
        >
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              gap: "6px",
              background: pillBg,
              borderRadius: "9px",
              padding: "5px 9px"
            }}
          >
            <span className="i-ph:magnifying-glass" style={{ width: 12, height: 12, opacity: 0.5 }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search messages"
              style={{
                background: "none",
                border: "none",
                outline: "none",
                fontSize: "12.5px",
                width: "100%",
                color: textPrimary
              }}
            />
          </div>
          <button
            type="button"
            title="Refresh"
            onClick={() => void loadMessages()}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#007AFF",
              padding: "4px",
              display: "flex",
              alignItems: "center"
            }}
          >
            <span className="i-ph:arrow-clockwise" style={{ width: 15, height: 15 }} />
          </button>
        </div>

        {/* Channels */}
        <div style={{ flex: 1, overflowY: "auto", padding: "6px 4px" }}>
          {(
            [
              {
                id: "public" as const,
                title: "Public Wall",
                subtitle: "Append-only visitor notes",
                icon: "i-ph:globe",
                gradient: "linear-gradient(135deg, #007AFF, #34C759)",
                count: publicMessages.length
              },
              {
                id: "private" as const,
                title: "Private Inbox",
                subtitle: isAdmin ? "Unlocked · Anas Only" : "Password protected",
                icon: isAdmin ? "i-ph:lock-open-fill" : "i-ph:lock-simple-fill",
                gradient: "linear-gradient(135deg, #5856D6, #AF52DE)",
                count: isAdmin ? privateMessages.length : undefined
              }
            ]
          ).map((ch) => {
            const active = activeChannel === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => setActiveChannel(ch.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "10px 10px",
                  background: active ? "rgba(0,122,255,0.14)" : "transparent",
                  border: "none",
                  cursor: "pointer",
                  textAlign: "left",
                  borderRadius: "10px",
                  margin: "2px 2px",
                  width: "calc(100% - 4px)",
                  transition: "background 0.15s ease"
                }}
              >
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: "50%",
                    background: ch.gradient,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    color: "#fff"
                  }}
                >
                  <span className={ch.icon} style={{ width: 18, height: 18 }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: textPrimary }}>
                      {ch.title}
                    </span>
                    {typeof ch.count === "number" && (
                      <span
                        style={{
                          fontSize: 10.5,
                          fontWeight: 700,
                          background: active ? "#007AFF" : pillBg,
                          color: active ? "#fff" : textSecondary,
                          borderRadius: 99,
                          padding: "1px 6px"
                        }}
                      >
                        {ch.count}
                      </span>
                    )}
                  </div>
                  <div
                    style={{
                      fontSize: 11.5,
                      color: textSecondary,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      marginTop: 1
                    }}
                  >
                    {ch.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Security Status Footer */}
        <div
          style={{
            padding: "10px 12px",
            borderTop: `0.5px solid ${borderCol}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 11,
            color: textSecondary
          }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <span
              className="i-ph:shield-check-fill"
              style={{ width: 13, height: 13, color: "#34C759" }}
            />
            {isAdmin ? "Admin Unlocked" : "Read-Only Wall"}
          </span>
          {isAdmin && (
            <button
              type="button"
              onClick={() => void handleAdminLock()}
              style={{
                background: "rgba(255,59,48,0.12)",
                color: "#FF3B30",
                border: "none",
                borderRadius: 6,
                padding: "3px 8px",
                fontSize: 11,
                fontWeight: 600,
                cursor: "pointer"
              }}
            >
              Lock
            </button>
          )}
        </div>
      </div>

      {/* Main Pane */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Header */}
        <div
          style={{
            padding: "10px 16px",
            borderBottom: `0.5px solid ${borderCol}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: surfaceBg
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                background:
                  activeChannel === "public"
                    ? "linear-gradient(135deg, #007AFF, #34C759)"
                    : "linear-gradient(135deg, #5856D6, #AF52DE)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff"
              }}
            >
              <span
                className={
                  activeChannel === "public"
                    ? "i-ph:globe"
                    : isAdmin
                    ? "i-ph:lock-open-fill"
                    : "i-ph:lock-simple-fill"
                }
                style={{ width: 16, height: 16 }}
              />
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>
                {activeChannel === "public" ? "Public Visitor Wall" : `${user.firstName}'s Private Inbox`}
              </div>
              <div style={{ fontSize: 11, color: textSecondary }}>
                {activeChannel === "public"
                  ? "Anyone can read & post · Only Anas can reply or moderate"
                  : isAdmin
                  ? "Authenticated via HttpOnly signed session · Upstash Redis + Resend"
                  : "Locked · Password required"}
              </div>
            </div>
          </div>

          {activeChannel === "private" && isAdmin && (
            <button
              type="button"
              onClick={() => void handleAdminLock()}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                background: pillBg,
                border: "none",
                borderRadius: 8,
                padding: "5px 10px",
                color: textPrimary,
                fontSize: 12,
                fontWeight: 500,
                cursor: "pointer"
              }}
            >
              <span className="i-ph:lock-simple" style={{ width: 13, height: 13 }} />
              Lock Inbox
            </button>
          )}
        </div>

        {/* Offline / Local Vite Notice */}
        {offlineApi && (
          <div
            style={{
              margin: "10px 16px 0",
              padding: "9px 12px",
              borderRadius: 10,
              background: "rgba(255,159,10,0.12)",
              border: "1px solid rgba(255,159,10,0.3)",
              fontSize: 12,
              color: dark ? "#FFD60A" : "#9A6700",
              display: "flex",
              alignItems: "center",
              gap: 8
            }}
          >
            <span className="i-ph:info" style={{ width: 16, height: 16, flexShrink: 0 }} />
            <span>
              Live Redis &amp; Resend API endpoints activate automatically on Vercel (or locally via{" "}
              <code>vercel dev</code>).
            </span>
          </div>
        )}

        {/* Private Channel Locked Screen */}
        {activeChannel === "private" && !isAdmin ? (
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 24
            }}
          >
            <motion.form
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handleAdminUnlock}
              style={{
                width: "100%",
                maxWidth: 320,
                padding: "24px 22px",
                borderRadius: 18,
                background: dark ? "rgba(44,44,48,0.8)" : "rgba(255,255,255,0.92)",
                border: `1px solid ${borderCol}`,
                boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
                textAlign: "center"
              }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: "50%",
                  overflow: "hidden",
                  margin: "0 auto 12px",
                  border: "2px solid rgba(0,122,255,0.4)"
                }}
              >
                <img
                  src={user.avatar}
                  alt={user.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 22%" }}
                />
              </div>
              <div style={{ fontSize: 15, fontWeight: 700 }}>{user.name}</div>
              <div style={{ fontSize: 12, color: textSecondary, marginTop: 4, marginBottom: 16 }}>
                Enter your admin password to unlock private messages &amp; moderation controls.
              </div>

              <input
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="Admin Password"
                autoComplete="current-password"
                style={{
                  width: "100%",
                  padding: "9px 12px",
                  borderRadius: 10,
                  border: `1px solid ${borderCol}`,
                  background: pillBg,
                  color: textPrimary,
                  fontSize: 13.5,
                  outline: "none",
                  boxSizing: "border-box",
                  textAlign: "center"
                }}
              />

              {authError && (
                <div style={{ fontSize: 11.5, color: "#FF453A", marginTop: 8 }}>{authError}</div>
              )}

              <button
                type="submit"
                disabled={authLoading || !adminPassword.trim()}
                style={{
                  width: "100%",
                  marginTop: 12,
                  padding: "9px 14px",
                  borderRadius: 10,
                  border: "none",
                  background: "#007AFF",
                  color: "#fff",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: authLoading || !adminPassword.trim() ? "default" : "pointer",
                  opacity: authLoading || !adminPassword.trim() ? 0.5 : 1
                }}
              >
                {authLoading ? "Verifying..." : "Unlock Private Inbox"}
              </button>
            </motion.form>
          </div>
        ) : (
          <>
            {/* Message Stream */}
            <div
              style={{
                flex: 1,
                overflowY: "auto",
                padding: "16px",
                display: "flex",
                flexDirection: "column",
                gap: "12px"
              }}
            >
              {loading ? (
                <div style={{ textAlign: "center", color: textSecondary, padding: "40px 0", fontSize: 13 }}>
                  Loading messages...
                </div>
              ) : filteredList.length === 0 ? (
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                    color: textSecondary,
                    padding: "36px 20px",
                    gap: 8
                  }}
                >
                  <span
                    className={activeChannel === "public" ? "i-ph:chat-teardrop-dots" : "i-ph:tray"}
                    style={{ width: 38, height: 38, opacity: 0.45 }}
                  />
                  <div style={{ fontSize: 14, fontWeight: 600, color: textPrimary }}>
                    {activeChannel === "public" ? "No messages yet" : "Private inbox is empty"}
                  </div>
                  <div style={{ fontSize: 12, maxWidth: 290, lineHeight: 1.5 }}>
                    {activeChannel === "public"
                      ? `Be the first to leave ${user.name} a public note below, or click "Contact Anas" at the bottom-right to send a private message.`
                      : "Private messages sent by visitors via the Contact widget will appear here."}
                  </div>
                </div>
              ) : (
                <AnimatePresence>
                  {filteredList.map((msg) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      style={{
                        padding: "12px 14px",
                        borderRadius: 14,
                        background: dark ? "rgba(44,44,48,0.75)" : "#ffffff",
                        border: `0.5px solid ${borderCol}`,
                        boxShadow: "0 2px 8px rgba(0,0,0,0.04)"
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                          <div
                            style={{
                              width: 28,
                              height: 28,
                              borderRadius: "50%",
                              background: "linear-gradient(135deg, #007AFF, #5856D6)",
                              color: "#fff",
                              fontSize: 11,
                              fontWeight: 700,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0
                            }}
                          >
                            {getInitials(msg.name)}
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: 13, fontWeight: 600 }}>{msg.name}</div>
                            {isAdmin && msg.email && (
                              <a
                                href={`mailto:${msg.email}`}
                                style={{ fontSize: 11, color: "#007AFF", textDecoration: "none" }}
                              >
                                {msg.email}
                              </a>
                            )}
                          </div>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                          <span style={{ fontSize: 11, color: textSecondary }}>
                            {formatTimestamp(msg.createdAt)}
                          </span>
                          {isAdmin && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setReplyingToId(replyingToId === msg.id ? null : msg.id);
                                  setReplyDraft(msg.reply || "");
                                }}
                                style={{
                                  background: "rgba(0,122,255,0.12)",
                                  color: "#007AFF",
                                  border: "none",
                                  borderRadius: 6,
                                  padding: "3px 7px",
                                  fontSize: 11,
                                  fontWeight: 600,
                                  cursor: "pointer"
                                }}
                              >
                                Reply
                              </button>
                              <button
                                type="button"
                                disabled={actionBusyId === msg.id}
                                onClick={() => void handleDelete(msg.id, activeChannel)}
                                style={{
                                  background: "rgba(255,59,48,0.12)",
                                  color: "#FF3B30",
                                  border: "none",
                                  borderRadius: 6,
                                  padding: "3px 7px",
                                  fontSize: 11,
                                  fontWeight: 600,
                                  cursor: "pointer"
                                }}
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      <div
                        style={{
                          marginTop: 8,
                          fontSize: 13.5,
                          lineHeight: 1.5,
                          whiteSpace: "pre-wrap",
                          wordBreak: "break-word"
                        }}
                      >
                        {msg.text}
                      </div>

                      {/* Verified Admin Reply */}
                      {msg.reply && (
                        <div
                          style={{
                            marginTop: 10,
                            padding: "9px 12px",
                            borderRadius: 12,
                            background: "linear-gradient(135deg, rgba(0,122,255,0.14), rgba(88,86,214,0.12))",
                            borderLeft: "3px solid #007AFF"
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, fontWeight: 700, color: "#007AFF" }}>
                            <span>{user.name}</span>
                            <span className="i-ph:seal-check-fill" style={{ width: 13, height: 13 }} />
                            {msg.repliedAt && (
                              <span style={{ fontWeight: 400, color: textSecondary, marginLeft: "auto", fontSize: 10.5 }}>
                                {formatTimestamp(msg.repliedAt)}
                              </span>
                            )}
                          </div>
                          <div style={{ marginTop: 4, fontSize: 13, lineHeight: 1.45, whiteSpace: "pre-wrap" }}>
                            {msg.reply}
                          </div>
                        </div>
                      )}

                      {/* Admin Inline Reply Editor */}
                      {isAdmin && replyingToId === msg.id && (
                        <div style={{ marginTop: 10, display: "flex", gap: 6 }}>
                          <input
                            value={replyDraft}
                            onChange={(e) => setReplyDraft(e.target.value)}
                            placeholder={`Reply as ${user.name}...`}
                            style={{
                              flex: 1,
                              padding: "6px 10px",
                              borderRadius: 8,
                              border: `1px solid ${borderCol}`,
                              background: pillBg,
                              color: textPrimary,
                              fontSize: 12.5,
                              outline: "none"
                            }}
                          />
                          <button
                            type="button"
                            disabled={actionBusyId === msg.id || !replyDraft.trim()}
                            onClick={() => void handleSaveReply(msg.id, activeChannel)}
                            style={{
                              background: "#007AFF",
                              color: "#fff",
                              border: "none",
                              borderRadius: 8,
                              padding: "6px 12px",
                              fontSize: 12,
                              fontWeight: 600,
                              cursor: "pointer"
                            }}
                          >
                            Save
                          </button>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {/* Public Wall Append-Only Composer */}
            {activeChannel === "public" && (
              <form
                onSubmit={handlePublicPost}
                style={{
                  padding: "10px 12px",
                  borderTop: `0.5px solid ${borderCol}`,
                  background: surfaceBg,
                  display: "flex",
                  flexDirection: "column",
                  gap: 7
                }}
              >
                {/* Hidden Honeypot */}
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  aria-hidden="true"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
                />

                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    value={visitorName}
                    onChange={(e) => setVisitorName(e.target.value)}
                    maxLength={60}
                    placeholder="Your name *"
                    style={{
                      width: "36%",
                      padding: "6px 11px",
                      borderRadius: 16,
                      border: "none",
                      background: pillBg,
                      color: textPrimary,
                      fontSize: 12.5,
                      outline: "none"
                    }}
                  />
                  <input
                    type="email"
                    value={visitorEmail}
                    onChange={(e) => setVisitorEmail(e.target.value)}
                    maxLength={120}
                    placeholder="Email (optional, kept private)"
                    style={{
                      flex: 1,
                      padding: "6px 11px",
                      borderRadius: 16,
                      border: "none",
                      background: pillBg,
                      color: textPrimary,
                      fontSize: 12.5,
                      outline: "none"
                    }}
                  />
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <input
                    value={visitorText}
                    onChange={(e) => setVisitorText(e.target.value)}
                    maxLength={1000}
                    placeholder={`Leave a public message for ${user.name}...`}
                    style={{
                      flex: 1,
                      padding: "7px 14px",
                      borderRadius: 20,
                      border: "none",
                      background: pillBg,
                      color: textPrimary,
                      fontSize: 13.5,
                      outline: "none"
                    }}
                  />
                  <button
                    type="submit"
                    disabled={sending || !visitorName.trim() || !visitorText.trim()}
                    aria-label="Send message"
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: "50%",
                      background:
                        !sending && visitorName.trim() && visitorText.trim()
                          ? "#007AFF"
                          : dark
                          ? "rgba(255,255,255,0.12)"
                          : "rgba(0,0,0,0.15)",
                      border: "none",
                      cursor:
                        !sending && visitorName.trim() && visitorText.trim() ? "pointer" : "default",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 14,
                      color: "#fff",
                      flexShrink: 0
                    }}
                  >
                    ↑
                  </button>
                </div>

                {(sendError || sendSuccess) && (
                  <div
                    style={{
                      fontSize: 11.5,
                      color: sendError ? "#FF453A" : "#34C759",
                      paddingLeft: 6
                    }}
                  >
                    {sendError || "Message posted! Anas was also notified by email."}
                  </div>
                )}
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
