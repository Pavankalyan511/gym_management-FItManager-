# Copilot Instructions

## Repository layout

- This workspace currently contains a Node.js/Express backend in `backend/`; `frontend/` is present but has no application files.
- Run backend commands from `backend/`.
- The API uses MongoDB through Mongoose.

## Build and run commands

From `backend/`:

- Install dependencies: `npm install`
- Start normally: `npm start`
- Start with reload: `npm run dev`
- Create an admin interactively: `node seedAdmin.js`
- Create a trainer interactively: `node seedTrainer.js`

The server requires `MONGO_URI` and `JWT_SECRET`. `PORT` is optional and defaults to `5000`.

The API exposes `GET /` for a basic welcome response and `GET /health` for database connectivity. With the server running, check it with `curl http://localhost:5000/health` (adjust the port if `PORT` is changed).

There is currently no test runner or lint configuration in the backend `package.json`, and no test files or lint scripts are present. Do not invent `npm test` or a lint command until tooling is added. A single test can be run only after a test framework and test file are introduced.

## Architecture

`backend/index.js` is the composition root:

- Loads environment variables and CORS/JSON middleware.
- Registers route modules under `/auth`, `/plans`, `/memberships`, `/attendance`, `/admin`, and `/trainer`.
- Connects to MongoDB before listening.
- Mounts `trainerChangeRoutes` under `/memberships`, so trainer-change endpoints share the memberships route prefix.

Follow the existing request flow:

1. Add or update a route in `backend/routes/<area>Routes.js`.
2. Implement controller logic in `backend/controllers/<area>Controller.js`.
3. Use Mongoose models in `backend/models/` for persistence.
4. Register the route in `backend/index.js` if it is a new route module or mount path.

The main domain models are `User`, `Plan`, `Membership`, `Attendance`, and `TrainerChangeRequest`.

Authentication is JWT-based:

- `protect` requires `Authorization: Bearer <token>` and places the verified payload on `req.user`.
- `authorize(...roles)` is composed after `protect` to restrict handlers to named roles.
- JWT payloads contain `id` and `role`; login tokens expire after one day.
- Passwords are hashed by the `User` schema pre-save hook and are excluded from normal queries with `select: false`.

## API conventions

- Use CommonJS modules and Express 5 route modules with `module.exports = { ... }`.
- Controllers return JSON and consistently use `{ detail: "..." }` for error bodies.
- Preserve the existing status-code conventions:
  - `422` for missing, malformed, or invalid input
  - `401` for authentication failures
  - `403` for inactive accounts or insufficient role authorization
  - `404` for missing resources
  - `409` for duplicate/conflicting state
  - `204` for successful deletion with no body
- Catch Mongoose `ValidationError` and `CastError` where relevant and translate them to client-facing `422` responses.
- Normalize registration/login email addresses by trimming and lowercasing before lookup or creation.
- Public registration only creates `member` users; `admin` and `trainer` accounts are created through seed scripts or direct controlled provisioning.
- Use the `req.user.id` value, not user data from the request body, to scope member-owned records.
- Treat active memberships as `is_active: true` with `end_date >= now`.
- Use MongoDB ObjectIds and validate route/body ObjectId values with `mongoose.Types.ObjectId.isValid()` when a route parameter or identifier needs explicit validation.
- Attendance stores `attendance_date` as a `YYYY-MM-DD` string for daily queries and keeps the actual check-in timestamp in `check_in`. It has a compound unique index on member/date.
- Date range query parameters use `YYYY-MM-DD`, and start dates must not be later than end dates.
- Trainer-change requests use a pending/approved/rejected status and enforce one pending request per membership through a partial unique index.

## Configuration and safety

- Keep runtime configuration in `backend/.env` and do not print or add credentials to source changes.
- MongoDB connection and startup failures are fatal: connection code calls `process.exit(1)`.
- Seed scripts depend on the same `MONGO_URI` and create users through the Mongoose `User` model, so password hashing and validation remain in effect.
