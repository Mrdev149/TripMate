 # TripMate

**Deployed app:** [https://tripmate-web-trdf.onrender.com/](https://tripmate-web-trdf.onrender.com/)

Please be patient: the server may take 30 to 60 seconds to start.

TripMate is a collaborative trip-planning application. The repository contains a Spring Boot REST API and a React web client, with Docker Compose configuration for running the full stack and PostgreSQL. Neon PostgreSQL is used for the free Render deployment.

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
- PostgreSQL 16 for running the backend locally (or a Neon PostgreSQL database)
- Docker Compose v2 for running the full stack in containers

## Run the backend locally

Configure the required backend variables (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, and `RESEND_API_KEY`) and ensure PostgreSQL is available. The application defaults to `jdbc:postgresql://localhost:5432/tripmate_db`; Compose exposes its PostgreSQL service on host port `5433`. Then, from the repository root:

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

The web client is available at `http://localhost:3000`, the API at `http://localhost:8080`, and the OpenAPI specification at `http://localhost:8080/v3/api-docs`. Compose exposes PostgreSQL on host port `5433` and uses a named data volume. Set `DOCUMENT_STORAGE=local` for local filesystem uploads or `DOCUMENT_STORAGE=db` to store uploaded bytes in PostgreSQL.

Stop the stack with:

```powershell
docker compose down
```

Use `docker compose down -v` only when you explicitly want to delete the PostgreSQL data volume.

## Deploy on Render

The root `render.yaml` Blueprint defines a free Render web service for the API and a free static frontend. PostgreSQL and uploaded document bytes are stored in Neon; no Render database or persistent disk is created.

1. Create a Neon project and database, then copy its connection details. Set `DB_URL` to a JDBC URL such as `jdbc:postgresql://<host>/<database>?sslmode=require`, and provide the matching `DB_USERNAME` and `DB_PASSWORD`.
2. Push this repository, including `render.yaml`, to GitHub.
3. In Render, choose **New → Blueprint**, connect the repository, and create the two services.
4. Enter the Neon values plus `RESEND_API_KEY` and `RESEND_FROM_EMAIL` for the API service. Render generates `JWT_SECRET` automatically.
5. The Blueprint assumes the frontend URL is `https://tripmate-web.onrender.com`. If Render assigns a different frontend hostname or you use a custom domain, update `APP_BASE_URL` and `CORS_ALLOWED_ORIGINS` on `tripmate-api`. The static site's `VITE_API_BASE_URL` is set to `https://tripmate-api.onrender.com` in `render.yaml`; update it there if Render assigns a different API hostname, then redeploy.
6. Confirm the API is healthy at `https://tripmate-api.onrender.com/actuator/health` (or the API URL shown in Render) and open the frontend URL.

The Render API uses `DOCUMENT_STORAGE=db`, which stores document contents as PostgreSQL `bytea` data. A 10 MiB per-file limit is enforced. Free Render services sleep after inactivity, so their first request can take up to a minute; Neon may also pause its free database when idle. `RENDER_EXTERNAL_HOSTNAME` is not available for Render static sites, so the API's complete public URL is configured directly in the frontend build environment.

## Configuration and verification

- The frontend reads `VITE_API_BASE_URL` (default `http://localhost:8080`). The backend reads `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD`, plus `CORS_ALLOWED_ORIGINS` (default `http://localhost:3000,http://localhost:5173`).
- Flyway manages the PostgreSQL schema and Hibernate validates it with `ddl-auto=validate`; schema changes should be made in migrations.
- Frontend checks: from `frontend/`, run `npm run lint`, `npm run build`, and `npm test`.
- Backend checks: from the repository root, run `Push-Location backend; .\mvnw.cmd test; Pop-Location` in PowerShell.

## Known backend issues and endpoint gaps

- `PATCH /auth/change-password`, `GET /auth/me`, and admin APIs now enforce authentication/authorization in Spring Security; admin browser guards are not used as the backend security boundary.
- Settlement creation currently maps to `POST /api/trips/{tripId}/settlements/settlements`; the client intentionally wraps this duplicated path in one API function.
- There are no expense-list, settlement-list, or pending-invitation-list endpoints. The client displays current balances and handles invite email token links without fabricating history lists. `GET /auth/me` and public read-only `GET /api/invitations/lookup?token=...` were added to supply the authenticated role and invitation trip ID needed by the client.
- The backend derives the payer for new expenses and settlements from the authenticated user; the frontend reflects that contract and does not offer a payer selector.