# TripMate

TripMate is a collaborative trip-planning application. The repository contains a Spring Boot REST API and a React web client, with Docker Compose configuration for running the full stack and its MySQL and Redis services.

## Repository layout

```text
.
├── backend/          # Spring Boot 4 / Java 21 REST API and backend documentation
├── frontend/         # React + TypeScript web application
├── docker-compose.yml
├── .env.example
└── README.md
```

The API implementation details, route summary, and backend configuration are documented in [backend/README.md](backend/README.md). Frontend-specific setup and configuration are documented in [frontend/README.md](frontend/README.md).

## Prerequisites

- Java 21 for local backend development
- Node.js LTS and npm for local frontend development
- MySQL 8 and Redis 7 for running the backend locally
- Docker Compose v2 for running the full stack in containers

## Run the backend locally

Configure the required backend variables in the shell (`DB_PASSWORD`, `JWT_SECRET`, and `RESEND_API_KEY`), and ensure MySQL and Redis are available. Then, from the repository root:

```powershell
Push-Location backend
.\mvnw.cmd spring-boot:run
Pop-Location
```

The API is served at `http://localhost:8080`. For build and test commands, see `backend/README.md`.

## Run the frontend locally

In a second terminal:

```powershell
Push-Location frontend
npm install
npm run dev
Pop-Location
```

The Vite development server uses port `3000`; set `VITE_API_BASE_URL` in `frontend/.env` to override the API URL. See `frontend/README.md` for frontend commands and environment variables.

## Run the full stack with Docker Compose

Copy `.env.example` to `.env` and replace the placeholder values before starting the services. The environment file is ignored by Git; do not commit secrets.

```powershell
Copy-Item .env.example .env
docker compose up --build
```

The web client is available at `http://localhost:3000`, the API at `http://localhost:8080`, and the OpenAPI specification at `http://localhost:8080/v3/api-docs`. Compose exposes MySQL on host port `3307` and Redis on `6379`.

Stop the stack with:

```powershell
docker compose down
```

Use `docker compose down -v` only when you explicitly want to delete the MySQL and Redis data volumes.

## Deploy on Render

The root `render.yaml` Blueprint defines a static frontend, a Spring Boot API, and a private MySQL 8.4 service. The API and database use paid Render plans because persistent disks are required to keep uploaded documents and database data across deploys; the frontend is a static site.

1. Push this repository, including `render.yaml`, to a Git provider connected to Render.
2. In Render, choose **New → Blueprint**, select the repository, and approve the resources from the Blueprint.
3. Enter a Resend API key and a verified sender email when prompted. Render generates the JWT signing key and MySQL credentials.
4. The Blueprint assumes the frontend URL is `https://tripmate-web.onrender.com`. If Render assigns a different hostname or you add a custom frontend domain, update `APP_BASE_URL` and `CORS_ALLOWED_ORIGINS` on `tripmate-api` to match, then redeploy the API.
5. Confirm the API is healthy at `https://tripmate-api.onrender.com/actuator/health` (or the API URL shown in Render) and open the frontend URL.

The Blueprint uses a persistent disk for `/var/data/documents` and another for MySQL's `/var/lib/mysql`; do not remove or move either mount. The database is self-hosted as a private service, so configure regular MySQL backups (for example, `mysqldump`) separately. Redis is omitted because the app currently has no cache annotations; the Blueprint selects Spring's in-process cache instead.

## Configuration and verification

- The frontend reads `VITE_API_BASE_URL` (default `http://localhost:8080`). The backend reads `CORS_ALLOWED_ORIGINS` (default `http://localhost:3000,http://localhost:5173`) and can use `DB_HOST`, `DB_PORT`, and `DB_NAME` when `DB_URL` is not set.
- Frontend checks: from `frontend/`, run `npm run lint`, `npm run build`, and `npm test`.
- Backend checks: from the repository root, run `Push-Location backend; .\mvnw.cmd test; Pop-Location` in PowerShell.

## Known backend issues and endpoint gaps

- `PATCH /auth/change-password` matches the broad public `/auth/**` security rule even though its controller expects an authenticated principal. The frontend sends the bearer token, but the backend route must be narrowed to enforce authentication.
- The admin controller uses `@PreAuthorize("hasRole('ADMIN')")`, but method security is not enabled. The frontend hides/guards the admin screens as a usability measure only; it is not a security boundary.
- Settlement creation currently maps to `POST /api/trips/{tripId}/settlements/settlements`; the client intentionally wraps this duplicated path in one API function.
- There are no expense-list, settlement-list, or pending-invitation-list endpoints. The client displays current balances and handles invite email token links without fabricating history lists. `GET /auth/me` and public read-only `GET /api/invitations/lookup?token=...` were added to supply the authenticated role and invitation trip ID needed by the client.
- The backend derives the payer for new expenses and settlements from the authenticated user; the frontend reflects that contract and does not offer a payer selector.