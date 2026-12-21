# Intern Tracker

[![Tests](https://github.com/papangkorn-domtod/intern-tracker/actions/workflows/test.yml/badge.svg)](https://github.com/papangkorn-domtod/intern-tracker/actions/workflows/test.yml)

A full-stack web app for tracking internship applications: where I applied, the current status, and when to follow up.

**Live demo:** https://intern-tracker-pi.vercel.app

| Email | Password |
| --- | --- |
| `demo@example.com` | `demo1234` |

> The API runs on a free tier that sleeps when idle, so the first login can take about 15 seconds or more. The demo account is shared, so its data may change. The interface is in Thai.

## Screenshots

<p>
  <img src="docs/images/applications-desktop.png" alt="Application list on desktop" width="65%">
  <img src="docs/images/applications-mobile.png" alt="Application list on mobile" width="28%">
</p>

<img src="docs/images/application-form.png" alt="Form for adding an application" width="35%">

## Why I built this

I am applying for internships in early 2027 and was keeping my notes in a notes app. It was hard to see which companies I had contacted and when to follow up, so I built one place for all of it.

## Features

- Register and log in with JWT authentication
- Add, edit, and delete applications with a status, dates, and notes
- Each user can only see and change their own data
- Admin page that lists all users
- Responsive layout for mobile and desktop
- Clear messages for loading, empty, and error states

## Tech stack

| Part | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, React Router |
| Backend | Node.js, Express 5, Zod |
| Database | PostgreSQL |
| Testing | Vitest, Supertest |
| DevOps | Docker, GitHub Actions, Vercel, Render, Neon |

## Architecture

```mermaid
flowchart LR
  Browser --> Vercel["Vercel<br/>React app"]
  Vercel -->|"/api/* rewrite"| Render["Render<br/>Express API in Docker"]
  Render -->|SSL| Neon["Neon<br/>PostgreSQL"]
```

## Design decisions

- **Users only see their own data.** Every query filters by the `user_id` from the JWT. Asking for another user's application returns 404 instead of 403, so the API does not reveal that the record exists.
- **The database protects relationships.** Applications reference companies with a foreign key. Deleting a company that still has applications fails in PostgreSQL (error 23503), and the API returns 409 Conflict with a clear message instead of 500.
- **Ownership is checked on create and update.** The API checks that the selected company belongs to the user. I found this bug, wrote a failing test first, then fixed it (TDD).
- **One codebase for every environment.** Settings come from environment variables (`PORT`, `DATABASE_URL`, `JWT_SECRET`), so the same code runs locally, in Docker, in CI, and in production. No secrets are committed.
- **Vercel forwards `/api/*` to the API.** The browser talks to one domain only, so no CORS setup is needed, and the frontend calls `/api/...` the same way as with the Vite proxy in development.
- **Neon for the database.** Render's free PostgreSQL expires after 30 days, but the demo must stay online through the application period (February–March 2027). The API reaches the database through a connection string with SSL, so they can be on different providers.
- **Tests and CI.** 12 API tests (Vitest + Supertest) run against a separate test database. GitHub Actions runs them and builds the frontend on every push and pull request. I broke a test on purpose to confirm that CI really fails.

## Running locally

Requirements: Node.js and PostgreSQL. Docker is optional.

**1. Database**

```bash
createdb intern_tracker
psql intern_tracker -f server/schema.sql
```

**2. API** (http://localhost:3000)

```bash
cd server
npm install
echo "JWT_SECRET=change-me" > .env
node --env-file=.env index.js
```

**3. Web app** (http://localhost:5173, forwards `/api` to the API)

```bash
cd client
npm install
npm run dev
```

**Or run the API and database with Docker** (API on http://localhost:3001):

```bash
docker compose up -d --build
```

## Running tests

The tests use a separate database and clear it before each run.

```bash
createdb intern_tracker_test
psql intern_tracker_test -f server/schema.sql
cd server
npm test
```

## Next steps

- A "follow up today" page that lists applications due today or overdue
- Filter applications by status
- A page to edit and delete companies
- Frontend tests