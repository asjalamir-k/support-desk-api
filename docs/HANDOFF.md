# Handoff: Support Desk API (c:\support-desk-api)

Context for a new Claude session picking up this project. Read this together with `CLAUDE.md`.

## Who and what

- User: Asjal, Associate Software Engineer (first week at KoderLabs), beginner. Learning project:
  understand the full lifecycle of a web app (auth, JWT access + refresh, RBAC, PUT vs PATCH,
  pagination, versioning) well enough to build and debug it alone.
- Read CLAUDE.md FIRST and fully; it has the rules, standards and roadmap. The user rewrote its
  "How you should help me" section mid-project; a previous session missed that.

## Agreed way of working (important)

- Claude writes code DIRECTLY into the files (the user doesn't want to copy-paste), one feature per
  step, one commit per step (Conventional Commits, ending with the Co-Authored-By line).
- After each step: short explanation (max 3 bullets per concept), request flow, then 1–2 lines on
  what to test in Postman and what could go wrong. The user says "go deeper" for more.
- The user tests in Postman and asks questions; answer simply. Explain "why".
- Remind the user to add LEARNINGS.md notes (they keep one note per concept).
- Before each step: check `git status`/`git log`, read the files you'll change.
- How Claude tested each step: start a temporary server with `PORT=8123 node src/index.js` in the
  background (dotenv doesn't override an existing PORT), run a Node test script (with fetch + pg)
  that signs up random test users, sets roles via SQL, checks every case, then deletes the test
  users/tickets; finally stop ONLY that process (PowerShell: Get-NetTCPConnection -LocalPort 8123 →
  Stop-Process). Put test scripts in the scratchpad and load deps via createRequire(projectDir).
- Gotcha: a Bash heredoc containing `$${...}` (template literal for SQL params) was blocked by a
  Claude Code safety check. Write such files with the Write/Edit tools instead.
- Keep this file up to date at the end of each step (state, latest commit, next steps).

## Environment

- Windows 11, VS Code, Node (ESM), Express 5, PostgreSQL 19 (service postgresql-x64-19).
- psql is NOT on PATH:
  `& "C:\Program Files\PostgreSQL\19\bin\psql.exe" -U support_desk_app -d support_desk`
- DB role `support_desk_app` (owns DB `support_desk`); app never uses the postgres superuser.
- .env (git-ignored) has: NODE_ENV, PORT=8000, CORS_ORIGIN=http://localhost:5173, DATABASE_URL,
  ACCESS_TOKEN_SECRET, ACCESS_TOKEN_EXPIRY=15m, REFRESH_TOKEN_EXPIRY=7d. .env.example mirrors it.
- Migrations are plain SQL in src/db/migrations, run manually, in order (no runner/tracking table):
  001_create_users_table, 002_create_refresh_tokens_table, 003_create_tickets_table, 004_create_comments_table. All 4 are applied.
- Test accounts: run `npm run db:seed` → customer@demo.local, agent@demo.local, admin@demo.local
  (password demo12345; script resets only these three, refuses in production). The user also has
  their own accounts (asjal@example.com is now a customer, plus others); never delete their data.
- Scripts: npm run dev | start | lint | lint:fix | format | format:check | db:cleanup | db:seed
  (db:cleanup deletes expired refresh tokens only; revoked-but-unexpired rows are kept for reuse
  detection).

## Architecture and conventions in place

- src/index.js: dotenv first → connectDB() (exit on failure) → app.listen.
- src/config/env.js: validates all env vars at startup (fail fast), exports a frozen `env`.
- app.js order: morgan → cors(origin, credentials) → express.json({limit:"16kb"}) → cookieParser →
  routers (/api/v1/healthcheck, /auth, /users, /tickets) → notFound → errorHandler.
- errorHandler: ApiError → its status; JSON parse error → 400; too large → 413; else 500 with
  "Internal Server Error" (logged server-side); stack only in development.
- Layers: routes → controllers (req/res, ApiResponse) → services (SQL via pool, no req/res).
- validate(validator, source="body") middleware → 422 with an errors array; only replaces req.body.
  Shared checks in validators/common.validator.js (requireString, checkEmail, checkUuid,
  checkTrimmedText, checkOneOf, validateIdParam…). Validators return NEW objects with allowed
  fields only (mass-assignment defense).
- constants.js: BCRYPT_SALT_ROUNDS=12, USER_ROLES, TICKET_STATUSES, TICKET_PRIORITIES, PG_ERROR_CODES.
- Auth: bcrypt (async), login uses the same 401 message + a dummy hash to equalize timing. Access
  token = JWT HS256 with only `sub`, algorithm pinned. verifyJWT reads the Bearer header, maps JWT
  errors to 401 (expired vs invalid), then LOADS the user from the DB (fresh role; deleted users
  locked out) → req.user.
- Refresh tokens: random 32 bytes (base64url), SHA-256 hash stored, httpOnly cookie `refreshToken`,
  path=/api/v1/auth, SameSite=Strict, secure only in production. Rotation in a transaction with
  SELECT … FOR UPDATE; a reused ROTATED token revokes the whole family_id ("reuse detected"); a
  token revoked by logout → "Refresh token has been revoked". Logout always returns 200, revokes the
  cookie's family, clears the cookie. No "logout all devices" (the user declined it).
- RBAC: authorize(...roles) → 403. Ticket ownership is in SQL via visibilityFilter(user):
  admin = all, agent = assigned_agent_id, customer = customer_id. Not visible → 404 (not 403).

## Endpoints done (all under /api/v1)

- GET /healthcheck
- POST /auth/signup (always creates a customer; 409 duplicate email), POST /auth/login,
  POST /auth/refresh, POST /auth/logout, GET /auth/me
- Admin only (router-level verifyJWT + authorize(admin)): GET /users (LIMIT 100),
  POST /users (role defaults to agent), PATCH /users/:id/role (can't change own role → 403; 404 if
  missing)
- Tickets (verifyJWT): POST /tickets (customer only; owner from token; priority defaults to medium),
  GET /tickets (role-filtered, LIMIT 100), GET /tickets/:id, PUT /tickets/:id (owner customer;
  all of title/description/priority required; closed ticket → 409),
  PATCH /tickets/:id/status (assigned agent or admin),
  PATCH /tickets/:id/assign (admin only; body { agentId }; target must be an existing user with
  role agent, else 422 on field agentId; closed ticket → 409)
- Comments (nested router, mergeParams, mounted in ticket.routes): GET /tickets/:id/comments
  (oldest first, LIMIT 200), POST /tickets/:id/comments (body { body }, 1–2000 chars; any role).
  Access = whoever can see the ticket (reuses getTicketForUser → 404); closed ticket → 409 on
  POST. Response includes authorName + authorRole (JOIN users), never email.

## Postman

- postman/support-desk-api.postman_collection.json (committed). Login/Refresh scripts save
  {{accessToken}}; the collection auth is Bearer {{accessToken}}; variables baseUrl/email/password/
  userId/ticketId; Create user saves userId, Create ticket saves ticketId; Assign ticket uses
  {{userId}} as agentId. Tickets folder also has List comments / Add comment. Update this file whenever endpoints are added (the user re-imports it).

## Roadmap status (CLAUDE.md)

- Phases 0–5 done (comments finished in commit f74b393).
- The user chose to build the Phase 8 React frontend NEXT (before comments, pagination and v2), so
  the app has a face and they can see the whole workflow. Latest feature commit: 32b8fae
  "feat: let admins assign tickets to agents".

## Next steps

1. Phase 8 — React + Vite frontend with plain fetch (CLAUDE.md). The user wants it functional and
   clean with minimal colour; don't spend effort on design/themes. DONE: step 1 scaffold in
   `client/` (commit 06701ed): React 19 + Vite 8, hand-written files (no create-vite prompts),
   `client/.env` from `.env.example` (VITE_API_URL=http://localhost:8000/api/v1), neutral CSS in
   src/index.css, App.jsx only shows the healthcheck. Root ESLint ignores `client/`. Run with
   `cd client && npm run dev` (port 5173, strictPort) while the backend runs on 8000.
   Dev server on http://localhost:5173 matches CORS_ORIGIN and the SameSite=Strict cookie works
   because localhost:5173 and localhost:8000 are the same site. DONE: step 2 API helper (commit
   f1deefe): client/src/api/client.js `createApiClient({ baseUrl, fetchImpl })` (factory so Node
   tests can inject a cookie-jar fetch) → { request, login, logout, refreshAccessToken,
   clearAccessToken, setOnSessionExpired }; errors are `ApiRequestError` (status, message,
   errors); client/src/api/index.js exports the shared `api`. App.jsx is a TEMPORARY test panel
   (login, "forget token", "fire 3 requests", logout, log) to be replaced in step 3.
   DONE: step 3 (commit 54e9734): react-router v7 (import from "react-router"); App.jsx routes
   /login, /signup public; ProtectedRoute → Layout (header: name, role badge, Log out) →
   /tickets; `*` → /tickets. auth/AuthContext.jsx (user, status loading|ready, login, signup =
   signup then login, logout; restores session on load via refreshAccessToken + /auth/me).
   components/FormErrors.jsx shows API message + 422 field errors. pages/TicketsPage.jsx is a
   read-only table (heading/empty text per role). Verified with a headless Chrome driven over the
   DevTools protocol (scratchpad script, no packages): redirect when logged out, login errors,
   reload keeps session, logout, signup errors. The user usually has their own backend (:8000)
   and Vite (:5173) running; test against them rather than stopping them.
   DONE: step 4 ticket screens. Backend (commit 1951ebb): ticket reads JOIN users twice and return
   customerName + assignedAgentName; mutations return the re-read ticket (same shape everywhere);
   visibilityFilter columns are now `t.`-qualified. Client (commit f8ec308): constants.js
   (statuses/priorities), StatusBadge, TicketsPage (links, "New ticket" for customers, customer and
   assignee columns), NewTicketPage (/tickets/new, customers only), TicketDetailPage (details +
   role sections: customer Edit via PUT unless closed; agent/admin Status via PATCH; admin Assign
   via PATCH using GET /users filtered to agents, hidden when closed). Verified with a 14-check
   headless-Chrome walkthrough across all three roles.
   DONE: step 5 admin Users page (client only, no backend change): pages/UsersPage.jsx at /users
   (non-admins redirected to /tickets; "Users" header link only for admins). Table of GET /users;
   each row's role dropdown sends PATCH /users/:id/role immediately (own row shows "(you)", no
   dropdown, because the backend forbids changing your own role); "Create user" form → POST
   /users (role defaults to agent). USER_ROLES added to client constants.js. Verified with a
   10-check headless-Chrome test (non-admin redirect, 422/409 errors, create, role change, new
   agent can log in).
   DONE: comments. Backend commit f74b393 (19-check API test). Client: components/Comments.jsx
   on TicketDetailPage (thread + post form, form hidden when closed); 8-check headless test.
   NEXT (suggested): Phase 6 pagination/filter/sort on GET /tickets, with list controls in the UI.
   Original plan for the helper, now implemented: an API helper that keeps the access token in memory, sends credentials: "include", and on a 401
   "Access token has expired" calls POST /auth/refresh ONCE (single in-flight refresh shared by all
   requests) and retries; then login/signup pages, protected routes, ticket list/detail/create,
   and role-specific actions (agent status, admin assign/users).
2. (done) Comments.
3. Phase 6: pagination/filter/sort on GET /tickets (?page&limit&status&sort=-createdAt) with
   meta; whitelist sort columns (never interpolate user input into SQL). Replaces the LIMIT 100s.
4. Later: Phase 7 /api/v2, Phase 9 rate limiting, Swagger, Jest + Supertest.

## Known open risks / possible improvements (not done)

- Any status transition is allowed (e.g. closed → open).
- Two admins can demote each other, leaving no admin (no "last admin" guard; the user declined it
  for now).
- Stack traces are shown on 4xx in development (offered to limit them to 5xx; the user didn't
  answer).
- 409 on signup allows email enumeration (accepted; rate limiting is planned in Phase 9).
- Access tokens stay valid up to 15 min after logout or demotion (by design; verifyJWT re-reads the
  role).
