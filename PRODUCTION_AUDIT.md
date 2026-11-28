# Production audit: BillNova AI Partners website

Audited 2026-11-28 with the `production-ready-app` skill. React + Vite static site on Render (`https://billnova-ai-partners-website.onrender.com`); the contact form posts to FullBackendd.

| Area | Status | Evidence |
|---|---|---|
| Content-Security-Policy | **fixed** | Live had HSTS only. Build-time CSP `<meta>` in `artifacts/billnova-ai-partners/vite.config.js` (`script-src 'self'`, `connect-src` = the API, `media-src 'self'` for the hero video). ✅ headless Chromium: /, /contact, /services, /about, 0 violations |
| `.env` in git | **fixed** | `artifacts/billnova-ai-partners/.env` was committed (only `VITE_API_BASE_URL`, not a secret); untracked and ignored |
| Fonts | done | self-hosted (`@fontsource`) |
| XSS | done | no HTML sinks; React escapes output |

## Open
- 🟠 Add `X-Frame-Options: DENY` in Render → Settings → Headers (a `<meta>` CSP can't set `frame-ancestors`).
- Build in Git Bash with `MSYS_NO_PATHCONV=1` so `BASE_PATH=/` isn't rewritten.
