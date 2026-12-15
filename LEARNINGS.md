# Learnings

One short note per concept or bug: what it is, why it matters, and what tripped me up.

## Phase 0 — Setup

- **app.js vs index.js**: app.js builds the app (middlewares, routes) and exports it. index.js starts it with `app.listen()`. Keeping them separate lets tests import the app without opening a real port.
- **ESM import order**: all `import`s in a file run first, top to bottom, and only then does the file's own code run. Each imported module runs its top-level code when it's imported.
- **dotenv/config first**: `import "dotenv/config"` must be the first import, so `.env` is loaded before any _other module_ reads `process.env` while it's being imported (e.g. `config/env.js`). The code inside index.js itself always runs after all imports, so moving the import down doesn't break `const PORT = process.env.PORT` in index.js. It breaks the modules imported before dotenv.
  - Experiment: put `console.log(process.env.PORT)` at the top of app.js and import app.js before dotenv. It logs `undefined`, while index.js still logs 8000.
- **express.json()**: a middleware that parses a JSON request body into `req.body`. Without it, `req.body` is `undefined`. It must come before the routes, because Express runs middlewares and routes top to bottom.
- **Env values are strings**: `process.env.PORT` is `"8000"`, not `8000`. Convert with `Number()` when you need a number.
- **Reading Node errors**: the first line gives the error type and message. The first `at file:///...` line pointing to my own file gives file:line:column. Ignore the `node:internal` lines.
- **ESM imports need the `.js` extension**: write `"./app.js"`, not `"./app"`.

## STEP 2

- **Fail fast (config/env.js)**: check all required env vars once at startup; if any are missing or invalid, print every error and `process.exit(1)`. A crash at startup is obvious; a crash on the first real request is not.
- **process.exit(code)**: stops Node immediately. `0` = success, `1` = failure. Deploy tools use the code to know the app failed to start.
- **One place reads process.env**: other files import `env` from config/env.js. Values are cleaned up (PORT is a number) and the object is frozen so nothing can change it.
- **Number("abc") is NaN**: use `Number.isInteger()` to catch both NaN and decimals.

## STEP 3

- **Consistent response shape**: every success is `new ApiResponse(statusCode, data, message)`; every failure is `throw new ApiError(statusCode, message, errors)`. The frontend only checks `success`.
- **extends Error + super(message)**: gives ApiError a message and a stack trace. `super()` must be called before using `this`.
- **instanceof ApiError**: tells "error we threw on purpose (safe to show)" apart from "unexpected bug (hide details, log it)".
- **res.status() vs statusCode in body**: res.status() sets the real HTTP status; the body field is just a copy for the client. They must match.
- **Express default error handler**: returns HTML with a stack trace. Not OK for an API, which is why we need our own errorHandler.

## STEP 4

- **Request pipeline**: Express runs app.use() and routes top to bottom. First one to send a response wins. notFound goes after all routes; errorHandler is last.
- **next**: next() = continue; next(err) or throw = jump to the error handler.
- **Error handler needs 4 params**: Express tells it apart from normal middleware only by counting params (err, req, res, next).
- **Express 5 catches async errors**: errors thrown in async routes go to the error handler automatically, so no asyncHandler wrapper.
- **Hide 5xx details**: log the full error on the server, send only "Internal Server Error" to the client. Raw errors can leak secrets, SQL, file paths.
- **Stack trace only in development**: it reveals code structure.
- **Safe defaults**: start with 500 and only trust what you recognize (ApiError, JSON parse error).
- **Invalid JSON = 400**: express.json() throws type "entity.parse.failed"; it's the client's fault, not a 500.

## STEP 5

- **morgan**: logs every request (method, path, status, time). "dev" format locally, "combined" in production. Put it first so it logs everything.
- **Origin** = protocol + domain + port. localhost:5173 and localhost:8000 are different origins.
- **Same-origin policy**: browsers block JS from reading responses from another origin, to protect users (e.g. evil.com reading your bank API with your cookies).
- **CORS**: the API tells the browser which origins may read its responses (Access-Control-Allow-Origin). Enforced ONLY by browsers. Postman/curl ignore it. It is NOT API security; auth and RBAC are.
- **credentials: true**: lets the browser send cookies cross-origin (needed for the refresh token). Cannot be combined with origin "*".
- **Preflight**: browser sends OPTIONS first for PATCH/PUT/DELETE or JSON bodies. cors() answers it, so it must come before routes.
- **cookie-parser**: turns the raw "Cookie" header into the req.cookies object.
- **Body limit**: express.json({ limit: "16kb" }); too big → "entity.too.large" → 413, not 500.
- **x-powered-by**: disable it so the API doesn't advertise it runs Express.

## STEP 6

- **Layers**: app.js (wiring) → routes (URL + method → controller) → controllers (req/res, call service, send ApiResponse) → services (business logic + SQL, no req/res).
- **Why services don't touch req/res**: reusable (API, scripts, tests) and testable without faking HTTP.
- **Router**: a mini app for a group of routes. app.use("/api/v1/x", router) mounts it; paths inside are relative ("/" = /api/v1/x).
- **Pass, don't call**: .get(healthcheck), not .get(healthcheck()). Express calls it later.
- **router.route("/path")**: chain .get().put().delete() on one path without repeating it.
- **Times in APIs**: send ISO 8601 UTC (toISOString), let the client convert.

## Phase 1 — PostgreSQL + users + signup

- **Least privilege**: the app logs in as its own role (support_desk_app) that owns only its database, never as the postgres superuser.
- **Connection pool**: reuses a few open connections instead of opening one per request (slow). One pool for the whole app; pool.query borrows and returns a connection automatically.
- **connectionTimeoutMillis**: fail after N ms instead of hanging forever when the DB is down.
- **pool.on("error")**: an "error" event with no listener crashes Node. Always listen on the pool.
- **Connection string**: postgres://user:password@host:port/db. Special characters in the password (@ : / #) break it.
- **Top-level await**: ESM allows await outside functions. index.js waits for the DB before app.listen().
- **ECONNREFUSED**: nothing is listening on that host:port (service down or wrong port).
- **try/catch rule**: catch only what you can handle. Catching a DB connection failure at startup to exit cleanly is fine; wrapping controllers to hide errors is not.

## STEP 2

- **pg error message can be empty**: ECONNREFUSED errors have an empty err.message; the useful bit is err.code.
- **Migrations**: numbered SQL files in git (001_, 002_...) that change the DB structure. Run once, in order. Never change structure by clicking in pgAdmin.
- **DB constraints vs Node validation**: Node gives friendly messages; DB constraints (NOT NULL, UNIQUE, CHECK) guarantee correctness, even against race conditions (two signups at the same moment).
- **Never store passwords**: store a one-way bcrypt hash in password_hash. Can't be reversed; login compares hashes.
- **UUID v7 ids**: not guessable like 1,2,3, and time-ordered so indexes stay fast. uuidv7() is built into PostgreSQL 18+.
- **TIMESTAMPTZ, not TIMESTAMP**: always store time with time zone.
- **UNIQUE is case-sensitive**: force lowercase emails (CHECK email = LOWER(email)) or "A@x.com" and "a@x.com" both register.
- **NOT NULL allows ''**: add a CHECK to block blank strings.
- **PG error codes**: 23505 unique_violation, 23502 not_null_violation, 23514 check_violation.
- **snake_case in SQL, camelCase in JS**: convert with AS "camelCase" in SELECTs.

### Step 3 — Signup

- **bcrypt cost factor**: each +1 doubles the time. Cost 12 ≈ 0.25s per hash: fine for one login, brutal for attackers trying billions.
- **Salt**: random per password, stored inside the hash ($2b$12$<salt><hash>). Same password → different hash; defeats rainbow tables.
- **bcrypt 72-byte limit**: bytes after 72 are silently ignored → reject longer passwords. Count bytes (Buffer.byteLength), not characters.
- **hash() not hashSync()**: Node runs JS on one thread; sync hashing freezes every request.
- **Validate: missing vs empty vs wrong type**: check type BEFORE calling .trim() or it crashes.
- **Normalize input**: trim names, trim + lowercase emails. Never alter passwords.
- **Mass assignment**: never insert req.body as-is. Validator returns a new object with only allowed fields; role comes from the DB default.
- **400 vs 422**: 400 = can't read it (bad JSON); 422 = readable but values invalid.
- **Insert and catch 23505 → 409**: one query and no race condition (vs SELECT-then-INSERT). Re-throw everything else.
- **Parameterized SQL ($1, $2)**: values are sent separately from the SQL, so they can never run as code. Never build SQL with template strings.
- **RETURNING**: get the inserted row back without a second SELECT. Never select password_hash, so it can't leak.
- **Middleware factory / closure**: validate(validator) returns a middleware that remembers which validator to use.
- **Forgetting next()**: the request hangs forever.
- **201 Created**: for a POST that creates something.

## Phase 2 — Login + JWT

- **Stateless HTTP**: the server doesn't remember you; the client sends proof (a token) on every request: `Authorization: Bearer <token>`.
- **JWT = header.payload.signature**: base64url-encoded, NOT encrypted. Anyone can read the payload, so never put secrets in it.
- **Signature**: HMAC of header+payload with a server-only secret. Changing the payload breaks the signature → readable by anyone, changeable by no one.
- **Claims**: sub (user id), iat (issued at), exp (expires). Keep the payload minimal.
- **Secrets**: generate with crypto.randomBytes(64); never invent by hand. Validate length at startup.
- **Pin the algorithm**: jwt.verify(..., { algorithms: ["HS256"] }) blocks the "alg: none" attack.
- **Can't revoke a JWT**: it's valid until exp → keep access tokens short (15m); refresh tokens (Phase 3) handle the rest.
- **verifyJWT checks the DB too**: deleted users locked out immediately; role always current.
- **Same error for wrong email / wrong password**: prevents user enumeration. Also run bcrypt against a dummy hash so timing doesn't leak it.
- **Login validation is looser than signup**: old users must still log in if rules get stricter.
- **401 vs 403**: 401 = who are you? (no/bad token, bad password). 403 = I know you, but not allowed.
- **instanceof with inheritance**: check the child class (TokenExpiredError) before the parent (JsonWebTokenError).
- **Catch only what you can handle**: convert only JWT errors to 401; re-throw the rest.
- **req.user**: the auth middleware attaches the user; later middlewares/controllers read it.
- **Node lowercases header names**: read req.headers.authorization.
