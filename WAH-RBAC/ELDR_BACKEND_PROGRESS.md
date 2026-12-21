# Backend Progress & Handoff Guide (Auth, SSO, Token Invalidation & Employee Registration)

**Author / Scope:** Eldrich (`WAH-RBAC/backend`)
**Status:** Implemented & build-verified (`nest build` + NestJS HTTP route/flow verification against mocked Prisma; ready for live DB testing via `npm run start:dev`)

---

## 1. Overview of Implemented Features

All Auth, SSO, Token Invalidation, and Employee Registration routes are exposed under **`/api/auth/*`** (excluded from the `api/v1` global prefix in `backend/src/main.ts` so existing `/api/v1/*` routes such as `/api/v1/health`, `/api/v1/users`, and `/api/v1/inventory/*` stay untouched).

| Feature | Method & Path | Auth Required | Status Code |
| --- | --- | --- | --- |
| Login & Issue Tokens + SSO Payload | `POST /api/auth/login` | Public | `200 OK` |
| Verify Active Token & SSO Profile | `GET /api/auth/me` | `Bearer <accessToken>` | `200 OK` |
| Rotate / Refresh Access Token | `POST /api/auth/refresh` | Refresh token in body | `200 OK` |
| Logout & Immediate Token Revocation | `POST /api/auth/logout` | `Bearer <accessToken>` | `200 OK` |
| Employee Registration | `POST /api/auth/register` | Public | `201 Created` |

> **Frontend TypeScript Contract:** See `frontend/src/types/auth-contract.ts` for ready-to-import endpoint constants, request DTO types, and response interfaces (standalone file; no existing frontend screens were modified).

---

## 2. Endpoint Reference

### 2.1 `POST /api/auth/login`
Validates user credentials against `erp_users` (supports `email` or `username`, including `$2y$` legacy bcrypt hashes), verifies `status === 'APPROVED'` and `isActive === true`, stores a SHA-256 hash of the refresh token in `refresh_tokens`, updates `last_login_at`, writes an `auth.login` audit log to `erp_audit_logs`, and returns access/refresh tokens plus RBAC roles and active subsystem mappings.

- **Headers:** `Content-Type: application/json`
- **Request Body:** (provide `email` **or** `identifier`)
  ```json
  {
    "email": "juan.delacruz@wah.ph",
    "password": "Password123!"
  }
  ```
  *(Alternatively `{ "identifier": "juan.delacruz", "password": "Password123!" }`.)*
- **Example Response (`200 OK`):**
  ```json
  {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "expiresIn": 900,
    "user": {
      "id": "1",
      "empCode": "EMP-100",
      "firstName": "Juan",
      "middleName": null,
      "lastName": "Dela Cruz",
      "suffix": null,
      "fullName": "Juan Dela Cruz",
      "name": "Juan Dela Cruz",
      "email": "juan.delacruz@wah.ph",
      "username": "juan.delacruz",
      "department": "IT",
      "position": "Developer",
      "status": "APPROVED",
      "isActive": true,
      "role": "admin",
      "roles": [
        {
          "id": "2",
          "systemCode": "inventory",
          "slug": "admin",
          "name": "Inventory Admin"
        }
      ],
      "subsystems": [
        {
          "systemCode": "inventory",
          "systemName": "WAH Inventory",
          "baseUrl": "http://localhost:5174",
          "ssoCallbackUrl": "http://localhost:5174/sso/callback",
          "externalTable": "users",
          "externalUserId": "ERP-1",
          "roles": ["admin"]
        }
      ],
      "mappings": [
        {
          "systemCode": "inventory",
          "systemName": "WAH Inventory",
          "baseUrl": "http://localhost:5174",
          "ssoCallbackUrl": "http://localhost:5174/sso/callback",
          "externalTable": "users",
          "externalUserId": "ERP-1",
          "externalRoleSnapshot": "admin",
          "isActive": true
        }
      ]
    }
  }
  ```
- **Error Responses:**
  - `400 Bad Request` — missing `email`/`identifier` or `password`
  - `401 Unauthorized` — invalid credentials, account `PENDING` admin approval, or `SUSPENDED`/`REVOKED`/inactive account

---

### 2.2 `GET /api/auth/me`
Verifies the active Bearer access token via `JwtAuthGuard` (checking JWT signature, expiration, token type, and the in-memory revocation blacklist) and returns the authenticated user's profile, roles, and active subsystem access for SSO.

- **Headers:**
  ```text
  Authorization: Bearer <accessToken>
  ```
- **Example Response (`200 OK`):**
  ```json
  {
    "user": {
      "id": "1",
      "empCode": "EMP-100",
      "firstName": "Juan",
      "middleName": null,
      "lastName": "Dela Cruz",
      "suffix": null,
      "fullName": "Juan Dela Cruz",
      "name": "Juan Dela Cruz",
      "email": "juan.delacruz@wah.ph",
      "username": "juan.delacruz",
      "department": "IT",
      "position": "Developer",
      "status": "APPROVED",
      "isActive": true,
      "role": "admin",
      "roles": [],
      "subsystems": [],
      "mappings": []
    }
  }
  ```
- **Error Responses:** `401 Unauthorized` (missing token, expired/invalid token, refresh token passed as access token, revoked/logged-out token, or non-`APPROVED` user).

---

### 2.3 `POST /api/auth/refresh`
Verifies the refresh token JWT signature and looks up its SHA-256 hash in `refresh_tokens`. Inside a database transaction, it atomically marks the old refresh token row as revoked (`revoked_at = NOW()`), inserts a new rotated refresh token row, logs `auth.refresh` in `erp_audit_logs`, and issues a fresh `accessToken` + `refreshToken`.

- **Headers:** `Content-Type: application/json`
- **Request Body:**
  ```json
  {
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
  ```
- **Example Response (`200 OK`):** Same JSON structure as `POST /api/auth/login` (`accessToken`, `token`, `refreshToken`, `expiresIn`, `user`).
- **Error Responses:** `401 Unauthorized` (invalid/expired refresh JWT, already rotated/revoked token replay, or inactive/unapproved user).

---

### 2.4 `POST /api/auth/logout`
Immediately invalidates the caller's active access token in `TokenBlacklistService` and revokes refresh token(s) in the `refresh_tokens` table, then logs `auth.logout` in `erp_audit_logs`.

- **Headers:**
  ```text
  Authorization: Bearer <accessToken>
  Content-Type: application/json
  ```
- **Request Body (all fields optional):**
  ```json
  {
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "allDevices": false
  }
  ```
  - If `allDevices: true` -> invalidates all access tokens issued for this user up to now and revokes all active rows in `refresh_tokens` for the user.
  - If `refreshToken` is provided (and `allDevices` is false/omitted) -> blacklists the current access token and revokes that specific `refresh_tokens` row.
  - If body is `{}` -> blacklists the current access token and revokes all active `refresh_tokens` rows for the user.
- **Example Response (`200 OK`):**
  ```json
  {
    "message": "Logged out successfully"
  }
  ```

---

### 2.5 `POST /api/auth/register`
Creates a new employee record in `erp_users` with `status: 'PENDING'` and `is_active: true`, hashes the password with `bcryptjs`, and logs `auth.register` to `erp_audit_logs`.

- **Headers:** `Content-Type: application/json`
- **Request Body:**
  ```json
  {
    "firstName": "Maria",
    "middleName": "Santos",
    "lastName": "Reyes",
    "suffix": "Jr.",
    "email": "maria.reyes@wah.ph",
    "username": "maria.reyes",
    "password": "Password123!",
    "empCode": "EMP-205",
    "department": "Nursing",
    "position": "Staff Nurse"
  }
  ```
- **Example Response (`201 Created`):**
  ```json
  {
    "message": "Registration submitted. Please wait for an ERP Admin to approve your account and assign your systems.",
    "user": {
      "id": "2",
      "empCode": "EMP-205",
      "firstName": "Maria",
      "middleName": "Santos",
      "lastName": "Reyes",
      "suffix": "Jr.",
      "fullName": "Maria Santos Reyes Jr.",
      "name": "Maria Santos Reyes Jr.",
      "email": "maria.reyes@wah.ph",
      "username": "maria.reyes",
      "department": "Nursing",
      "position": "Staff Nurse",
      "status": "PENDING",
      "isActive": true,
      "role": "employee",
      "roles": [],
      "subsystems": [],
      "mappings": []
    }
  }
  ```
- **Error Responses:**
  - `400 Bad Request` — invalid email, password < 6 chars, or missing name fields
  - `409 Conflict` — `email`, `username`, or `empCode` already exists

---

## 3. How SSO, Subsystem Mappings & Token Invalidation Work

### SSO & Subsystem Mappings (`user_system_mappings` + `roles` + `erp_systems`)
1. When `login` or `me` loads a user, Prisma queries `erp_users` with:
   - `roles` -> joined with `roles` (`systemCode`, `slug`, `name`)
   - `systemMappings` (`where: { isActive: true }`) -> joined with `erp_systems` (`name`, `baseUrl`, `ssoCallbackUrl`)
2. `AuthService.formatUser` builds two helpful views:
   - `mappings`: raw active `user_system_mappings` records (`externalTable`, `externalUserId`, `externalRoleSnapshot`, etc.).
   - `subsystems`: grouped per active subsystem with `systemCode`, `systemName`, `baseUrl`, `ssoCallbackUrl`, `externalUserId`, and the user's `roles` scoped to that subsystem (`systemCode`).
3. Both `accessToken` and `token` are returned at the top level so both new SSO consumers (`accessToken` + `refreshToken`) and the existing `frontend/src/api/authApi.ts` contract (`token`) work seamlessly.

### Token Invalidation (Access Blacklist + Refresh Token Revocation)
1. **Access Tokens (Stateless JWTs + Immediate Revocation):**
   - Every access token includes a unique `jti` (UUID) and `iatMs` timestamp.
   - On `POST /api/auth/logout`, `TokenBlacklistService` stores the token's `jti` (or SHA-256 hash) in memory until its `exp` timestamp (expired entries are pruned automatically).
   - `JwtAuthGuard` checks `TokenBlacklistService.isRevoked(...)` on every protected request (`GET /api/auth/me`, `POST /api/auth/logout`, and any future guarded routes), immediately rejecting logged-out tokens with `401 Unauthorized`.
   - When `allDevices: true` is sent to `/api/auth/logout`, `TokenBlacklistService.revokeAllForUser(userId)` rejects all access tokens issued at or before the logout timestamp (`iatMs <= cutoffMs`), while logins occurring after logout remain valid.
2. **Refresh Tokens (`refresh_tokens` MySQL Table):**
   - Refresh tokens are signed with `JWT_REFRESH_SECRET` (`type: 'refresh'`) and **cannot** be used as Bearer access tokens (`JwtAuthGuard` blocks `type === 'refresh'`).
   - Only a SHA-256 hash (`hashToken`) is stored in `refresh_tokens.token_hash`.
   - `POST /api/auth/refresh` performs atomic token rotation inside `prisma.$transaction`: it revokes the old row (`revoked_at = NOW()`) and inserts a new row, preventing replay attacks.
   - `POST /api/auth/logout` sets `revoked_at = NOW()` on the specified refresh token (or all active refresh tokens for the user).

---

## 4. Notes for the Frontend Team (Employee Registration UI)

When building the Employee Registration screen (`POST /api/auth/register`):
- **Required fields:**
  - `email` (valid email format, unique)
  - `password` (minimum 6 characters)
  - **Name:** either `firstName` + `lastName` (recommended for the employee form) **OR** a single `name` string (the backend splits `name` on spaces as a fallback)
- **Optional fields** (mapped directly to `erp_users` columns):
  - `middleName`
  - `suffix`
  - `username` (if omitted, the backend auto-generates one from the email prefix + 4 digits)
  - `empCode` (employee ID/code; must be unique if provided)
  - `department`
  - `position`
- **Important UX behavior:**
  - New registrations **always start as `status: 'PENDING'`** (`isActive: true`).
  - `POST /api/auth/register` does **not** return login tokens (`accessToken`/`refreshToken`) because `PENDING` accounts cannot log in or access SSO subsystems until an ERP Admin approves them (`status: 'APPROVED'`) and assigns roles/systems via `/api/v1/users/:id/status` and `/api/v1/users/:id/access`.
  - After registration succeeds (`201 Created`), show the returned `message` (pending Admin approval) and redirect or link back to the Login page rather than automatically signing the user in.

---

## 5. Quick Setup Steps for Teammates Pulling This Branch

1. **Create your local `.env` file** inside `WAH-RBAC/backend/`:
   ```powershell
   cd WAH-RBAC\backend
   Copy-Item .env.example .env
   ```
   Open `backend/.env` and fill in your local MySQL credentials for `DATABASE_URL` (`erp_core`), `INVENTORY_DATABASE_URL` (`wah_inventory`), and strong `JWT_SECRET` / `JWT_REFRESH_SECRET` values.

2. **Install dependencies and generate Prisma clients** (do **not** run `prisma db push` or `prisma migrate` against the shared database):
   ```powershell
   npm install
   npm run prisma:generate
   ```

3. **Run the backend in development mode:**
   ```powershell
   npm run start:dev
   ```
   The API starts on `http://localhost:4000` (with `/api/auth/*` and `/api/v1/*` active).
