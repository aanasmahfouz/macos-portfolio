import crypto from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import {
  KEYS,
  MAX_STORED_MESSAGES,
  checkRateLimit,
  isAdminAuthenticated,
  isAllowedOrigin,
  isValidEmail,
  readJsonBody,
  redisCommand,
  redisPipeline,
  sanitizeText,
  sendJson,
  sendResendNotification,
  type MessageScope,
  type PublicMessage,
  type StoredMessage
} from "./_lib/security.js";

function parseList(raw: unknown): StoredMessage[] {
  if (!Array.isArray(raw)) return [];
  const items: StoredMessage[] = [];
  for (const entry of raw) {
    if (typeof entry !== "string") continue;
    try {
      const obj = JSON.parse(entry) as StoredMessage;
      if (obj && typeof obj.id === "string" && typeof obj.text === "string") {
        items.push(obj);
      }
    } catch {
      // ignore corrupted entry
    }
  }
  return items;
}

function toPublicProjection(msg: StoredMessage): PublicMessage {
  return {
    id: msg.id,
    name: msg.name,
    text: msg.text,
    visibility: "public",
    createdAt: msg.createdAt,
    ...(msg.reply ? { reply: msg.reply, repliedAt: msg.repliedAt } : {})
  };
}

function getQueryParam(req: IncomingMessage, key: string): string {
  try {
    const url = new URL(req.url || "/", "http://localhost");
    return url.searchParams.get(key) || "";
  } catch {
    return "";
  }
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const method = (req.method || "GET").toUpperCase();

  try {
    // ── GET: Fetch Public Wall (anyone) or Full Admin Inbox (authenticated only) ──
    if (method === "GET") {
      const scope = getQueryParam(req, "scope");

      if (scope === "admin") {
        if (!isAdminAuthenticated(req)) {
          sendJson(res, 401, { error: "Admin authentication required." });
          return;
        }
        const results = await redisPipeline([
          ["LRANGE", KEYS.publicMessages, 0, MAX_STORED_MESSAGES - 1],
          ["LRANGE", KEYS.privateMessages, 0, MAX_STORED_MESSAGES - 1]
        ]);
        const publicMessages = parseList(results[0]?.result);
        const privateMessages = parseList(results[1]?.result);
        sendJson(res, 200, {
          authenticated: true,
          publicMessages,
          privateMessages
        });
        return;
      }

      const rawPublic = await redisCommand<string[]>("LRANGE", KEYS.publicMessages, 0, MAX_STORED_MESSAGES - 1);
      const publicMessages = parseList(rawPublic).map(toPublicProjection);
      sendJson(res, 200, {
        authenticated: isAdminAuthenticated(req),
        messages: publicMessages
      });
      return;
    }

    // ── Mutating requests require strict same-origin CSRF check ──
    if (!isAllowedOrigin(req)) {
      sendJson(res, 403, { error: "Forbidden origin." });
      return;
    }

    // ── POST: Public append-only submission (visitors CANNOT edit/delete existing messages) ──
    if (method === "POST") {
      if (typeof req.pause === "function") req.pause();
      const rate = await checkRateLimit(req, "msg_post", 5, 600);
      if (!rate.allowed) {
        res.setHeader("Retry-After", String(rate.retryAfter));
        sendJson(res, 429, {
          error: `Too many messages sent. Please wait ${Math.ceil(rate.retryAfter / 60)} minute(s) before trying again.`
        });
        return;
      }

      const parsed = await readJsonBody(req);
      if (!parsed.ok) {
        sendJson(res, parsed.status, { error: parsed.error });
        return;
      }

      const body = parsed.data;

      // Silent anti-bot honeypot check
      if (typeof body.website === "string" && body.website.trim().length > 0) {
        sendJson(res, 201, { ok: true, delivered: true });
        return;
      }

      // Minimum human interaction time check (rejects instant automated POST bots)
      const startedAt = Number(body.startedAt);
      const now = Date.now();
      if (!Number.isFinite(startedAt) || now - startedAt < 1200 || startedAt > now + 60_000) {
        sendJson(res, 400, { error: "Please take a moment to fill out the form before submitting." });
        return;
      }

      const name = sanitizeText(body.name, 60);
      const email = sanitizeText(body.email, 120);
      const text = sanitizeText(body.text, 1000);
      const visibility: MessageScope = body.visibility === "public" ? "public" : "private";

      if (name.length < 2) {
        sendJson(res, 400, { error: "Please enter your name (at least 2 characters)." });
        return;
      }
      if (text.length < 2) {
        sendJson(res, 400, { error: "Please write a message (at least 2 characters)." });
        return;
      }
      if (email && !isValidEmail(email)) {
        sendJson(res, 400, { error: "Please enter a valid email address or leave it blank." });
        return;
      }

      const newMessage: StoredMessage = {
        id: crypto.randomUUID(),
        name,
        ...(email ? { email } : {}),
        text,
        visibility,
        createdAt: new Date().toISOString()
      };

      const targetKey = visibility === "public" ? KEYS.publicMessages : KEYS.privateMessages;
      await redisPipeline([
        ["LPUSH", targetKey, JSON.stringify(newMessage)],
        ["LTRIM", targetKey, 0, MAX_STORED_MESSAGES - 1]
      ]);

      await sendResendNotification(newMessage);

      sendJson(res, 201, {
        ok: true,
        message: visibility === "public" ? toPublicProjection(newMessage) : {
          id: newMessage.id,
          visibility: "private",
          createdAt: newMessage.createdAt
        }
      });
      return;
    }

    // ── PATCH: Admin-only official reply to a message ──
    if (method === "PATCH") {
      if (!isAdminAuthenticated(req)) {
        sendJson(res, 401, { error: "Admin authentication required." });
        return;
      }

      const parsed = await readJsonBody(req);
      if (!parsed.ok) {
        sendJson(res, parsed.status, { error: parsed.error });
        return;
      }

      const id = sanitizeText(parsed.data.id, 64);
      const scope: MessageScope = parsed.data.scope === "private" ? "private" : "public";
      const reply = sanitizeText(parsed.data.reply, 1000);

      if (!id || !reply) {
        sendJson(res, 400, { error: "Message ID and reply text are required." });
        return;
      }

      const targetKey = scope === "public" ? KEYS.publicMessages : KEYS.privateMessages;
      const raw = await redisCommand<string[]>("LRANGE", targetKey, 0, MAX_STORED_MESSAGES - 1);
      const list = parseList(raw);
      const index = list.findIndex((m) => m.id === id);

      if (index === -1) {
        sendJson(res, 404, { error: "Message not found." });
        return;
      }

      const updated: StoredMessage = {
        ...list[index],
        reply,
        repliedAt: new Date().toISOString()
      };

      await redisCommand("LSET", targetKey, index, JSON.stringify(updated));
      sendJson(res, 200, { ok: true, message: updated });
      return;
    }

    // ── DELETE: Admin-only moderation/deletion ──
    if (method === "DELETE") {
      if (!isAdminAuthenticated(req)) {
        sendJson(res, 401, { error: "Admin authentication required." });
        return;
      }

      const id = sanitizeText(getQueryParam(req, "id"), 64);
      const scope: MessageScope = getQueryParam(req, "scope") === "private" ? "private" : "public";

      if (!id) {
        sendJson(res, 400, { error: "Message ID is required." });
        return;
      }

      const targetKey = scope === "public" ? KEYS.publicMessages : KEYS.privateMessages;
      const raw = await redisCommand<string[]>("LRANGE", targetKey, 0, MAX_STORED_MESSAGES - 1);
      const list = parseList(raw);
      const remaining = list.filter((m) => m.id !== id);

      if (remaining.length === list.length) {
        sendJson(res, 404, { error: "Message not found." });
        return;
      }

      if (remaining.length === 0) {
        await redisCommand("DEL", targetKey);
      } else {
        const commands: (string | number)[][] = [["DEL", targetKey]];
        // Push in reverse so LPUSH preserves exact newest-first ordering
        for (let i = remaining.length - 1; i >= 0; i--) {
          commands.push(["LPUSH", targetKey, JSON.stringify(remaining[i])]);
        }
        await redisPipeline(commands);
      }

      sendJson(res, 200, { ok: true, deletedId: id });
      return;
    }

    res.setHeader("Allow", "GET, POST, PATCH, DELETE");
    sendJson(res, 405, { error: "Method not allowed." });
  } catch {
    sendJson(res, 500, { error: "Service temporarily unavailable. Please try again later." });
  }
}
