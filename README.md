# TripMate

TripMate is a collaborative trip-planning application. The repository contains a Spring Boot REST API and a React web client, with Docker Compose configuration for running the full stack and its MySQL and Redis services.

## Repository layout

```text
.
├── backend/          # Spring Boot 4 / Java 25 REST API and backend documentation
├── frontend/         # React + TypeScript web application
├── docker-compose.yml
├── .env.example
└── README.md
```

The API implementation details, route summary, and backend configuration are documented in [backend/README.md](backend/README.md). Frontend-specific setup and configuration are documented in [frontend/README.md](frontend/README.md).

## Prerequisites

- Java 25 for local backend development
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