OpsPilot — Incident and Service Health Management
OpsPilot is a MERN-stack operations workspace for tracking service health, coordinating incidents, assigning responders, recording comments, and reviewing incident activity. It was built as a practical full-stack application and software developer internship assessment project.
Live application: https://opspilot-gold.vercel.app
Backend service: https://opspilot-eqv2.onrender.com
Backend health endpoint: https://opspilot-eqv2.onrender.com/api/health

The Render deployment logs reported a successful MongoDB connection and a live service during deployment. Please verify the live health endpoint and the main user workflows before treating the deployment as fully end-to-end tested. A frontend URL serving the application shell alone does not prove that API requests and database operations are working.
Problem and workflows
Operations teams need a shared place to identify affected services, assign incidents, update their status, and document investigation progress. OpsPilot brings these activities into one workspace.

Typical user workflow:
1. A user registers or signs in.
2. The user reviews the dashboard and current service health.
3. An Admin or Developer creates an incident and records its severity and affected service.
4. A responder is assigned and the incident status is updated as work progresses.
5. Team members add comments and review the incident activity history.
6. Admins manage the services represented in the workspace.
Public registration creates Developer accounts only. Administrative operations are restricted by role-based authorization.
Features
- JWT authentication and Admin/Developer authorization.
- Dashboard statistics, charts, service health, and recent incidents.
- Admin-only service creation, editing, and deletion.
- Incident creation and editing, filtering, search, pagination, status, severity, and assignment.
- Incident comments and activity history.
- Request validation and centralized API error handling.
- Responsive interface with loading, empty, retry, and error states.
Technology stack
Area	Technologies
Frontend	React, Vite, React Router, Axios, Recharts, Lucide React
Backend	Node.js, Express.js, Mongoose, MongoDB, JWT, bcryptjs, express-validator
Testing	Vitest, Testing Library, Jest, Supertest
Deployment	Vercel (frontend), Render (backend), MongoDB Atlas (database)
Architecture
The React single-page application in client/ communicates with the Express JSON API in server/. The API uses Mongoose models for MongoDB persistence. JWT authentication middleware validates requests, and role-based authorization restricts administrative operations.

Frontend interaction tests mock the HTTP API. Backend API tests use isolated test doubles rather than the production database; passing these tests does not by itself prove that MongoDB Atlas is reachable.
Browser
  |
  | HTTPS
  v
React + Vite frontend (Vercel)
  |
  | Axios requests to /api
  v
Express API (Render)
  |
  | Mongoose
  v
MongoDB Atlas
Project structure
opspilot/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/       # Reusable UI components and charts
│   │   ├── context/          # Authentication provider and hook
│   │   ├── services/         # Axios API client
│   │   ├── styles/
│   │   ├── test/             # Frontend test setup
│   │   ├── OpsPilotApp.jsx   # Routes and application screens
│   │   └── OpsPilotApp.test.jsx
│   ├── .env.example
│   ├── vercel.json           # React Router SPA rewrite
│   └── package.json
├── server/
│   ├── config/               # MongoDB connection
│   ├── controllers/          # Request handlers and application logic
│   ├── middleware/           # Authentication, authorization, and errors
│   ├── models/               # Mongoose schemas
│   ├── routes/               # API route definitions
│   ├── tests/                # Backend API tests
│   ├── utils/
│   ├── .env.example
│   ├── server.js
│   └── package.json
├── .gitignore
├── package.json
└── README.md
