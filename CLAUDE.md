# Support Desk API — Project Context

## Who I am and why this project exists

I'm Asjal, an Associate Software Engineer (first week at KoderLabs). This is a **learning project**:
my goal is to deeply understand the full lifecycle of a web app — authentication, authorization (RBAC),
JWTs (access + refresh), API request lifecycle, pagination, versioning, PUT vs PATCH — well enough to
build and debug it on my own.

## How you (Claude) should help me — IMPORTANT

- **Do NOT write core logic for me unless I explicitly ask.** Core logic = middlewares, controllers,
  services, auth, RBAC, SQL queries, validation.
- You MAY generate boilerplate/config when asked: config files, `.gitignore`, folder scaffolding,
  package installs, Postman collections, seed data.
- When I ask for a review: **point out bugs, risks and standard violations with file + line and the
  reason — but don't fix them.** Let me fix them, then re-review.
- When I'm stuck: give hints first, then a small snippet, then a full answer only if I ask.
- Explain the "why", not just the "what". Prefer concepts over magic.
- Flag anything that would be a security issue or would fail in production.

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
- Frontend (Phase 9): React + Vite, plain `fetch`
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

- [ ] Phase 0 — setup, env validation, ApiError/ApiResponse, notFound + global errorHandler, healthcheck ← in progress
- [ ] Phase 2 — PostgreSQL connection, `users` table, signup with validation
- [ ] Phase 3 — login, JWT access token, `verifyJWT` middleware
- [ ] Phase 4 — refresh tokens (stored hashed in DB), rotation, logout
- [ ] Phase 5 — RBAC: `authorize(...roles)` + ownership checks
- [ ] Phase 6 — tickets CRUD, PUT vs PATCH, comments
- [ ] Phase 7 — pagination, filtering, sorting
- [ ] Phase 8 — `/api/v2` versioning
- [ ] Phase 9 — React frontend (protected routes, refresh-on-401)
- [ ] Phase 10 — rate limiting, Swagger docs, tests

## Notes

- I keep `LEARNINGS.md` in the repo — one short note per concept/bug. Remind me to update it.
- Ignore Docker, Kubernetes and CI for now.
