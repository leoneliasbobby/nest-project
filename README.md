# Daily Habit Tracker (HabitPulse)

A full-stack **Daily Habit Tracker** web application built with **React (Vite)**, **Node.js**, **Express.js (CommonJS)**, and **MongoDB (Mongoose)**. Create daily or custom-weekday habits, track daily completions with instant undo, monitor consecutive scheduled streaks, and review weekly and monthly progress trends.

## Features

- **Dashboard Overview**: Displays today's date, total active habits, completed today count, completion percentage bar, best current/all-time streaks, and today's interactive habit list.
- **Habit Management**: Create, edit, archive/restore, and delete habits (with confirmation) including name, optional description, category (`Health`, `Fitness`, `Study`, `Personal`, `Other`), frequency (`daily` or selected weekdays), and optional numeric target (e.g., `2 litres`, `30 minutes`).
- **Daily Completion & Undo**: Mark habits complete for today and undo completions anytime. Duplicate records for the same habit and local calendar day are prevented at both the API and database index levels.
- **Smart Streak Tracking**: Computes current and longest streaks using consecutive *scheduled* days only—unscheduled weekdays neither inflate nor break a streak, and timezone-safe `YYYY-MM-DD` calendar strings prevent duplicate-day drift.
- **Progress & History**: Includes a 7-day completion trend chart, interactive monthly completion calendar/heatmap (filterable by habit or all habits), and a habit-wise consistency table.
- **Settings**: Customize light/dark theme, week start day (Monday/Sunday), dashboard visibility for unscheduled habits, restore or delete archived habits, check live backend/MongoDB health, and export a full JSON backup.

## Technologies Used

- **Frontend**: React 19, Vite, JavaScript (`.jsx` / `.js`), HTML5, CSS3, `lucide-react`
- **Backend**: Node.js, Express.js (CommonJS), `cors`, `dotenv`
- **Database**: MongoDB with Mongoose ODM
- **Testing**: Node.js built-in test runner (`node:test`) with `mongodb-memory-server`

## Folder Structure

```text
nest project/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CalendarHeatmap.jsx
│   │   │   ├── ConfirmModal.jsx
│   │   │   ├── HabitCard.jsx
│   │   │   ├── HabitFormModal.jsx
│   │   │   ├── Layout.jsx
│   │   │   ├── StatCard.jsx
│   │   │   └── WeeklyTrendChart.jsx
│   │   ├── hooks/
│   │   │   ├── useHabitTracker.js
│   │   │   └── useSettings.js
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── HabitsPage.jsx
│   │   │   ├── ProgressPage.jsx
│   │   │   └── SettingsPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── styles/
│   │   │   └── global.css
│   │   ├── utils/
│   │   │   └── dateUtils.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── completionController.js
│   │   ├── habitController.js
│   │   └── progressController.js
│   ├── middleware/
│   │   ├── errorMiddleware.js
│   │   └── validateMiddleware.js
│   ├── models/
│   │   ├── Habit.js
│   │   └── HabitCompletion.js
│   ├── routes/
│   │   ├── completionRoutes.js
│   │   ├── habitRoutes.js
│   │   └── progressRoutes.js
│   ├── tests/
│   │   └── api.test.js
│   ├── utils/
│   │   ├── dateUtils.js
│   │   └── streakUtils.js
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```

## Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm**
- **MongoDB** (either a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster or a local MongoDB Community Server instance)

## Setup & Installation

### 1. Install Backend Dependencies

```bash
cd server
npm install
```

### 2. Install Frontend Dependencies

```bash
cd client
npm install
```

### 3. Configure MongoDB (Atlas or Local)

- **Option A — MongoDB Atlas (Cloud)**:
  1. Create a free cluster in MongoDB Atlas.
  2. Create a database user and allow network access from your IP address.
  3. Copy your connection string (`mongodb+srv://<username>:<password>@<cluster-url>/<database-name>`).
- **Option B — Local MongoDB**:
  1. Start your local MongoDB server (`mongod`).
  2. Use `mongodb://127.0.0.1:27017/daily-habit-tracker` as your connection string.

### 4. Create the Environment File (`server/.env`)

Copy `server/.env.example` to `server/.env` and replace the placeholder values:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/<database-name>
CLIENT_URL=http://localhost:5173
```

> **Note**: Never commit `.env` to version control. It is excluded in `.gitignore`.

## Running the Application

Start the backend and frontend in two separate terminals:

### Terminal 1 — Start Backend Server

```bash
cd server
npm run dev
```

Or for standard production run:

```bash
cd server
npm start
```

The backend runs on `http://localhost:5000`.

### Terminal 2 — Start Frontend Dev Server

```bash
cd client
npm run dev
```

The React app runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

### Running Backend Tests

```bash
cd server
npm test
```

## Hosting with Docker Compose

### Local / Single-Host Compose (`docker-compose.yml`)

```bash
docker compose up --build
```

- Frontend (Nginx): `http://localhost:3000` (override with `FRONTEND_PORT`)
- Backend API: `http://localhost:5000/api` (override with `BACKEND_PORT`)
- MongoDB: `127.0.0.1:27017` (persisted in the `mongo_data` volume; override with `MONGO_PORT`)

To stop the stack:

```bash
docker compose down
```

### Production CI/CD Deployment (`docker-compose.prod.yml`)

A production Compose stack and GitHub Actions workflow ([.github/workflows/deploy.yml](.github/workflows/deploy.yml)) are included for deploying to **AWS ECR + EC2** behind host Nginx. See [DEPLOYMENT.md](DEPLOYMENT.md) for the full setup guide.

## API Endpoint Summary

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Check backend and MongoDB connection status |
| `GET` | `/api/habits` | Get active habits (supports `?date=YYYY-MM-DD`, `?archivedOnly=true`, `?category=...`) |
| `POST` | `/api/habits` | Create a new habit |
| `GET` | `/api/habits/:id` | Get a single habit and its completion history |
| `PUT` | `/api/habits/:id` | Update or archive/restore a habit |
| `DELETE` | `/api/habits/:id` | Delete a habit and its completion records |
| `GET` | `/api/completions` | Get completions (`?date=YYYY-MM-DD` or `?startDate=...&endDate=...&habitId=...`) |
| `POST` | `/api/completions` | Mark a habit complete for a date (`{ habitId, date }`) |
| `DELETE` | `/api/completions/:id` | Remove (undo) a completion record |
| `GET` | `/api/progress/summary` | Get today's overview, weekly trend, monthly calendar data, and per-habit streaks |
| `GET` | `/api/progress/export` | Export all habits and completion records as JSON |
