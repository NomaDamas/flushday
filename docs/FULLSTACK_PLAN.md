# Flushday Full-stack Plan

## Product scope
Flushday is a publicly anonymous SNS for dumping crappy experiences, collecting roasts/comments, and deliberately flushing one's own dumps to forget them. Accounts exist only for persistence, membership settings, and admin access; public dumps/comments never expose account identity.

## User-facing areas
1. **싸기 / Dump composer**
   - Login-gated text composer, tag selection, one image attachment, 600-character limit.
   - Public display is anonymous and poop-themed.
2. **하수구 / Sewer feed**
   - Hot, fresh, old-unflushed, and my-bowl tabs.
   - Others' dumps support quick roast buttons and freeform comments.
   - Reports can be submitted for hazardous content.
3. **내 변기 / My bowl**
   - Shows the user's active unflushed dumps.
   - Flush ritual marks the dump as flushed and removes it from active public/my feeds.
4. **회원정보관리**
   - Email login/signup, private alias, language preference, logout.
   - Private alias is only shown to the signed-in user in navigation/settings.
5. **관리자**
   - Admin stats, users, dumps, and reports.
   - Hide/restore dumps and resolve reports.

## Backend/API
- Node HTTP server (`server.js`) serves static frontend and `/api/*`.
- SQLite file DB via local sqlite3 binary wrapper (`db.js`).
- Cookie sessions are HttpOnly, SameSite=Lax, SHA-256 token hashes in DB.
- Passwords use PBKDF2-SHA256 with per-user salt.
- Bootstrap admin is seeded from `FLUSHDAY_ADMIN_EMAIL` / `FLUSHDAY_ADMIN_PASSWORD`; otherwise a random password is generated and printed once on first DB creation.

## DB tables
- `users`: email, password hash, private alias, locale, role.
- `sessions`: hashed session token, expiry.
- `dumps`: owner, category, body, optional image data/name, status, timestamps, hidden marker.
- `reactions`: preset roast reactions.
- `comments`: anonymous freeform roast comments.
- `reports`: moderation queue.

## Verification
- `npm test`: API integration across signup/login/me, dump CRUD flow, comments, roasts, reports, admin moderation, settings.
- `npm run test:browser`: Playwright smoke for signup, posting, flushing, settings/language, admin dashboard.
- `npm run verify`: runs both suites.
