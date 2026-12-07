# Task Dashboard (React + Express + MongoDB)

A full-stack task manager with a responsive dashboard UI. React talks to an Express REST API using `async/await` + `fetch()`, and all data is stored in a local MongoDB database via Mongoose.

## Features
- Create, read, update and delete tasks (title, description, priority, status, due date)
- Delete confirmation dialog, add/edit modals (edit is prefilled)
- Quick status change straight from the table
- Search by title, filter by status and priority
- Live statistics cards (total / pending / in progress / completed)
- Client + server validation with clear field errors
- Loading, empty and error states, success/error toasts
- Responsive layout (desktop, tablet, mobile)

## Project structure
```
task-dashboard/
├── client/                 React (Vite) frontend
│   └── src/ (App.jsx, api.js, components/, utils/, index.css)
├── server/                 Express backend
│   ├── models/Task.js
│   ├── routes/taskRoutes.js
│   ├── controllers/taskController.js
│   ├── middleware/ (errorHandler, validateObjectId)
│   ├── utils/ (validateTask, AppError)
│   ├── scripts/test-crud.js
│   └── .env.example
└── README.md
```

## Prerequisites
- Node.js 18 or newer
- MongoDB Community Server running locally

## 1. MongoDB local setup
- **Windows:** install MongoDB Community Server (choose "Install as a Service"). It starts automatically on port 27017. Otherwise run `mongod` in a terminal.
- **macOS:** `brew tap mongodb/brew && brew install mongodb-community && brew services start mongodb-community`
- **Linux (Ubuntu):** install `mongodb-org`, then `sudo systemctl start mongod`

Check it is running: `mongosh` should connect to `mongodb://127.0.0.1:27017`. The database `task_dashboard` is created automatically on first insert.

## 2. Install
```bash
cd task-dashboard
npm run install:all
```
(or run `npm install` separately inside `server/` and `client/`)

## 3. Environment variables
`server/.env` (already included, copy from `.env.example` if missing):
```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/task_dashboard
CLIENT_URL=http://localhost:5173
```
`client/.env`:
```
VITE_API_URL=http://localhost:5000/api
```

## 4. Run (two terminals)
```bash
# Terminal 1 - backend
cd server
npm run dev

# Terminal 2 - frontend
cd client
npm run dev
```
Open http://localhost:5173

## 5. API
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks?search=&status=&priority=` | List tasks (newest first) |
| GET | `/api/tasks/stats` | Counts by status |
| GET | `/api/tasks/:id` | Single task |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task (send `title`, plus any other fields) |
| DELETE | `/api/tasks/:id` | Delete task |

Status codes: 200, 201, 400 (validation / bad id), 404, 413, 500.

### curl examples
```bash
curl -X POST http://localhost:5000/api/tasks -H "Content-Type: application/json" \
  -d '{"title":"Write report","priority":"High","status":"Pending","dueDate":"2026-12-31"}'

curl http://localhost:5000/api/tasks
curl "http://localhost:5000/api/tasks?search=report&status=Pending"
curl http://localhost:5000/api/tasks/<ID>

curl -X PUT http://localhost:5000/api/tasks/<ID> -H "Content-Type: application/json" \
  -d '{"title":"Write report","status":"Completed","priority":"Low"}'

curl -X DELETE http://localhost:5000/api/tasks/<ID>
```
PowerShell users: use `curl.exe` or `Invoke-RestMethod`.

### Automated CRUD check
With the backend running:
```bash
cd server
npm run test:crud
```
It creates, reads, updates, filters, validates and deletes a task and prints PASS/FAIL for each step.

## Security notes
- Whitelisted fields only; strings trimmed and stripped of HTML tags/control characters
- ObjectIds validated (24-hex) before any query; filter values type-checked (blocks `$ne`-style operator injection)
- Search text is regex-escaped; JSON body limited to 10 KB
- CORS restricted to `CLIENT_URL`; error responses never expose stack traces or DB details
- Credentials live in `.env` (git-ignored)

## Troubleshooting
- `ECONNREFUSED` / "Could not connect to MongoDB": MongoDB is not running. Start the service.
- "Cannot reach the server" in the UI: backend not running, or `VITE_API_URL` is wrong. Restart Vite after editing `client/.env`.
- CORS error: make sure `CLIENT_URL` matches the exact frontend URL, then restart the server.
