# TypeScript Layered Backend

> 🇧🇷 [Leia esta documentação em Português](./README.pt-BR.md)

RESTful API for managing clients, contacts, and user authentication, built with **Node.js**, **TypeScript**, **Express 5**, and **PostgreSQL**. Designed with a **layered architecture** and dependency inversion, focusing on code injection protection, access control, observability, production resilience, and unit test coverage.

![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-Unit_Tests-6E9F18?logo=vitest&logoColor=white)

---

## Security & Protection

The API implements multiple layers of defense to minimize the attack surface:

* **Code Injection Protection (SQL Injection & XSS):**
  * **SQL Injection:** All database queries use **Prisma ORM** parameterized queries, preventing raw string concatenation of user input into SQL statements.
  * **XSS & Malicious Payloads:** All incoming request bodies and query parameters pass through **Zod** validation and sanitization middlewares before reaching controllers, rejecting unexpected types, invalid fields, and malformed inputs.
* **Access Control — Public vs. Private Routes:**
  * Only authentication (`/api/auth/*`) and health monitoring (`/api/health`) endpoints are publicly accessible.
  * All resource endpoints (`/api/clients` and `/api/contacts`) are protected by the `authenticate` middleware, which enforces strict `Bearer <token>` formatting, verifies JWT signature and expiration, and attaches a clean `{ id }` payload to `req.user`.
* **Authentication & Credential Safety:**
  * Passwords are hashed using **bcrypt** (10 salt rounds) before persistence.
  * Generic `401 Invalid credentials` responses are returned for both non-existent emails and invalid passwords to prevent user enumeration.
  * Login returns only `{ token }`, never exposing internal or sensitive user fields.
* **HTTP Hardening & Abuse Prevention:**
  * Security headers enforced via **Helmet** with `X-Powered-By` disabled.
  * **CORS** restricted to a configurable origin in production (`CORS_ORIGIN`).
  * **Global Rate Limiting** (`express-rate-limit`) to mitigate brute-force and DoS attempts, configured with a `skip` rule for `/api/health`.
  * Strict **10kb** payload limit for JSON and URL-encoded bodies.
* **Fail-Fast Environment Validation:**
  * On startup (`src/config/env.ts`), Zod validates all required environment variables (`DATABASE_URL`, `JWT_SECRET`, `PORT`, `NODE_ENV`, `LOG_LEVEL`, `CORS_ORIGIN`), exiting immediately if any value is missing or invalid.

---

## Architecture & Engineering Highlights

The codebase follows a **layered architecture** separating HTTP handling, business logic, and data persistence:

```text
src/
├── config/          # Environment validation (Zod) and logger setup (Pino)
├── controllers/     # HTTP layer (Client, Contact, Auth, Health)
├── dtos/            # Zod schemas, sanitization, and request/response types
├── errors/          # Custom AppError class for operational errors
├── helpers/         # HTTP response helper (sendSuccess) and pagination metadata
├── interfaces/      # Repository contracts and AuthRequest typing
├── middlewares/     # JWT auth, body/query validation, rate limiter, logger, errorHandler
├── repositories/    # Data access layer implemented with Prisma ORM
├── routes/          # Public and private route definitions
├── services/        # Business rules + unit test suites (*.spec.ts)
├── app.ts           # Express application setup (decoupled from server lifecycle)
└── server.ts        # HTTP server bootstrap and Graceful Shutdown
```

### Key Design Decisions

* **Dependency Inversion:** Services depend strictly on repository interfaces (`IClientRepository`, `IContactRepository`, `IUserRepository`), enabling easy persistence swaps and fully isolated unit tests using mocks.
* **Decoupled `app.ts` and `server.ts`:** Keeps Express configuration separate from process lifecycle management (`listen` and OS signals).
* **Reusable Pagination:** Query parameter validation (`page` and `limit`, max 100) adapted for Express 5 (`res.locals.query`), parallel item fetching and row counting via `Promise.all`, and standardized metadata (`total`, `totalPages`, `hasNextPage`, `hasPrevPage`).
* **Database-Backed Health Check (`GET /api/health`):** Runs `SELECT 1` against PostgreSQL, returning `200 OK` (`database: "up"`) or `503 Service Unavailable` (`database: "down"`).
* **Graceful Shutdown:** Intercepts `SIGTERM` and `SIGINT`, stops accepting new connections, waits for in-flight requests to finish, and cleanly closes the Prisma connection pool (`$disconnect`) with a 10-second forced-exit safeguard.
* **Structured Logging & Consistent Responses:** Production-ready JSON logging with **Pino**, centralized error handling (`errorHandler`), and a `sendSuccess` helper that omits `data` only when `null`/`undefined` (preserving empty arrays `[]`).
* **Multi-Stage Docker Build:** Optimized Node 22 production image that strips dev dependencies and automatically runs `prisma migrate deploy` once PostgreSQL passes its `healthcheck`.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Runtime & Language** | Node.js 22, TypeScript |
| **HTTP Framework** | Express 5 |
| **Database & ORM** | PostgreSQL 15, Prisma ORM |
| **Validation & Security** | Zod, Bcrypt, JSON Web Token (JWT), Helmet, CORS, Express Rate Limit |
| **Observability** | Pino, Pino HTTP |
| **Testing** | Vitest, `@vitest/coverage-v8` |
| **Infrastructure** | Docker (Multi-stage build), Docker Compose |

---

## API Endpoints

Base prefix: `/api`

### Public Routes

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns API uptime, timestamp, and PostgreSQL connectivity status (`200` or `503`) |
| `POST` | `/api/auth/register` | Registers a new user with a hashed password |
| `POST` | `/api/auth/login` | Authenticates credentials and returns `{ token }` (JWT valid for 7 days) |

### Private Routes

> Require the `Authorization: Bearer <token>` header.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/clients?page=1&limit=10` | Lists clients with pagination and metadata |
| `GET` | `/api/clients/:id` | Retrieves a client by ID |
| `POST` | `/api/clients` | Creates a new client |
| `PUT` | `/api/clients/:id` | Updates an existing client |
| `DELETE` | `/api/clients/:id` | Deletes a client |
| `GET` | `/api/contacts` | Lists contacts along with their linked client |
| `GET` | `/api/contacts/:id` | Retrieves a contact by ID |
| `POST` | `/api/contacts` | Creates a new contact (enforces unique email and validates `clientId`) |
| `PUT` | `/api/contacts/:id` | Updates an existing contact |
| `DELETE` | `/api/contacts/:id` | Deletes a contact |

<details>
<summary>Sample paginated response (<code>GET /api/clients?page=1&limit=10</code>)</summary>

```json
{
  "status": "success",
  "data": {
    "items": [
      {
        "id": "client-uuid",
        "name": "Acme Corp",
        "contacts": [
          {
            "id": "contact-uuid",
            "name": "John Doe",
            "email": "john@acme.com"
          }
        ]
      }
    ],
    "meta": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "totalPages": 3,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```
</details>

<details>
<summary>Sample health check response (<code>GET /api/health</code>)</summary>

```json
{
  "status": "success",
  "data": {
    "uptime": 142,
    "timestamp": "2026-12-23T19:30:00.000Z",
    "database": "up"
  }
}
```
</details>

---

## Getting Started

### Option 1: Docker Compose (Recommended — Full Stack)

Starts PostgreSQL with a health check, runs pending Prisma migrations, and boots the API in production mode on port `3000`:

```bash
# 1. Clone the repository
git clone [https://github.com/Patito003/typescript-layered-backend.git](https://github.com/Patito003/typescript-layered-backend.git)
cd typescript-layered-backend

# 2. Build and start the containers
docker compose up --build
```

The API will be available at `http://localhost:3000/api`.

### Option 2: Local Development (Hot Reload)

```bash
# 1. Clone the repository and install dependencies
git clone [https://github.com/Patito003/typescript-layered-backend.git](https://github.com/Patito003/typescript-layered-backend.git)
cd typescript-layered-backend
npm install

# 2. Configure environment variables
cp .env.example .env

# 3. Start only the PostgreSQL container
docker compose up -d postgres_db

# 4. Generate Prisma Client and apply migrations
npx prisma generate
npx prisma migrate dev

# 5. Start the development server
npm run dev
```

---

## Environment Variables

Create a `.env` file in the project root with the following variables:

| Variable | Required | Default | Description |
| :--- | :---: | :--- | :--- |
| `DATABASE_URL` | Yes | — | PostgreSQL connection string |
| `JWT_SECRET` | Yes | — | Secret key used to sign and verify JWT tokens |
| `NODE_ENV` | No | `development` | Execution environment (`development`, `production`, `test`) |
| `PORT` | No | `3000` | HTTP server port |
| `LOG_LEVEL` | No | `info` | Minimum Pino log level (`fatal`, `error`, `warn`, `info`, `debug`, `trace`) |
| `CORS_ORIGIN` | No | `*` | Allowed CORS origin in production |

---

## Automated Tests

Unit test suites cover the business logic in `ClientService`, `ContactService`, and `AuthService`, including happy paths, email conflicts (`409`), missing records (`404`), invalid credentials (`401`), pagination metadata, and mocked password hashing / JWT signing.

```bash
# Run all unit tests once
npm test

# Run tests in watch mode
npm run test:watch

# Generate code coverage report (v8)
npm run test:coverage
```

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the API locally with hot reload (`tsx watch`) |
| `npm run build` | Compiles TypeScript to `dist/` (excluding `*.spec.ts` files) |
| `npm start` | Runs the compiled production build (`node dist/server.js`) |
| `npm run typecheck` | Runs static type checking without emitting files |
| `npm test` | Executes unit tests with Vitest |
| `npm run test:coverage` | Executes unit tests with v8 coverage report |