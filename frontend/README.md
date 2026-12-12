# TripMate Frontend

TripMate's web client is a React 18 + TypeScript SPA built with Vite. It uses React Router, TanStack Query, Axios, React Hook Form, Zod, Tailwind CSS, Sonner, and Vitest with React Testing Library.

## Local development

Prerequisites: Node.js 20.19+ (or 22.13+) and npm. The backend should be running at `http://localhost:8080` with CORS allowing `http://localhost:3000`.

```powershell
Copy-Item .env.example .env
npm ci
npm run dev
```

Vite serves the client at `http://localhost:3000`. Configure the API URL in `frontend/.env`:

```dotenv
VITE_API_BASE_URL=http://localhost:8080
```

## Commands

```powershell
npm run lint
npm run build
npm test
```

## Features

- Account registration/login, persisted bearer-token storage, protected routes, current-user role context, and one-hour session-expiry redirect handling.
- Trip CRUD and owner-aware member role/removal controls; invitation links follow the backend email URL `/invitations/accept?token=...` and resolve the trip ID through the public read-only lookup endpoint.
- Day-grouped itineraries and activities, expenses with exact minor-unit splits, balances and suggested settlements, authenticated document upload/download, notifications, and client-guarded admin user management.

## Render deployment

The root `render.yaml` deploys this client as a free Render static site and the API as a free web service. `VITE_API_BASE_URL` is set in that file to the API's full public URL; update it if Render assigns a different API hostname. Static sites do not provide `RENDER_EXTERNAL_HOSTNAME`. Free Render services sleep after inactivity, so the first request can take up to a minute; Neon's free PostgreSQL tier may also pause while idle.

## API behavior constraints

- Expense payer and settlement payer are the authenticated user; the backend request DTOs do not support selecting a different payer. Settlement dates are assigned server-side.
- The backend has no expense history, settlement history, or pending-invitation list route. The client refreshes balances after writes and does not invent these routes.
- Admin screens are hidden and guarded in the browser for usability; the backend also enforces admin authorization with Spring method security.