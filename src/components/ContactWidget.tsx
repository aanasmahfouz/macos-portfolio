import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import user from "~/configs/user";
import { useStore } from "~/stores";
import { submitPortfolioMessage, type MessageScope } from "~/utils/messagesApi";

interface ContactWidgetProps {
  openMessages?: () => void;
  hide?: boolean;
}

export default function ContactWidget({ openMessages, hide }: ContactWidgetProps) {
  const dark = useStore((s) => s.dark);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [text, setText] = useState("");
  const [website, setWebsite] = useState(""); // hidden anti-bot honeypot
  const [visibility, setVisibility] = useState<MessageScope>("private");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentInfo, setSentInfo] = useState<{ visibility: MessageScope } | null>(null);
  const openedAtRef = useRef<number>(Date.now());
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      openedAtRef.current = Date.now();
    }
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  if (hide) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanText = text.trim();

    if (cleanName.length < 2) {
      setError("Please enter your name (at least 2 characters).");
      return;
    }
    if (cleanText.length < 2) {
      setError("Please write a short message first.");
      return;
    }

    setSubmitting(true);
    const res = await submitPortfolioMessage({
      name: cleanName,
      email: cleanEmail || undefined,
      text: cleanText,
      visibility,
      website,
      startedAt: openedAtRef.current
    });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error || "Could not send your message. Please try again.");
      return;
    }

    setSentInfo({ visibility });
    setName("");
    setEmail("");
    setText("");
    window.dispatchEvent(new CustomEvent("portfolio:messageSent", { detail: { visibility } }));
  };

  const resetForm = () => {
    setSentInfo(null);
    setError(null);
    openedAtRef.current = Date.now();
  };

  const glassBg = dark ? "rgba(28, 28, 34, 0.82)" : "rgba(255, 255, 255, 0.84)";
  const glassBorder = dark ? "1px solid rgba(255,255,255,0.16)" : "1px solid rgba(0,0,0,0.1)";
  const textPrimary = dark ? "#f5f5f7" : "#1c1c1e";
  const textSecondary = dark ? "rgba(255,255,255,0.62)" : "rgba(0,0,0,0.55)";
  const inputBg = dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)";
  const inputBorder = dark ? "1px solid rgba(255,255,255,0.12)" : "1px solid rgba(0,0,0,0.08)";

  return (
    <div
      ref={containerRef}
      style={{
        position: "fixed",
        bottom: 18,
        right: 18,
        zIndex: 75,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: 10,
        pointerEvents: "auto"
      }}
    >
      <AnimatePresence>
        {open && (
          <motion.div
            key="contact-popover"
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            style={{
              width: "min(350px, calc(100vw - 28px))",
              background: glassBg,
              backdropFilter: "blur(40px) saturate(200%)",
              WebkitBackdropFilter: "blur(40px) saturate(200%)",
              border: glassBorder,
              borderRadius: 20,
              boxShadow:
                "0 20px 55px rgba(0,0,0,0.32), inset 0 1px 0 rgba(255,255,255,0.22)",
              overflow: "hidden",
              color: textPrimary
            }}
          >
            {/* Header */}
            <div
              style={{
                padding: "13px 15px",
                borderBottom: dark ? "0.5px solid rgba(255,255,255,0.1)" : "0.5px solid rgba(0,0,0,0.08)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                <div style={{ position: "relative", flexShrink: 0 }}>
                  <img
                    src={user.avatar}
                    alt={user.name}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      objectFit: "cover",
                      objectPosition: "center 22%",
                      border: "1.5px solid rgba(255,255,255,0.25)"
                    }}
                  />
                  <span
                    style={{
                      position: "absolute",
                      bottom: 0,
                      right: 0,
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      background: "#34C759",
                      border: `2px solid ${dark ? "#1c1c22" : "#ffffff"}`
                    }}
                  />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 700, lineHeight: 1.2 }}>
                    Message {user.name}
                  </div>
                  <div style={{ fontSize: 11, color: textSecondary, marginTop: 2 }}>
                    {user.location} · Direct &amp; Verified
                  </div>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close contact panel"
                onClick={() => setOpen(false)}
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: "50%",
                  border: "none",
                  background: dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)",
                  color: textSecondary,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <span className="i-ph:x-bold" style={{ width: 12, height: 12 }} />
              </button>
            </div>

            {/* Body */}
            <div style={{ padding: "14px 15px 15px" }}>
              {sentInfo ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  style={{ textAlign: "center", padding: "12px 6px 6px" }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: "50%",
                      background: "rgba(52, 199, 89, 0.16)",
                      color: "#34C759",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      margin: "0 auto 10px"
                    }}
                  >
                    <span className="i-ph:check-bold" style={{ width: 24, height: 24 }} />
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>Message Delivered!</div>
                  <div style={{ fontSize: 12, color: textSecondary, marginTop: 4, lineHeight: 1.5 }}>
                    {sentInfo.visibility === "private"
                      ? `Delivered privately to ${user.name}'s locked inbox & instant email alert sent.`
                      : `Posted to the Public Wall & ${user.name} was notified by email.`}
                  </div>

                  <div style={{ display: "flex", gap: 8, marginTop: 14, justifyContent: "center" }}>
                    <button
                      type="button"
                      onClick={resetForm}
                      style={{
                        padding: "7px 12px",
                        borderRadius: 10,
                        border: inputBorder,
                        background: inputBg,
                        color: textPrimary,
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: "pointer"
                      }}
                    >
                      Send Another
                    </button>
                    {openMessages && (
                      <button
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          openMessages();
                        }}
                        style={{
                          padding: "7px 12px",
                          borderRadius: 10,
                          border: "none",
                          background: "#007AFF",
                          color: "#fff",
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: "pointer"
                        }}
                      >
                        Open Messages
                      </button>
                    )}
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {/* Visibility Segmented Control */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 4,
                      padding: 3,
                      borderRadius: 11,
                      background: inputBg
                    }}
                  >
                    {(
                      [
                        { id: "private", label: "Private to Anas", icon: "i-ph:lock-simple-fill" },
                        { id: "public", label: "Public Wall", icon: "i-ph:globe" }
                      ] as const
                    ).map((opt) => {
                      const active = visibility === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setVisibility(opt.id)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 5,
                            padding: "6px 8px",
                            borderRadius: 8,
                            border: "none",
                            cursor: "pointer",
                            fontSize: 11.5,
                            fontWeight: active ? 600 : 500,
                            background: active ? "#007AFF" : "transparent",
                            color: active ? "#fff" : textSecondary,
                            transition: "all 0.16s ease"
                          }}
                        >
                          <span className={opt.icon} style={{ width: 13, height: 13 }} />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div style={{ fontSize: 11, color: textSecondary, marginTop: -4, paddingLeft: 2 }}>
                    {visibility === "private"
                      ? "🔒 Encrypted delivery — visible only to Anas after admin sign-in."
                      : "🌐 Appears on the Public Wall (visitors cannot edit or delete messages)."}
                  </div>

                  {/* Anti-bot hidden honeypot */}
                  <input
                    type="text"
                    name="website"
                    autoComplete="off"
                    tabIndex={-1}
                    aria-hidden="true"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
                  />

                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name *"
                    style={{
                      width: "100%",
                      padding: "8px 11px",
                      borderRadius: 10,
                      border: inputBorder,
                      background: inputBg,
                      color: textPrimary,
                      fontSize: 13,
                      outline: "none",
                      boxSizing: "border-box"
                    }}
                  />

                  <input
                    type="email"
                    maxLength={120}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email (optional, so Anas can reply)"
                    style={{
                      width: "100%",
                      padding: "8px 11px",
                      borderRadius: 10,
                      border: inputBorder,
                      background: inputBg,
                      color: textPrimary,
                      fontSize: 13,
                      outline: "none",
                      boxSizing: "border-box"
                    }}
                  />

                  <div style={{ position: "relative" }}>
                    <textarea
                      required
                      rows={3}
                      maxLength={1000}
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder={`Write your message to ${user.firstName}... *`}
                      style={{
                        width: "100%",
                        padding: "9px 11px 22px",
                        borderRadius: 10,
                        border: inputBorder,
                        background: inputBg,
                        color: textPrimary,
                        fontSize: 13,
                        lineHeight: 1.45,
                        resize: "none",
                        outline: "none",
                        boxSizing: "border-box",
                        fontFamily: "inherit"
                      }}
                    />
                    <span
                      style={{
                        position: "absolute",
                        right: 10,
                        bottom: 8,
                        fontSize: 10,
                        color: textSecondary
                      }}
                    >
                      {text.length}/1000
                    </span>
                  </div>

                  {error && (
                    <div
                      style={{
                        fontSize: 11.5,
                        color: "#FF453A",
                        background: "rgba(255,69,58,0.12)",
                        border: "1px solid rgba(255,69,58,0.28)",
                        borderRadius: 9,
                        padding: "7px 10px",
                        lineHeight: 1.4
                      }}
                    >
                      {error}
                    </div>
                  )}

                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: 2 }}>
                    <span style={{ fontSize: 10.5, color: textSecondary, display: "flex", alignItems: "center", gap: 4 }}>
                      <span className="i-ph:shield-check-fill" style={{ width: 13, height: 13, color: "#34C759" }} />
                      Rate-limited &amp; verified
                    </span>
                    <button
                      type="submit"
                      disabled={submitting || !name.trim() || !text.trim()}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        padding: "8px 16px",
                        borderRadius: 11,
                        border: "none",
                        background: submitting || !name.trim() || !text.trim() ? "rgba(0,122,255,0.45)" : "#007AFF",
                        color: "#fff",
                        fontSize: 12.5,
                        fontWeight: 600,
                        cursor: submitting || !name.trim() || !text.trim() ? "default" : "pointer",
                        transition: "background 0.15s ease"
                      }}
                    >
                      <span className="i-ph:paper-plane-tilt-fill" style={{ width: 13, height: 13 }} />
                      {submitting ? "Sending..." : "Send"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Contact Pill Button */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.04, y: -2 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setOpen((v) => !v)}
        aria-label="Contact Anas Mahfouz"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 9,
          padding: "7px 14px 7px 8px",
          borderRadius: 999,
          background: dark ? "rgba(28, 28, 34, 0.78)" : "rgba(255, 255, 255, 0.78)",
          backdropFilter: "blur(32px) saturate(200%)",
          WebkitBackdropFilter: "blur(32px) saturate(200%)",
          border: glassBorder,
          boxShadow:
            "0 8px 28px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.25)",
          color: textPrimary,
          cursor: "pointer"
        }}
      >
        <div style={{ position: "relative", flexShrink: 0 }}>
          <img
            src={user.avatar}
            alt={user.name}
            style={{
              width: 28,
              height: 28,
              borderRadius: "50%",
              objectFit: "cover",
              objectPosition: "center 22%"
            }}
          />
          <span
            style={{
              position: "absolute",
              bottom: -1,
              right: -1,
              width: 9,
              height: 9,
              borderRadius: "50%",
              background: "#34C759",
              border: `2px solid ${dark ? "#1c1c22" : "#ffffff"}`
            }}
          />
        </div>
        <span style={{ fontSize: 12.5, fontWeight: 600, letterSpacing: "-0.01em" }}>
          {open ? "Close" : "Contact Anas"}
        </span>
        <span
          className={open ? "i-ph:caret-down-bold" : "i-ph:chat-circle-dots-fill"}
          style={{ width: 15, height: 15, color: "#007AFF" }}
        />
      </motion.button>
    </div>
  );
}
