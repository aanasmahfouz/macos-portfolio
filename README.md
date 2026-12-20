# Anas Mahfouz — macOS 26 Tahoe Portfolio

An interactive **macOS 26 Tahoe Liquid Glass** desktop portfolio built by **Anas Mahfouz** (Full-Stack & Creative Developer, Monufia, Egypt) with **React 18**, **TypeScript**, **Vite**, **Zustand**, **Framer Motion**, **UnoCSS**, **Upstash Redis**, and **Resend**.

---

## Features

- **Authentic macOS 26 Tahoe Experience:** Boot sequence, Lock Screen, Login Screen, Top Menu Bar, Dynamic Island, Control Center, Spotlight Search (`⌘K` / `Ctrl+K`), Launchpad, Notification Center, and Dock with responsive magnification.
- **Interactive Native Apps:**
  - **Bear:** Portfolio documentation & featured projects starting with **Toulon Fragrance** *(Private Repo)* and **Adham Portfolio**.
  - **Messages & Floating Contact Widget:** Real-time, security-hardened **Public Visitor Wall** (append-only, immutable for visitors) + **Password-Locked Private Inbox** backed by **Upstash Redis** and instant **Resend** email alerts.
  - **VS Code:** Native syntax-highlighted Dark+ workbench with Explorer, Search, Source Control, and multi-tab editor.
  - **Music:** Full multi-track audio player synchronized across the Music app, Dynamic Island, and Control Center.
  - **Terminal, Finder, Safari, Notes, Mail, Maps (Monufia), Photos, Clock, Calculator, FaceTime, Siri, Typora, App Store & System Settings.**
- **Dark & Light Modes:** Full Tahoe Liquid Glass light/dark/auto theme switching with persistent accent colors and dynamic wallpapers.

---

## Security Architecture (`/api/*`)

- **Zero Client Secrets:** Upstash Redis REST credentials, Resend API key, Admin password, and HMAC session secret exist exclusively in server-side environment variables.
- **Timing-Safe Auth & HttpOnly Sessions:** Admin inbox unlock uses `crypto.timingSafeEqual` on SHA-256 digests and issues HMAC-SHA256 signed cookies (`HttpOnly; Secure; SameSite=Strict; Path=/api`).
- **Distributed Rate Limiting:** Upstash Redis sliding-window rate limits per hashed IP (5 messages / 10 min; 5 failed admin logins / 15 min) without storing raw visitor IPs.
- **Defense-in-Depth:** Same-origin CSRF verification, strict `application/json` & 8 KB payload cap, honeypot + human fill-time bot mitigation, strict input sanitization, HTML-escaped emails, and hardened HTTP security headers in `vercel.json`.

---

## Local Development

```bash
npm install
npm run dev
```

To test the `/api/*` serverless endpoints locally, copy `.env.example` to `.env.local` and run:

```bash
npx vercel dev
```

---

## Contact

- **Developer:** Anas Mahfouz
- **Location:** Monufia, Egypt
- **Email:** [aehab8453@gmail.com](mailto:aehab8453@gmail.com)
- **Phone:** +20 101 538 1293
- **GitHub:** [@aanasmahfouz](https://github.com/aanasmahfouz)
