import crypto from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";

export type MessageScope = "public" | "private";

export interface StoredMessage {
  id: string;
  name: string;
  email?: string;
  text: string;
  visibility: MessageScope;
  createdAt: string;
  reply?: string;
  repliedAt?: string;
}

export interface PublicMessage {
  id: string;
  name: string;
  text: string;
  visibility: "public";
  createdAt: string;
  reply?: string;
  repliedAt?: string;
}

const KEY_PREFIX = "macos_portfolio:v1";
export const KEYS = {
  publicMessages: `${KEY_PREFIX}:messages:public`,
  privateMessages: `${KEY_PREFIX}:messages:private`,
  rateLimit: (bucket: string, ipHash: string) => `${KEY_PREFIX}:rl:${bucket}:${ipHash}`
} as const;

export const MAX_STORED_MESSAGES = 200;
const SESSION_COOKIE_NAME = "anas_inbox_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours
const MAX_BODY_BYTES = 8 * 1024; // 8 KB

// ─── Security Headers & JSON Response ────────────────────────────────────────

export function applyApiSecurityHeaders(res: ServerResponse): void {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
}

export function sendJson(res: ServerResponse, statusCode: number, data: Record<string, unknown>): void {
  applyApiSecurityHeaders(res);
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(data));
}

// ─── Strict Origin / CSRF Validation ─────────────────────────────────────────

export function isAllowedOrigin(req: IncomingMessage): boolean {
  const host = (req.headers["x-forwarded-host"] || req.headers.host || "").toString().split(",")[0].trim().toLowerCase();
  if (!host) return false;

  const origin = req.headers.origin;
  const referer = req.headers.referer;
  const checkUrl = origin || referer;

  if (!checkUrl) {
    // Mutating requests from browsers always include Origin or Referer
    return false;
  }

  try {
    const parsed = new URL(checkUrl);
    if (parsed.host.toLowerCase() === host) return true;

    const extraAllowed = (process.env.ALLOWED_ORIGIN || "")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    if (extraAllowed.includes(parsed.origin.toLowerCase())) return true;
    return false;
  } catch {
    return false;
  }
}

// ─── Body Parser with Hard Size Cap ──────────────────────────────────────────

export async function readJsonBody(req: IncomingMessage): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; status: number; error: string }> {
  const contentType = (req.headers["content-type"] || "").toLowerCase();
  if (!contentType.includes("application/json")) {
    return { ok: false, status: 415, error: "Content-Type must be application/json." };
  }

  // Handle frameworks that pre-parse req.body
  const preParsed = (req as IncomingMessage & { body?: unknown }).body;
  if (preParsed && typeof preParsed === "object" && !Buffer.isBuffer(preParsed)) {
    return { ok: true, data: preParsed as Record<string, unknown> };
  }

  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let total = 0;
    let settled = false;

    req.on("data", (chunk: Buffer) => {
      if (settled) return;
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        settled = true;
        resolve({ ok: false, status: 413, error: "Request body too large." });
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      if (settled) return;
      settled = true;
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        if (!raw.trim()) {
          resolve({ ok: false, status: 400, error: "Empty JSON payload." });
          return;
        }
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          resolve({ ok: false, status: 400, error: "Payload must be a JSON object." });
          return;
        }
        resolve({ ok: true, data: parsed as Record<string, unknown> });
      } catch {
        resolve({ ok: false, status: 400, error: "Malformed JSON payload." });
      }
    });

    req.on("error", () => {
      if (settled) return;
      settled = true;
      resolve({ ok: false, status: 400, error: "Failed to read request body." });
    });

    if (typeof req.resume === "function") {
      req.resume();
    }
  });
}

// ─── Input Sanitization & Validation ─────────────────────────────────────────

export function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  let cleaned = "";
  for (const ch of value) {
    const code = ch.charCodeAt(0);
    // Keep \t (9) and \n (10); normalize \r (13) to \n; drop control chars & bidi overrides
    if (code === 13) {
      cleaned += "\n";
      continue;
    }
    if (code === 9 || code === 10) {
      cleaned += ch;
      continue;
    }
    if (code < 32 || code === 127) continue;
    if ((code >= 0x202a && code <= 0x202e) || (code >= 0x2066 && code <= 0x2069)) continue;
    cleaned += ch;
  }
  return cleaned.replace(/\n{3,}/g, "\n\n").trim().slice(0, maxLen);
}

export function isValidEmail(email: string): boolean {
  if (!email) return true;
  if (email.length > 120) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ─── Privacy-Preserving Client IP Hashing ────────────────────────────────────

export function getClientIpHash(req: IncomingMessage): string {
  const forwarded = req.headers["x-forwarded-for"];
  const firstForwarded = Array.isArray(forwarded)
    ? forwarded[0]
    : typeof forwarded === "string"
    ? forwarded.split(",")[0]
    : "";
  const rawIp =
    (firstForwarded || req.headers["x-real-ip"] || req.socket?.remoteAddress || "unknown")
      .toString()
      .trim();

  const salt = process.env.SESSION_SECRET || "macos-portfolio-ip-salt";
  return crypto.createHmac("sha256", salt).update(rawIp).digest("hex").slice(0, 24);
}

// ─── Upstash Redis REST Client ───────────────────────────────────────────────

function getUpstashConfig(): { url: string; token: string } {
  const url = (process.env.UPSTASH_REDIS_REST_URL || "").replace(/\/+$/, "");
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || "";
  if (!url || !token) {
    throw new Error("Upstash Redis environment variables are not configured.");
  }
  return { url, token };
}

export async function redisCommand<T = unknown>(...args: (string | number)[]): Promise<T> {
  const { url, token } = getUpstashConfig();
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(args)
  });

  if (!res.ok) {
    throw new Error(`Redis REST request failed (${res.status}).`);
  }

  const json = (await res.json()) as { result?: T; error?: string };
  if (json.error) {
    throw new Error(`Redis error: ${json.error}`);
  }
  return json.result as T;
}

export async function redisPipeline(commands: (string | number)[][]): Promise<Array<{ result?: unknown; error?: string }>> {
  const { url, token } = getUpstashConfig();
  const res = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(commands)
  });

  if (!res.ok) {
    throw new Error(`Redis pipeline failed (${res.status}).`);
  }

  return (await res.json()) as Array<{ result?: unknown; error?: string }>;
}

// ─── Distributed Rate Limiter (Upstash Redis) ────────────────────────────────

export async function checkRateLimit(
  req: IncomingMessage,
  bucket: string,
  limit: number,
  windowSec: number
): Promise<{ allowed: boolean; remaining: number; retryAfter: number }> {
  const ipHash = getClientIpHash(req);
  const key = KEYS.rateLimit(bucket, ipHash);

  const results = await redisPipeline([
    ["INCR", key],
    ["TTL", key]
  ]);

  const count = Number(results[0]?.result ?? 1);
  let ttl = Number(results[1]?.result ?? -1);

  if (count === 1 || ttl < 0) {
    await redisCommand("EXPIRE", key, windowSec);
    ttl = windowSec;
  }

  const allowed = count <= limit;
  return {
    allowed,
    remaining: Math.max(0, limit - count),
    retryAfter: Math.max(1, ttl)
  };
}

export async function resetRateLimit(req: IncomingMessage, bucket: string): Promise<void> {
  const ipHash = getClientIpHash(req);
  await redisCommand("DEL", KEYS.rateLimit(bucket, ipHash)).catch(() => {});
}

// ─── Timing-Safe Admin Authentication & Signed HttpOnly Session Cookies ──────

function getSigningSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 16) return secret;
  const pw = process.env.ADMIN_PASSWORD || "";
  const redisTok = process.env.UPSTASH_REDIS_REST_TOKEN || "";
  if (!pw && !redisTok) {
    throw new Error("SESSION_SECRET is not configured.");
  }
  return crypto
    .createHash("sha256")
    .update(`macos-portfolio-session:${pw}:${redisTok}`)
    .digest("hex");
}

function sha256Digest(input: string, domain: string): Buffer {
  return crypto.createHash("sha256").update(`${domain}:${input}`).digest();
}

export function verifyAdminPassword(candidate: string): boolean {
  const expected = process.env.ADMIN_PASSWORD || "";
  if (!expected || !candidate) return false;
  const a = sha256Digest(candidate, "anas-admin-pw");
  const b = sha256Digest(expected, "anas-admin-pw");
  return crypto.timingSafeEqual(a, b);
}

function signTokenPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(payloadB64)
    .digest("base64url");
}

function isSecureRequest(req: IncomingMessage): boolean {
  const proto = (req.headers["x-forwarded-proto"] || "").toString().toLowerCase();
  const host = (req.headers.host || "").toLowerCase();
  if (proto === "https") return true;
  if (host.startsWith("localhost") || host.startsWith("127.0.0.1")) return false;
  return true;
}

export function setAdminSessionCookie(req: IncomingMessage, res: ServerResponse): void {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload = {
    role: "admin",
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SECONDS,
    nonce: crypto.randomBytes(8).toString("hex")
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signTokenPayload(payloadB64);
  const token = `${payloadB64}.${sig}`;

  const parts = [
    `${SESSION_COOKIE_NAME}=${token}`,
    "HttpOnly",
    "Path=/api",
    "SameSite=Strict",
    `Max-Age=${SESSION_TTL_SECONDS}`
  ];
  if (isSecureRequest(req)) parts.push("Secure");

  res.setHeader("Set-Cookie", parts.join("; "));
}

export function clearAdminSessionCookie(req: IncomingMessage, res: ServerResponse): void {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    "HttpOnly",
    "Path=/api",
    "SameSite=Strict",
    "Max-Age=0"
  ];
  if (isSecureRequest(req)) parts.push("Secure");
  res.setHeader("Set-Cookie", parts.join("; "));
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) result[key] = val;
  }
  return result;
}

export function isAdminAuthenticated(req: IncomingMessage): boolean {
  try {
    const cookies = parseCookies(req.headers.cookie);
    const token = cookies[SESSION_COOKIE_NAME];
    if (!token || !token.includes(".")) return false;

    const [payloadB64, providedSig] = token.split(".");
    if (!payloadB64 || !providedSig) return false;

    const expectedSig = signTokenPayload(payloadB64);
    const bufA = Buffer.from(providedSig, "utf8");
    const bufB = Buffer.from(expectedSig, "utf8");
    if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
      return false;
    }

    const decoded = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as {
      role?: string;
      exp?: number;
    };
    const nowSec = Math.floor(Date.now() / 1000);
    return decoded.role === "admin" && typeof decoded.exp === "number" && decoded.exp > nowSec;
  } catch {
    return false;
  }
}

// ─── Resend Email Notification Helper ────────────────────────────────────────

export async function sendResendNotification(msg: StoredMessage): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.CONTACT_NOTIFY_EMAIL || "aehab8453@gmail.com";
  const fromEmail = process.env.RESEND_FROM_EMAIL || "Anas Portfolio <onboarding@resend.dev>";
  if (!apiKey) return;

  const badge = msg.visibility === "private" ? "🔒 Private Message" : "🌐 Public Wall Message";
  const safeName = escapeHtml(msg.name);
  const safeEmail = msg.email ? escapeHtml(msg.email) : "Not provided";
  const safeText = escapeHtml(msg.text).replace(/\n/g, "<br/>");
  const safeDate = escapeHtml(new Date(msg.createdAt).toUTCString());

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; background: #0f1117; color: #f5f5f7; border-radius: 16px;">
      <div style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: #38bdf8; font-weight: 700; margin-bottom: 8px;">${badge}</div>
      <h2 style="margin: 0 0 16px; font-size: 20px; color: #ffffff;">New message from ${safeName}</h2>
      <div style="background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 16px; font-size: 15px; line-height: 1.6; color: #e5e7eb; margin-bottom: 18px;">
        ${safeText}
      </div>
      <div style="font-size: 13px; color: #9ca3af; line-height: 1.7;">
        <div><strong>Sender:</strong> ${safeName}</div>
        <div><strong>Reply Contact:</strong> ${safeEmail}</div>
        <div><strong>Sent At:</strong> ${safeDate}</div>
      </div>
    </div>
  `;

  const payload: Record<string, unknown> = {
    from: fromEmail,
    to: [toEmail],
    subject: `[macOS Portfolio] ${msg.visibility === "private" ? "Private" : "Wall"} message from ${msg.name.slice(0, 40)}`,
    html,
    text: `${badge}\nFrom: ${msg.name}\nContact: ${msg.email || "Not provided"}\n\n${msg.text}`
  };

  if (msg.email && isValidEmail(msg.email)) {
    payload.reply_to = msg.email;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
  } catch {
    // Non-blocking: message is already safely persisted in Upstash Redis
  } finally {
    clearTimeout(timer);
  }
}
