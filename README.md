# OpsPilot — Incident and Service Health Management

OpsPilot is a MERN-stack operations workspace for tracking service health, coordinating incidents, assigning responders, recording comments, and reviewing incident activity. It was built as a practical full-stack application and internship assessment project.

## Problem and workflows

Operations teams need a shared place to identify affected services, assign incidents, update their status, and document investigation progress. Users register or sign in, review the dashboard, create and assign incidents, update status, and add comments. Admins can also configure services; public registration creates Developer accounts only.

## Features

- JWT authentication and Admin/Developer authorization
- Dashboard statistics, charts, service health, and recent incidents
- Admin-only service creation, editing, and deletion
- Incident creation, editing, filtering, search, pagination, status, severity, and assignment
- Incident comments and activity history
- Responsive interface with loading, empty, retry, and error states

## Technology

- **Frontend:** React, Vite, React Router, Axios, Recharts, Lucide React
- **Backend:** Node.js, Express, Mongoose, MongoDB, JWT, bcryptjs, express-validator
- **Tests:** Vitest, Testing Library, Jest, Supertest

## Architecture

The React single-page application in `client/` talks to the Express JSON API in `server/`. The API uses Mongoose models for MongoDB persistence. Authentication is handled with JWT middleware; route-level authorization restricts administrative operations. Frontend interaction tests mock the HTTP API, while backend API tests use isolated test doubles rather than the production database.

```text
opspilot/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/       # Charts
│   │   ├── context/          # Authentication provider and hook
│   │   ├── services/         # Axios API client
│   │   ├── styles/
│   │   ├── test/             # Frontend test setup
│   │   ├── OpsPilotApp.jsx   # Routes and application screens
│   │   └── OpsPilotApp.test.jsx
│   ├── vercel.json           # React Router SPA rewrite
│   └── package.json
├── server/
│   ├── config/               # MongoDB connection
│   ├── controllers/
│   ├── middleware/           # Authentication, authorization, errors
│   ├── models/               # Mongoose schemas
│   ├── routes/
│   ├── tests/
│   ├── utils/
│   ├── .env.example
│   └── server.js
└── README.md
```

MongoDB stores users, services, incidents, comments, and activity logs.

## Run locally

Install the dependencies:

```powershell
cd server
npm install
cd ..\client
npm install
```

Configure the backend environment:

```powershell
cd ..\server
Copy-Item .env.example .env
```

Edit `server/.env` and set:

- `MONGODB_URI` — your MongoDB Atlas connection string
- `JWT_SECRET` — a long, unique random secret
- `JWT_EXPIRES_IN` — token lifetime, such as `7d`
- `CLIENT_URL` — frontend origin, normally `http://localhost:5173`
- `PORT` — local port, normally `5000`
- `NODE_ENV=development`
- `USE_GOOGLE_DNS=true` only if a Windows development machine needs the optional DNS workaround; otherwise leave it unset or false

The backend loads `server/.env` and listens on `PORT`. The `.env` file is ignored by Git; never commit it or share its contents. In Atlas, ensure the database user has the required access and the current client IP is allowed in Network Access.

Start the backend in one terminal:

```powershell
cd server
npm run dev
```

In another terminal, create the client environment file from its example:

```powershell
cd client
Copy-Item .env.example .env
```

`client/.env.example` defaults `VITE_API_URL` to `http://localhost:5000/api`; update it if the local API uses another address. Start the frontend in that terminal:

```powershell
cd client
npm run dev
```

Open `http://localhost:5173`.

## Deployment

### Render backend

Create a Render Web Service with the repository root directory set to `server`, build command `npm install`, and start command `npm start`. Configure these environment variables in Render:

- `MONGODB_URI`
- `JWT_SECRET`
- `JWT_EXPIRES_IN` (for example `7d`)
- `CLIENT_URL` (the deployed Vercel origin)
- `NODE_ENV=production`

Render supplies `PORT`; the server uses `process.env.PORT` and does not enable the Google DNS workaround in production.

### Vercel frontend

Import the repository into Vercel with the root directory set to `client`, and set `VITE_API_URL` to the Render API base URL ending in `/api` (for example, `https://your-service.onrender.com/api`). `client/vercel.json` rewrites SPA paths to the React app so React Router routes work on refresh.

## Demo and deployment verification

- **Frontend:** [opspilot-gold.vercel.app](https://opspilot-gold.vercel.app)
- **Backend deployment:** No verified Render URL is currently documented.
- **MongoDB:** A direct connection check has not succeeded in this environment. A prior local startup attempt failed at MongoDB Atlas DNS SRV lookup; the later approved handshake command exited unsuccessfully without diagnostic text. The frontend URL serving the app shell does not verify backend or database connectivity.

Do not treat the hosted frontend as a verified end-to-end demo until the API connects to MongoDB and login plus service/incident workflows are tested against the deployed environment. Do not seed a database containing data you want to keep: the seed script deletes existing users, services, and incidents before inserting demo data.

## API overview

All protected routes require `Authorization: Bearer <JWT>`.

| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `GET /api/auth/users` |
| Dashboard | `GET /api/dashboard` |
| Services | `GET /api/services`, `GET /api/services/:id`; Admin: `POST`, `PUT /:id`, `DELETE /:id` |
| Incidents | `GET /api/incidents`, `GET /api/incidents/:id`, `POST /api/incidents`, `PUT /api/incidents/:id`, `POST /api/incidents/:id/comments`; Admin: `DELETE /api/incidents/:id` |

Incident listing accepts `page`, `limit`, `status`, `severity`, `search`, and `service` query parameters. Admins and Developers can create and update incidents; Admins alone can delete incidents and manage services.

## Tests and checks

Run the backend API tests:

```powershell
cd server
npm test -- --runInBand
```

Run the frontend interaction tests, lint, and production build:

```powershell
cd client
npm test -- --run
npm run lint
npm run build
```

The frontend interaction tests mock the API and do not prove that MongoDB is reachable. The backend tests verify API behavior with isolated persistence mocks; they do not write to the configured Atlas database.

## Known limitations

- No email or in-app notifications
- No real-time WebSocket updates
- No user-management screen for promoting users to Admin
- No audit-log export
- No automatic demo-data creation
- No screenshots are currently included in this repository; add only screenshots captured from a working, verified deployment

## Code0 development experience

Code0 was used as a development assistant during this project. The following activities are documented from work performed in this repository; the applicant should be prepared to explain and independently reproduce the behavior:

1. **Authentication security:** reviewed public registration and changed it to assign the Developer role regardless of a submitted role; independently verified the regression case that requests Admin and the backend test result.
2. **Frontend workflow tests:** added API-mocked interaction tests for authentication, dashboard states, incident search/assignment, and service management; independently ran the client test suite and checked its reported results.
3. **UI debugging and refinement:** traced a broken incident-list rendering issue, improved loading/error/empty states and the assignee/service selection flow, and deferred chart code; independently checked lint, tests, and the production build.
4. **Deployment configuration:** sanitized the tracked environment template, made the Windows DNS override opt-in, added the Vercel SPA rewrite, and checked the backend tests and frontend production build.
5. **Connectivity diagnosis:** checked the local API and attempted a MongoDB handshake without exposing the connection URI; the Atlas DNS/connection check remains unresolved, so no successful live database workflow is claimed.
