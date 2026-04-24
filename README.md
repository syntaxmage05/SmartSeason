# README
# SmartSeason

This README would normally document whatever steps are necessary to get the
application up and running.
SmartSeason is a full-stack crop operations platform for coordinating field work, tracking crop lifecycle progress, and giving admins/agents role-based visibility into agricultural operations.

Things you may want to cover:
- **Backend:** Rails 8 API (JWT auth, PostgreSQL, Pundit policies, Rswag docs)
- **Frontend:** React + Vite + Tailwind CSS
- **Core domain:** fields, assignments, updates, and dashboard analytics

* Ruby version
---

* System dependencies
## Table of Contents

* Configuration
- [Architecture](#architecture)
- [Core Features](#core-features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [1) Clone and install backend dependencies](#1-clone-and-install-backend-dependencies)
  - [2) Setup database](#2-setup-database)
  - [3) Seed demo data (optional but recommended)](#3-seed-demo-data-optional-but-recommended)
  - [4) Start the backend API](#4-start-the-backend-api)
  - [5) Start the frontend app](#5-start-the-frontend-app)
- [Environment Variables](#environment-variables)
- [API Overview](#api-overview)
- [Authentication](#authentication)
- [Testing](#testing)
- [API Documentation (Swagger)](#api-documentation-swagger)
- [Project Structure](#project-structure)
- [Deployment Notes](#deployment-notes)

* Database creation
---

* Database initialization
## Architecture

* How to run the test suite
SmartSeason is organized as a **decoupled monorepo-style project**:

* Services (job queues, cache servers, search engines, etc.)
- Rails API at repository root (`/`)
- React frontend in `smartseason-frontend/`

* Deployment instructions
The frontend communicates with the backend over HTTP APIs (`/api/*`) using JWT-based authentication.

* ...
---

## Core Features

- Role-based access (**Admin** and **Agent**)
- JWT login/logout/me authentication flow
- Field lifecycle management:
  - Create, update, list, delete fields
  - Assign and remove agents from fields
  - Record stage updates and notes
- Dashboard summary and statistics views
- Pagination and filtering for field resources
- Swagger/OpenAPI documentation via Rswag

---

## Tech Stack

### Backend

- Ruby on Rails 8 (API-only mode)
- PostgreSQL
- Devise + JWT
- Pundit (authorization)
- Kaminari (pagination)
- Rack::Attack (basic rate limiting)
- RSpec + Rswag

### Frontend

- React 19
- Vite 8
- Tailwind CSS 4
- React Router
- Axios

---

## Getting Started

### Prerequisites

Make sure the following are installed:

- Ruby (matching `.ruby-version`)
- Bundler
- PostgreSQL
- Node.js (LTS recommended)
- npm

### 1) Clone and install backend dependencies

```bash
git clone <your-repo-url>
cd SmartSeason
bundle install
```

### 2) Setup database

```bash
bin/rails db:prepare
```

### 3) Seed demo data (optional but recommended)

```bash
bin/rails db:seed
```

### 4) Start the backend API

```bash
bin/dev
# or: bin/rails server
```

Backend runs on: `http://localhost:3000`

### 5) Start the frontend app

```bash
cd smartseason-frontend
npm install
npm run dev
```

Frontend runs on: `http://localhost:5173` (default Vite port)

---

## Environment Variables

### Frontend (`smartseason-frontend/.env`)

```env
VITE_API_URL=http://localhost:3000/api
```

If not provided, the frontend defaults to `http://localhost:3000/api`.

### Backend

Rails credentials are used for secret management (including JWT signing via `secret_key_base`).

For production database credentials, configure:

- `SMARTSEASON_DATABASE_PASSWORD`

---

## API Overview

Base path: `/api`

### Auth

- `POST /api/auth/login`
- `DELETE /api/auth/logout`
- `GET /api/auth/me`

### Dashboard

- `GET /api/dashboard`

### Fields

- `GET /api/fields`
- `GET /api/fields/:id`
- `POST /api/fields`
- `PATCH /api/fields/:id`
- `DELETE /api/fields/:id`
- `POST /api/fields/:id/assign_agent`
- `DELETE /api/fields/:id/remove_agent`
- `GET /api/fields/:id/updates`
- `POST /api/fields/:id/add_update`

### Users

- `GET /api/users`
- `GET /api/users/agents`
- `GET /api/users/:id`

---

## Authentication

1. Authenticate with `POST /api/auth/login`.
2. Extract returned JWT token.
3. Send token in `Authorization: Bearer <token>` for protected endpoints.
4. Use `DELETE /api/auth/logout` to invalidate token by rotating user JTI.

---

## Testing

Run backend specs:

```bash
bundle exec rspec
```

Generate/update Swagger examples via specs (if configured):

```bash
bundle exec rspec spec/requests
```

Frontend linting:

```bash
cd smartseason-frontend
npm run lint
```

---

## API Documentation (Swagger)

After starting the backend, open:

- `http://localhost:3000/api-docs`

Rswag is mounted to serve interactive API docs and OpenAPI output.

---

## Project Structure

```text
SmartSeason/
├─ app/                     # Rails API app code
├─ config/                  # Rails config, routes, initializers
├─ db/                      # schema, migrations, seeds
├─ spec/                    # RSpec + request/integration specs
├─ smartseason-frontend/    # React/Vite frontend
│  ├─ src/
│  └─ package.json
└─ README.md
```

---

## Deployment Notes

- The project includes Docker/Kamal configuration (`Dockerfile`, `config/deploy.yml`).
- For production hardening, review and tighten:
  - CORS policy (avoid wildcard origins)
  - JWT secret management
  - Rate limiting thresholds
  - Logging/monitoring and error reporting

---

## Demo Credentials (Seed Data)

If you run `db:seed`, the following users are available:

- **Admin:** `admin@smartseason.com` / `password123`
- **Agent:** `alice@smartseason.com` / `password123`
- **Agent:** `bob@smartseason.com` / `password123`
- **Agent:** `carol@smartseason.com` / `password123`
