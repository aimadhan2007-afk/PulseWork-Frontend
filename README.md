# PulseWorks AI

A secure team workspace built with the MERN stack: task management, role-based access, file attachments, AI task summaries (Google Gemini), real-time chat and notifications.

## Features

- **Auth:** register / login / logout, bcrypt password hashing, JWT stored in an HttpOnly cookie, expired-token handling
- **Roles (RBAC):** Admin and Member, enforced in backend middleware (`protect`, `authorize`) and ownership checks
- **Tasks:** full CRUD, priority, status, due date, assignment, search by title, filter by status, sort by priority / due date
- **Users (admin):** list users, view details + assigned tasks, change role, activate / deactivate
- **Uploads:** Multer (memory) + Cloudinary, 5 MB limit, file type check, only the HTTPS URL is saved in MongoDB
- **AI:** Gemini summary of a task (`@google/genai`), key kept in backend, rate limited
- **Real time (Socket.IO):** JWT-authenticated sockets, private chat with history, online/offline status, task notifications, live activity feed
- **Logging & security:** Winston logs, Helmet, restricted CORS, rate limiting, Zod validation, centralized error handler
- **UI:** React + Tailwind, light mode by default with a dark mode toggle, responsive

## Folder structure

```
pulseworks-ai/
├── frontend/   React (Vite) app
│   └── src/ components, pages, layouts, context, services, hooks, utils
├── backend/    Express API
│   ├── config/ controllers/ models/ routes/ middleware/ sockets/ utils/
│   └── server.js
└── README.md
```

## Requirements

- Node.js 20 or newer
- MongoDB (local install **or** a free MongoDB Atlas cluster)
- Optional but needed for those features: a Cloudinary account (uploads) and a Gemini API key (AI summary)

## Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # Windows: copy .env.example .env
```

Open `backend/.env` and fill in at least `MONGO_URI` and `JWT_SECRET`. Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Then start it:

```bash
npm run dev
```

You should see `MongoDB connected` and `Server running on port 5000`. Check `http://localhost:5000/api/health`.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`.

### 3. First admin

The **first account that registers becomes the Admin**. Everyone after that is a Member. The admin can promote others from the Users page.

## Environment variables (backend/.env)

| Variable | What it does |
|---|---|
| `NODE_ENV` | `development` or `production`. In production, server error details are hidden from users |
| `PORT` | Port the API listens on (5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign login tokens. Keep it private and long |
| `JWT_EXPIRES_IN` | How long a login lasts, e.g. `7d` |
| `JWT_COOKIE_NAME` | Name of the cookie holding the token |
| `COOKIE_HTTP_ONLY` | `true` means browser JavaScript cannot read the cookie |
| `COOKIE_SECURE` | `true` sends the cookie over HTTPS only (use `true` in production) |
| `COOKIE_SAME_SITE` | `lax`, `strict` or `none`. Use `none` (with `COOKIE_SECURE=true`) only if frontend and backend are on different sites |
| `COOKIE_DOMAIN` | Cookie domain. Leave empty for localhost |
| `CLIENT_URL` | The only frontend origin allowed by CORS |
| `SOCKET_CORS_ORIGIN` | Origin allowed to open Socket.IO connections |
| `GEMINI_API_KEY` | Google AI Studio key for summaries (https://aistudio.google.com/apikey) |
| `GEMINI_MODEL` | Gemini model name, default `gemini-2.5-flash`. If Google retires it, set a current model name here |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | From your Cloudinary dashboard |
| `MAX_FILE_SIZE_MB` | Upload size limit (5) |
| `ALLOWED_FILE_TYPES` | Comma-separated MIME types allowed for upload |
| `RATE_LIMIT_WINDOW_MS` | Rate-limit window in milliseconds |
| `RATE_LIMIT_MAX_REQUESTS` | Max API requests per IP per window |
| `AUTH_RATE_LIMIT_MAX` | Max login/register attempts per IP per window |
| `AI_RATE_LIMIT_MAX` | Max AI summary requests per IP per window |
| `LOG_LEVEL` | `error`, `warn`, `info` or `debug` |
| `LOG_DIR` | Folder for Winston log files (`logs/activity.log`, `logs/error.log`) |

Frontend (`frontend/.env`): `VITE_API_URL` is the backend address. Never put secrets in frontend variables.

## Roles and permissions

| Action | Admin | Member |
|---|---|---|
| View tasks | All tasks | Tasks they created or that are assigned to them |
| Create task | Yes (can assign to anyone) | Yes (always assigned to themselves) |
| Update task / change status | Any task | Tasks they created or are assigned to |
| Assign task to others | Yes | No |
| Delete task | Yes | No |
| Manage users (role, active/inactive, view details) | Yes | No |
| View / edit own profile | Yes | Yes |

An admin cannot change their own role or deactivate themselves (prevents locking everyone out).

## API overview

All routes start with `/api`. Everything except register, login and health needs the login cookie.

| Method | Route | Access |
|---|---|---|
| POST | `/auth/register`, `/auth/login` | Public (rate limited) |
| POST | `/auth/logout` | Logged in |
| GET / PUT | `/auth/me` | Logged in |
| GET | `/users` | Admin |
| GET | `/users/directory` | Logged in (names only, for chat and assignment) |
| GET | `/users/:id` | Admin (also returns the user's assigned tasks) |
| PUT | `/users/:id/role`, `/users/:id/status` | Admin |
| POST / GET | `/tasks` | Logged in (GET supports `search`, `status`, `sortBy`, `order`) |
| GET | `/tasks/assigned/me` | Logged in |
| GET / PUT | `/tasks/:id` | Admin, creator or assignee |
| PUT | `/tasks/:id/assign` | Admin |
| DELETE | `/tasks/:id` | Admin |
| POST / DELETE | `/tasks/:id/attachment` | Admin, creator or assignee |
| POST | `/ai/summary` | Logged in (rate limited) |
| GET | `/notifications`, PUT `/notifications/:id/read`, PUT `/notifications/read-all` | Own notifications only |
| GET | `/chat/:userId`, `/chat/unread`, `/chat/online` | Logged in |
| GET | `/dashboard`, `/activity` | Logged in (scoped by role) |

Socket.IO events: `message:send` (client to server), and `message:new`, `notification:new`, `users:online`, `activity:new`, `task:changed` (server to client).

## Testing with Postman

Postman keeps cookies automatically, so after login the other requests work.

1. `POST /api/auth/register` with `{"name":"Admin","email":"admin@test.com","password":"secret123"}`
2. `GET /api/auth/me` should return the user.
3. `POST /api/tasks` with `{"title":"First task","description":"Write the project report","priority":"high"}`
4. `GET /api/tasks?search=first&status=pending&sortBy=priority&order=desc`
5. Register a second user, log in as them, and try `DELETE /api/tasks/:id` (expect **403**) and `GET /api/users` (expect **403**).
6. Call `/api/tasks` without logging in (expect **401**).

## Demo guide

1. Register the first user (becomes admin). Open a second browser or private window and register a member.
2. As admin: create a task and assign it to the member. The member gets a pop-up notification instantly.
3. Open the task, attach a file, and click **Generate AI Summary**.
4. As the member: change the task status. The admin gets a notification and the dashboard activity feed updates live.
5. Open **Chat** in both windows and send messages. Show the online indicator and message history after a refresh.
6. As admin: open **Users**, change a role, deactivate the member (their next request is rejected).
7. Show the dark mode toggle and the log files in `backend/logs/`.
8. Show that a member calling an admin API directly gets 403 (proves the backend enforces roles).

## Screenshots to take for submission

Login, Register, Dashboard (admin and member), Task list with filters, Create task, Task details with AI summary, Users page, Chat with two users, Notifications, Settings in dark mode, Postman 401/403 responses, the Winston log file.

## Publishing to GitHub

```bash
cd pulseworks-ai
git init
git add .
git commit -m "Initial commit: PulseWorks AI"
git branch -M main
git remote add origin https://github.com/<your-username>/pulseworks-ai.git
git push -u origin main
```

Check `git status` first and make sure `.env` files are **not** listed. Make small, meaningful commits as you continue.

## Security notes

- Passwords are hashed with bcrypt; the hash is never returned by the API.
- The JWT lives in an HttpOnly cookie. Cross-site requests are limited by CORS and `SameSite`.
- Search text is escaped and query values are type-checked before reaching MongoDB.
- Uploaded files are checked for size and type. Attachment links are only returned by task endpoints that check permissions. The Cloudinary link itself is a long, unguessable public URL, so treat attachments as private-by-obscurity, not as encrypted storage.
- AI output and chat messages are rendered as plain text, never as HTML.
