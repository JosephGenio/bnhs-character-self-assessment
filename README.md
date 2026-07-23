# BNHS Character Self-Assessment System

A thesis data-gathering system: admins build questionnaire sets, publish them to generate a QR code, and students scan the QR to answer on a public site.

## Structure

- `backend/` — Express + PostgreSQL (raw SQL via `pg`, no ORM) API
- `admin-frontend/` — React (Vite) admin site
- `public-frontend/` — React (Vite) public-facing student site

## Prerequisites

- Node.js 18+
- PostgreSQL running locally (or reachable via `DATABASE_URL`)

## Local setup

### 1. Database

Create a database, then apply migrations:

```bash
createdb bnhs_char_assessment
cd backend
cp .env.example .env   # edit DATABASE_URL, JWT_SECRET, etc.
npm install
npm run migrate
npm run seed-admin -- --email admin@example.com --password changeme
```

### 2. Backend

```bash
cd backend
npm run dev   # listens on PORT from .env (default 4000)
```

### 3. Admin frontend

```bash
cd admin-frontend
cp .env.example .env   # set VITE_API_BASE_URL
npm install
npm run dev   # http://localhost:5173
```

### 4. Public frontend

```bash
cd public-frontend
cp .env.example .env   # set VITE_API_BASE_URL
npm install
npm run dev   # http://localhost:5174
```

## Notes

- Scoring / counseling-suggestion logic is **not implemented** — the public flow ends on a placeholder "Thank you" page after submission.
- Once a questionnaire set is published (QR generated), it and its questions/choices become immutable — enforced server-side.
- Resubmission by the same student is allowed by design; there is no dedupe check.
