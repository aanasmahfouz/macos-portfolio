import type { IncomingMessage, ServerResponse } from "node:http";
import {
  checkRateLimit,
  clearAdminSessionCookie,
  isAdminAuthenticated,
  isAllowedOrigin,
  readJsonBody,
  resetRateLimit,
  sanitizeText,
  sendJson,
  setAdminSessionCookie,
  verifyAdminPassword
} from "../_lib/security.js";

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const method = (req.method || "GET").toUpperCase();

  try {
    if (method === "GET") {
      sendJson(res, 200, { authenticated: isAdminAuthenticated(req) });
      return;
    }

    if (!isAllowedOrigin(req)) {
      sendJson(res, 403, { error: "Forbidden origin." });
      return;
    }

    if (method === "POST") {
      if (typeof req.pause === "function") req.pause();
      const rate = await checkRateLimit(req, "admin_login", 5, 900);
      if (!rate.allowed) {
        res.setHeader("Retry-After", String(rate.retryAfter));
        sendJson(res, 429, {
          error: `Too many failed attempts. Locked for ${Math.ceil(rate.retryAfter / 60)} minute(s).`
        });
        return;
      }

      const parsed = await readJsonBody(req);
      if (!parsed.ok) {
        sendJson(res, parsed.status, { error: parsed.error });
        return;
      }

      const password = sanitizeText(parsed.data.password, 128);
      if (!verifyAdminPassword(password)) {
        sendJson(res, 401, {
          error: "Incorrect password.",
          remainingAttempts: rate.remaining
        });
        return;
      }

      await resetRateLimit(req, "admin_login");
      setAdminSessionCookie(req, res);
      sendJson(res, 200, { authenticated: true });
      return;
    }

    if (method === "DELETE") {
      clearAdminSessionCookie(req, res);
      sendJson(res, 200, { authenticated: false });
      return;
    }

    res.setHeader("Allow", "GET, POST, DELETE");
    sendJson(res, 405, { error: "Method not allowed." });
  } catch {
    sendJson(res, 500, { error: "Authentication service unavailable." });
  }
}
