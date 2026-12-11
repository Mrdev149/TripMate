# TripMate

TripMate is a Spring Boot REST API for planning trips with other people. It provides trip and itinerary management, member invitations, shared-expense tracking, document uploads, and trip-related notifications.

## Features

- **Accounts and authentication**: Register users, log in, change passwords, and use signed bearer JWTs for stateless API authentication. Passwords are stored with BCrypt hashing.
- **Trip planning**: Create, view, update, and delete trips with titles, descriptions, destinations, and dates. Trip owners can view members, change member roles, and remove members.
- **Itineraries and activities**: Create and manage itineraries for a trip, then add, update, list, and delete activities within an itinerary.
- **Member invitations**: Invite by email with a proposed trip role. Invitation tokens are stored as SHA-256 hashes, expire after 48 hours, and can be accepted or rejected by the invited account. Invitation email delivery uses the Resend API.
- **Expenses and balances**: Record categorized expenses and member shares. Split amounts must add up to the expense total; trip balances account for expenses and recorded settlements.
- **Settlements**: Record payments between trip members to settle shared costs.
- **Trip documents**: Upload, list, download, and delete trip documents. Files are stored on the application filesystem; upload limits are 10 MB.
- **Notifications**: View a user's notifications and mark them as read. Invitation events create in-app notifications for existing users and trip owners.
- **Administration**: Admin controller endpoints support listing, viewing, editing, activating/deactivating, resetting passwords for, and deleting user accounts. See the security note below before exposing these endpoints.
- **API and operations**: OpenAPI/Swagger documentation, health and info actuator endpoints, Flyway migrations, and Docker Compose definitions for the API, MySQL, and Redis.

## Architecture

The application is a Java 25 / Spring Boot 4.1.1 service built with Maven. It uses Spring MVC for HTTP endpoints, Spring Security and JJWT for authentication, Spring Data JPA for persistence, MySQL for relational data, and Flyway for schema migrations. DTOs separate API request/response shapes from JPA entities.

The Java packages are organized by feature. Most features follow the same layering:

1. A **controller** maps an HTTP route, validates incoming DTOs, and obtains the authenticated user's identity.
2. A **service** applies business rules, authorization checks, and transaction boundaries.
3. A **repository** performs persistence operations on **entities** stored in MySQL.
4. The controller returns a response DTO or an appropriate HTTP status.

Cross-feature operations use services as well: invitations create notifications, while balance calculations combine expenses, expense splits, settlements, and trip members. Document metadata is stored in MySQL while file contents are stored under the configured local storage directory. Invitation email is sent through Resend's HTTP API.

### Request flows

**Registration and authenticated requests**

1. `POST /auth/register` validates the request, hashes the password, and saves a user.
2. `POST /auth/login` authenticates the credentials and returns a signed JWT with its token type and lifetime.
3. A client sends `Authorization: Bearer <token>` on protected requests. The JWT filter validates the token, loads the user, and places the authenticated identity in Spring Security's context.
4. Controllers pass that identity to services. Services apply feature-specific checks and use repositories to read or change data.

**Trip collaboration**

Creating a trip also creates the owner's membership. Owners manage trip details and membership; members can access trips they belong to. An invitation creates a pending record with a hashed token and expiry, sends an email link, and notifies an existing invitee. Accepting a valid invitation adds the user as a trip member and notifies the owner; rejecting it also notifies the owner.

**Expense and balance flow**

An expense request identifies its payer and the shares assigned to trip members. The service verifies membership, rejects duplicate or negative shares, and checks that shares total the expense amount. The balance service calculates each member's net from amounts paid, expense shares, and settlements sent or received.

## API overview

All routes below are relative to the application base URL. The security filter chain permits all `/auth/**`, OpenAPI/Swagger, error, and health routes; other routes require a bearer token. Registration and login are intended to be public, but note that the change-password route also matches the `/auth/**` permit rule (see the security notes). Use the Swagger UI for request schemas and response details.

| Area | Routes |
| --- | --- |
| Authentication | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `PATCH /auth/change-password` |
| Trips and members | `POST /api/trips`, `GET /api/trips`, `GET /api/trips/{tripId}`, `PATCH /api/trips/{tripId}`, `DELETE /api/trips/{tripId}`, `GET /api/trips/{tripId}/members`, `PATCH /api/trips/{tripId}/members/{userId}/role`, `DELETE /api/trips/{tripId}/members/{userId}` |
| Itineraries | Under `/api/trips/{tripId}/itineraries`: create/list itineraries; get, update, or delete an itinerary by ID; create/list/update/delete its activities. |
| Invitations | Under `/api/trips/{tripId}/invitations`: `POST` to invite; `POST /accept?token=...` or `POST /reject?token=...` to respond. Public `GET /api/invitations/lookup?token=...` resolves the trip ID from an email link. |
| Expenses | `POST /api/trips/{tripId}/expenses`; `GET /api/trips/{tripId}/balances` |
| Settlements | The current controller maps creation to `POST /api/trips/{tripId}/settlements/settlements` (the `settlements` path segment is repeated in the controller mappings). |
| Documents | Under `/api/trips/{tripId}/documents`: `POST` multipart upload (`file` field), `GET` list, `GET /{documentId}/download`, `DELETE /{documentId}`. |
| Notifications | `GET /api/notifications`; `PATCH /api/notifications/{notificationId}/read` |
| Admin users | Under `/api/admin/users`: `GET` list, `GET /{id}`, `PATCH /{id}`, `PATCH /{id}/status`, `PATCH /{id}/reset-password`, `DELETE /{id}`. |

There is no expense-list endpoint, settlement-list endpoint, or pending-invitation-list endpoint. The frontend uses the balances endpoint after expense/settlement changes and handles invitation responses from emailed token links; it does not invent a history or pending-invitation route. The invitation email contains only a token, so the public read-only lookup returns the matching trip ID and status needed to call the trip-scoped accept/reject routes. `GET /auth/me` returns the authenticated account profile and role because the login response and JWT do not include them.

## Technology and configuration

- **Runtime and framework**: Java 25, Spring Boot 4.1.1, Spring MVC, Spring Security, Bean Validation
- **Persistence**: MySQL, Spring Data JPA, Flyway SQL migrations (`src/main/resources/db/migration`)
- **Boilerplate reduction**: Lombok
- **Authentication**: JJWT 0.12.6 and BCrypt password encoding
- **Cache integration**: Redis with a configured 10-minute cache TTL. Caching is enabled, but there are currently no `@Cacheable`, `@CachePut`, or `@CacheEvict` usages in the application services.
- **API documentation and monitoring**: SpringDoc OpenAPI and Spring Boot Actuator (`health` and `info` are exposed)
- **External service and files**: Resend for invitation email; filesystem storage for trip document contents
- **Build and deployment**: Maven wrapper, multi-stage Dockerfile, Docker Compose

The important environment variables and their defaults are:

| Variable | Purpose / default |
| --- | --- |
| `PORT` | HTTP port; defaults to `8080`. |
| `DB_URL` | JDBC URL; defaults to `jdbc:mysql://localhost:3306/tripmate_db`. |
| `DB_USERNAME` | Database user; defaults to `root`. |
| `DB_PASSWORD` | Database password; required. |
| `JWT_SECRET` | Base64-encoded signing secret; required. Use a securely generated key of at least 32 bytes before Base64 encoding. |
| `RESEND_API_KEY` | Resend API key for invitation email; required by the current application configuration. |
| `RESEND_FROM_EMAIL` | Resend sender address; defaults to `onboarding@resend.dev`. |
| `APP_BASE_URL` | Base URL used to construct invitation links; defaults to `http://localhost:3000`. |
| `CORS_ALLOWED_ORIGINS` | Comma-separated allowed browser origins; defaults to `http://localhost:3000,http://localhost:5173`. |
| `REDIS_HOST`, `REDIS_PORT` | Redis connection; default to `localhost` and `6379`. Optional `REDIS_USERNAME`, `REDIS_PASSWORD`, and `REDIS_SSL_ENABLED` configure Redis credentials/TLS. |
| `DOCUMENT_STORAGE_DIR` | Local document directory; defaults to `uploads/documents`. |
| `ADMIN_BOOTSTRAP_ENABLED` | Defaults to `false`; set to `true` to create the initial admin using `ADMIN_BOOTSTRAP_EMAIL`, `ADMIN_BOOTSTRAP_PASSWORD`, and optional `ADMIN_BOOTSTRAP_FULL_NAME`. |

Hibernate is configured with `ddl-auto=validate`; Flyway applies the database migrations, and Hibernate checks the resulting schema rather than creating it. The migrations currently cover users/trips, collaboration and itineraries, expenses/settlements, invitation token changes, documents, and notifications.

## Getting started

### Local development

Prerequisites: JDK 25, MySQL 8, Redis 7, and the required environment variables described above. Create the `tripmate_db` database, start MySQL and Redis, and set `DB_PASSWORD`, `JWT_SECRET`, and `RESEND_API_KEY` in the application environment. MySQL and Redis connection values can be overridden using `DB_URL`, `DB_USERNAME`, `REDIS_HOST`, and `REDIS_PORT`.

Build and run with the wrapper for your platform:

```bash
# macOS / Linux
./mvnw clean package
./mvnw spring-boot:run

# Windows PowerShell
.\mvnw.cmd clean package
.\mvnw.cmd spring-boot:run
```

The API listens on `http://localhost:8080` by default.

### Docker Compose

Docker Compose expects a `.env` file in the project root because the application service loads it. Add the required secrets before starting the services:

```dotenv
DB_PASSWORD=replace-with-a-database-password
JWT_SECRET=replace-with-a-base64-encoded-secret
RESEND_API_KEY=re_your_resend_api_key
RESEND_FROM_EMAIL=your-verified-sender@example.com
APP_BASE_URL=http://localhost:3000
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

Then start and stop the stack:

```bash
docker compose up --build -d
docker compose down
```

The API is available at `http://localhost:8080`. Compose exposes MySQL on host port `3307` and Redis on `6379`; the application connects to the MySQL and Redis containers over the Compose network. Persistent volumes are defined for both services.

## API documentation and health

When the application is running:

- Swagger UI: `http://localhost:8080/swagger-ui/index.html`
- OpenAPI JSON: `http://localhost:8080/v3/api-docs`
- Health: `http://localhost:8080/actuator/health`

Swagger describes bearer authentication; use the **Authorize** control to provide a login token for protected calls.

## Project layout

```text
.
├── src/
│   ├── main/
│   │   ├── java/com/tripmate/
│   │   │   ├── auth/          # Login, JWT filter/service, security configuration
│   │   │   ├── user/          # Accounts, password management, admin operations
│   │   │   ├── trip/          # Trips and trip membership
│   │   │   ├── itinerary/     # Itineraries and activities
│   │   │   ├── invitation/    # Invitations and Resend email integration
│   │   │   ├── expense/       # Expenses, splits, and balances
│   │   │   ├── settlement/    # Settlement records
│   │   │   ├── document/      # Document metadata and filesystem storage
│   │   │   ├── notification/  # In-app notifications
│   │   │   ├── common/        # Shared entity, exceptions, error responses
│   │   │   └── config/        # OpenAPI, cache, and admin bootstrap configuration
│   │   └── resources/
│   │       ├── application.properties
│   │       └── db/migration/  # Versioned Flyway SQL migrations
│   └── test/java/com/tripmate/ # Application context smoke test
├── Dockerfile
├── docker-compose.yml
└── pom.xml
```

## Security and implementation notes

- The security filter chain is stateless: requests to protected endpoints need a valid bearer JWT. JWT lifetime is configured as one hour in `application.properties`.
- CORS allows `GET`, `POST`, `PATCH`, `DELETE`, and preflight `OPTIONS` from `CORS_ALLOWED_ORIGINS`; only `Authorization` and `Content-Type` headers are allowed.
- The chain currently permits `/auth/**`, which includes `PATCH /auth/change-password`; that controller expects an authenticated principal. Restrict that route and verify its authentication behavior before exposing it.
- The admin controller has a `@PreAuthorize("hasRole('ADMIN')")` annotation, but method security is not enabled in the current security configuration. Enable and verify method security before relying on that annotation to restrict admin endpoints.
- Invitation delivery calls Resend when an invitation is created. Configure a valid API key and sender; the email integration is not a local mock.
- Uploaded documents live on the application filesystem, so deployments with multiple app instances need shared/persistent storage if files must be available across instances.
- The tests include an application context-load smoke test and focused current-user profile service tests; the application context test requires configured database services.

## Tests

```bash
./mvnw test
```

On Windows PowerShell, use `.\mvnw.cmd test`.
