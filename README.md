# OpsPilot – Incident & Service Health Management Platform

OpsPilot is a MERN-stack operations platform for tracking services, incidents, assignments, comments, and incident activity. It is designed as an intern technical assessment demonstration and uses MongoDB for all persistent application data.

## Problem statement
Operations teams need a clear, authenticated workspace to identify affected services, assign incidents, update status, document investigation activity, and review operational health.

## Features
- JWT registration/login and role-based Admin/Developer access
- Dashboard counts, charts, service health, and recent incidents
- Service CRUD and operational status management
- Incident CRUD, filters, search, pagination, severity, status, and assignment
- Incident comments and chronological activity history
- Responsive dark SaaS interface with loading, empty, confirmation, and error states

## Technology
React 19, Vite, React Router, Axios, Recharts, Lucide React, Node.js, Express, MongoDB Atlas, Mongoose, JWT, bcryptjs, express-validator, Jest, and Supertest.

## Architecture
- `client/`: React SPA with context-based authentication, reusable pages/components, API service, and normal CSS
- `server/`: Express REST API using separate config, controllers, middleware, models, routes, utilities, and tests
- MongoDB collections: users, services, incidents, comments, and activity logs

## Folder structure
```text
opspilot/
├── client/
│   ├── src/components/
│   ├── src/context/
│   ├── src/hooks/
│   ├── src/pages/
│   ├── src/services/
│   └── src/styles/
└── server/
    ├── config/
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── tests/
    └── utils/
```

## Installation
```powershell
cd client
npm install
cd ../server
npm install
```

## Environment configuration
Copy `server/.env.example` to `server/.env` and configure:

- `MONGODB_URI`: MongoDB Atlas connection string
- `JWT_SECRET`: a long random secret
- `JWT_EXPIRES_IN`: token lifetime, for example `7d`
- `CLIENT_URL`: frontend origin, normally `http://localhost:5173`
- `PORT`: API port, normally `5000`

For the client, copy `client/.env.example` to `client/.env` and set `VITE_API_URL`.

Add the local workstation IP or `0.0.0.0/0` temporarily to MongoDB Atlas Network Access, and ensure the database user has read/write access.

Security note: rotate any database password shared outside the environment file. Never commit `.env` files.

## Run locally
```powershell
cd server
npm run dev
```
In another terminal:
```powershell
cd client
npm run dev
```
Open `http://localhost:5173`.

## API endpoints
### Authentication
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/auth/users`

### Dashboard
- `GET /api/dashboard`

### Services
- `GET /api/services`
- `GET /api/services/:id`
- `POST /api/services` — Admin
- `PUT /api/services/:id` — Admin
- `DELETE /api/services/:id` — Admin

### Incidents
- `GET /api/incidents?page=1&limit=10&status=Open&severity=High&search=database&service=<id>`
- `GET /api/incidents/:id`
- `POST /api/incidents`
- `PUT /api/incidents/:id`
- `DELETE /api/incidents/:id` — Admin
- `POST /api/incidents/:id/comments`

Protected routes require `Authorization: Bearer <JWT>`.

## Testing
```powershell
cd server
npm test
cd ../client
npm run build
```
The backend suite covers health, registration validation, login, and authentication middleware behavior. Test isolation is implemented with mocked persistence services so tests do not use production data.

## Screenshots
Place verified screenshots in `docs/screenshots/`:
- Dashboard
- Incident list
- Incident details
- Service management
- Login/registration

## Known limitations
- No scheduled notifications or email integrations
- No real-time WebSocket updates
- No audit log export
- No Redis caching
- Seed/demo data is not inserted automatically

## Code0 AI development experience
This section is intentionally left as genuine personal placeholders:

1. [Activity to verify — e.g., project scaffold or generated endpoint]
2. [Activity to verify — e.g., debugging a build issue]
3. [Activity to verify — e.g., creating tests]
4. [Activity to verify — e.g., reviewing code]
5. [Activity to verify — e.g., iterative UI refinement]

Do not list an activity here unless it was actually performed and verified by the applicant using CodeZero AI IDE.
