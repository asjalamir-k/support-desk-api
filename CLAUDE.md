# Support Desk API — Project Context

## Who I am and why this project exists

I'm Asjal, an Associate Software Engineer (first week at KoderLabs). This is a **learning project**:
my goal is to deeply understand the full lifecycle of a web app — authentication, authorization (RBAC),
JWTs (access + refresh), API request lifecycle, pagination, versioning, PUT vs PATCH — well enough to
build and debug it on my own.

## How you (Claude) should help me — IMPORTANT

- I'm learning, but I want to move fast. Keep explanations SHORT: max 3 bullets per concept,
  only what I need to understand and review this code. I'll ask "go deeper" if I want more.
- You may write code, but always in small steps (one feature/file at a time) so I can review diffs.
- After each step, tell me in 1–2 lines: what to test in Postman and what could go wrong.
- Focus explanations on: request flow, auth/RBAC, DB queries, error handling, security risks.
  Skip trivia (config options, syntax I can look up).
- When I ask for a review: list bugs/risks with file + line, briefly. Don't fix unless I say so.
- Flag anything that is a security issue or would fail in production.

## The app: Support Ticket System

Roles:

- **customer** — signs up themselves; creates tickets; sees/edits only THEIR OWN tickets; comments on them.
- **agent** — created by admin; sees tickets assigned to them; updates status; comments.
- **admin** — sees everything; manages users and roles; assigns tickets to agents.

Core resources: `users`, `tickets`, `comments` (nested: `/tickets/:id/comments`), `refresh_tokens`.

Learning goals mapped to features:

- Signup/login → bcrypt password hashing, 409 on duplicate email
- JWT → short-lived access token + long-lived refresh token, rotation, logout revokes refresh token
- RBAC → role checks (`authorize("admin")`) AND ownership checks (is this the user's ticket?)
- PUT vs PATCH → `PUT /tickets/:id` replaces full ticket; `PATCH /tickets/:id/status` partial update
- Pagination → `GET /tickets?page=2&limit=10&status=open&sort=-createdAt` with pagination meta
- Versioning → `/api/v1/...` first; later `/api/v2/tickets` with a different response shape, v1 must keep working

## Tech stack

- Node.js (ESM, `"type": "module"`), **Express 5**
- PostgreSQL with the plain `pg` driver (raw SQL first; maybe Prisma later for comparison)
- bcrypt, jsonwebtoken, cors, cookie-parser, morgan, dotenv
- Dev: nodemon, ESLint (flat config) + Prettier (eslint-config-prettier)
- Frontend (Phase 8): React + Vite, plain `fetch`
- Testing (later): Jest + Supertest; Postman/Bruno for manual testing

## Folder structure

```
src/
  index.js          # entry: `import "dotenv/config"` FIRST, then start server
  app.js            # express app: middlewares, routes, notFound, errorHandler (last)
  constants.js
  config/env.js     # reads + validates process.env; app refuses to start if vars missing
  db/               # pg pool, migrations/SQL
  routes/           # *.routes.js  — express Router, router.route("/").get(...)
  controllers/      # *.controller.js — read req, call service, send ApiResponse
  services/         # business logic + DB queries (no req/res here)
  middlewares/      # *.middleware.js — auth, authorize, validate, notFound, errorHandler
  validators/       # request schemas
  utils/            # ApiError, ApiResponse
```

## Coding standards (enforce these in reviews)

- **Express 5 forwards async errors automatically → no `asyncHandler` wrapper.**
- All errors are thrown as `ApiError(statusCode, message, errors)`; never `res.status(500).send(...)` ad hoc.
- All success responses use `new ApiResponse(statusCode, data, message)`.
- One global `errorHandler` (4 params) converts everything to JSON:
  - 4xx → client error, message shown
  - 5xx → logged on server, client sees only "Internal Server Error"
  - stack trace only when `NODE_ENV=development`
- Never swallow errors: no `try/catch` that converts every error into 401/400. Catch only what you can handle.
- Read env only through `config/env.js`, never `process.env` scattered around.
- Validate ALL input (body, params, query). Missing fields must fail, not just empty strings.
- Never return `password` or token hashes in responses.
- Use parameterized SQL (`$1, $2`) — never string-concatenate user input into SQL.
- Correct status codes: 200, 201, 204, 400, 401 (who are you?), 403 (not allowed), 404, 409, 422, 500.
- Named exports in `export { x }` style; file names `name.type.js` (e.g. `ticket.controller.js`).
- Prettier: double quotes, semicolons, 2 spaces, trailing commas es5.
- Conventional Commits: `feat:`, `fix:`, `chore:`, `refactor:`, `docs:`, `test:`.

## Roadmap (current phase marked)

- [x] Phase 0 — setup, env validation, ApiError/ApiResponse, notFound + global errorHandler, healthcheck
- [x] Phase 1 — PostgreSQL connection, `users` table, signup with validation
- [x] Phase 2 — login, JWT access token, `verifyJWT` middleware
- [x] Phase 3 — refresh tokens (stored hashed in DB), rotation, logout
- [x] Phase 4 — RBAC: `authorize(...roles)` + ownership checks (ownership finished with tickets in Phase 5)
- [ ] Phase 5 — tickets CRUD, PUT vs PATCH, comments (tickets done; comments still to do)
- [ ] Phase 6 — pagination, filtering, sorting
- [ ] Phase 7 — `/api/v2` versioning
- [ ] Phase 8 — React frontend (protected routes, refresh-on-401) ← in progress (moved ahead of 6–7)
- [ ] Phase 9 — rate limiting, Swagger docs, tests

## Notes

- I keep `LEARNINGS.md` in the repo — one short note per concept/bug. Remind me to update it.
- Ignore Docker, Kubernetes and CI for now.
- At the start of a session, read `docs/HANDOFF.md` (current state, agreed workflow, next steps)
  and keep it up to date at the end of each step.
