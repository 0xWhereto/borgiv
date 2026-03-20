# Borgiv Marketplace

Backend-first SaaS marketplace for debt assignment deals built with `Next.js App Router`, `Prisma` and `PostgreSQL`.

## Current Backend Status

Implemented already:

- credentials auth with account creation and cookie sessions
- `Prisma` schema for users, profiles, sessions, debts, proposals, billing, complaints and data room
- debt CRUD backend
- encrypted sensitive debtor fields
- marketplace filters by `country`, `category`, `status`, `minSalePrice`, `maxSalePrice`
- proposals and acceptance flow
- success fee accounting:
  - platform fee is `10%`
  - fee is withheld from the deal amount
  - seller receives `90%`
- `Data Room` backend:
  - document metadata
  - access requests
  - direct file URL metadata
  - access checks for public and approved access
  - audit logging
- database seed with demo users and demo debts

## Registration Readiness

Registration code is implemented, but it needs a real PostgreSQL database to work.

You can verify readiness with:

```bash
npm run env:check
```

You can also inspect runtime readiness from:

```bash
GET /api/health/registration
```

## Required Environment Variables

Create `.env.local` from `.env.local.example`.

Required:

- `DATABASE_URL=<Railway Postgres connection string>`
- `SESSION_SECRET=<long random string>`
- `SENSITIVE_DATA_ENCRYPTION_KEY=<generated key>`

Generate the encryption key with:

```bash
npm run key:generate
```

Optional:

- `RESEND_API_KEY`

## Railway Postgres Setup

When you have a Railway database:

1. Create PostgreSQL in Railway
2. Copy the connection string to `DATABASE_URL`
3. Set `SESSION_SECRET`
4. Set `SENSITIVE_DATA_ENCRYPTION_KEY`
5. Generate Prisma client:

```bash
npm run prisma:generate
```

6. Push schema to the database:

```bash
npm run prisma:push
```

7. Seed demo data:

```bash
npm run prisma:seed
```

8. Start the app:

```bash
npm run dev
```

## Required Files

- `.env.example`
- `.env.local.example`
- `prisma/schema.prisma`
- `prisma/seed.ts`

## Main API Routes

- `POST /api/debts`
- `GET /api/debts`
- `PATCH /api/debts/[debtId]`
- `POST /api/proposals`
- `PATCH /api/proposals/[proposalId]`
- `POST /api/proposals/[proposalId]/close`
- `GET|POST /api/debts/[debtId]/documents`
- `GET|POST /api/debts/[debtId]/access-requests`
- `PATCH /api/access-requests/[accessRequestId]`
- `GET /api/documents/[documentId]/access`
- `GET /api/health/registration`

## Seeded Test Accounts

After `npm run prisma:seed`:

- `creditor@example.com / Test12345`
- `buyer@example.com / Test12345`
- `admin@example.com / Admin12345`

## Development Commands

```bash
npm run dev
npm run lint
npm run build
npm run env:check
npm run key:generate
npm run prisma:generate
npm run prisma:push
npm run prisma:seed
```
