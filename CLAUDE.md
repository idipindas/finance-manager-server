# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server with hot reload (tsx watch)
npm run build    # Compile TypeScript to dist/
npm run start    # Run compiled output from dist/
```

Requires these keys in `.env` before running:
```
MONGO_URI=
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
PORT=5000
```

## Architecture

Express + TypeScript + Mongoose backend. Boot sequence: `src/server.ts` → connects MongoDB via `src/config/db.ts` → starts Express app from `src/app.ts`.

All routes are mounted in `src/app.ts`:
- `/api/auth` — register, login, refresh token, logout
- `/api/accounts` — bank/card accounts (protected)
- `/api/expenses` — expense tracking (protected)
- `/api/incomes` — income/credit tracking (protected)

Feature modules follow this pattern under `src/<feature>/`:
- `<feature>.model.ts` — Mongoose schema + TypeScript interface
- `<feature>.controller.ts` — async handlers using `AuthRequest` (not plain `Request`)
- `<feature>.routes.ts` — Express `Router`, applies `protect` middleware via `router.use(protect)`

Shared pieces:
- `src/middleware/auth.middleware.ts` — `protect` middleware; extends `Request` with `userId?: string` as `AuthRequest`
- `src/utils/jwt.ts` — token generation and verification helpers

## Auth flow

- Register/Login → returns `accessToken` (15 min) + `refreshToken` (7 days); refresh token stored on the User document
- Protected routes read `Authorization: Bearer <token>` header; `req.userId` is guaranteed non-null inside protected handlers
- Refresh → POST `/api/refresh` with `{ refreshToken }` → new `accessToken`

## Balance side effects

Account balance is mutated automatically — do not update it manually:
- Adding an expense → `balance -= amount`
- Adding an income → `balance += amount`
- Deleting an income → `balance -= amount` (reversal)

## TypeScript conventions

Module system is `commonjs` — **never write file extensions in imports**. TypeScript resolves `.ts` files automatically.

```ts
import app from "./app";        // correct
import app from "./app.ts";     // wrong — TS error
import app from "./app.js";     // wrong — TS error
```

`exactOptionalPropertyTypes` is enabled. When passing optional fields to Mongoose `create`/`find`, spread them conditionally instead of passing `undefined`:
```ts
...(description !== undefined && { description })
```

Controllers that handle authenticated routes must use `const userId = req.userId!` (non-null assertion is safe because `protect` middleware runs first).

## Postman collection

`postman/finance-api.postman_collection.json` — import into Postman to get all requests. Register/Login auto-save tokens as collection variables; account and expense/income IDs are also auto-saved after creation.

## Notes

`src/models/user.model.ts` is a duplicate of `src/users/user.model.ts` — prefer the feature-scoped file. The `src/users/` module (controller + routes) exists but routes are not yet mounted in `app.ts`.
