# LeaveDesk — Leave Management System

A full-stack application for managing employee leave, reporting managers, approvals and annual leave allowances.

## Technology stack

- Frontend: Angular 18.2, TypeScript 5.5, RxJS 7.8, standalone components, Reactive Forms, Signals.
- Backend: Node.js, Express 5, CommonJS, Mongoose 9, bcrypt, JSON Web Tokens.
- Database: MongoDB.

## Roles and functionality

| Admin                                                                                      | Manager                                                                 | Employee                                                                                               |
| ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Create/edit employees and managers, assign reporting manager, activate/deactivate accounts | Apply for own leave, view history and balance, cancel own pending leave | Register using an Admin-created email, apply for leave, view history and balance, cancel pending leave |
| Manage leave types and annual allowance, view audit logs                                   | Approve/reject assigned team requests                                   | View own dashboard                                                                                     |
| Process requests without an assigned manager                                               | View team dashboard                                                     |                                                                                                        |

Employees and managers set their own passwords during registration. The Admin assigns their roles. Leave states are Pending → Approved, Rejected or Cancelled; only pending requests may transition. Pending and approved requests reserve allowance; overlapping requests are rejected. The policy counts calendar days, including weekends, and disallows cross-year requests.

## Project structure

```text
LeaveEmp/
├── client/
│   ├── src/app/
│   │   ├── core/             # Models, API services, guards, interceptor
│   │   ├── features/         # Auth, Admin, Manager, Employee, shared leave pages
│   │   ├── shared/           # Reusable UI components and status pipe
│   │   ├── app.routes.ts     # Lazy-loaded routes and access checks
│   │   └── app.config.ts     # Router and HttpClient providers
│   └── package.json
└── server/
    ├── config/              # MongoDB connection
    ├── routes/              # REST endpoints
    ├── middleware/          # JWT, role authorization, audit recording
    ├── controllers/         # HTTP request/response handling
    ├── services/            # Business rules and database queries
    ├── validators/          # Input validation
    ├── models/              # User, Leave, LeaveType, AuditLog schemas
    ├── scripts/createAdmin.js
    ├── app.js               # Express middleware and routes
    └── server.js            # Startup
```

## Local setup

Install a Node.js version compatible with both Angular 18.2 and the backend dependencies (Node 22 LTS is a suitable starting point), npm and a running MongoDB instance. Use fresh dependencies rather than copying node_modules between operating systems.

Create `server/.env` using the following example. Replace placeholders with your own secrets; never commit real credentials.

```dotenv
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/leavedesk
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=1d
ADMIN_NAME=Local Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace-with-a-strong-password
```

From the project root:

```sh
cd server
npm ci
```

**Before seeding a new database:** In the uploaded snapshot, `scripts/createAdmin.js` omits `isRegistered: true` when creating an Admin. Add that property to `User.create({...})` so the seeded account can log in. An existing seeded Admin with a valid password hash and `isRegistered: false` must be corrected separately by an authorized database administrator.

```sh
npm run create-admin
npm run dev
```

In a separate terminal, from the project root:

```sh
cd client
npm ci
npm start
```

Open `http://localhost:4200`. The client uses `http://localhost:5000/api/`; the backend fallback port is 5001, so explicitly configure PORT=5000. Express CORS permits the local Angular origin. Check backend health at `http://localhost:5000/`.

## API endpoints

| Method    | Endpoint               | Access                                                          |
| --------- | ---------------------- | --------------------------------------------------------------- |
| POST      | /api/auth/register     | Public; existing eligible account only                          |
| POST      | /api/auth/login        | Public                                                          |
| GET       | /api/auth/me           | Authenticated                                                   |
| GET       | /api/auth/admin-test   | Admin; development test                                         |
| GET, POST | /api/users             | Admin                                                           |
| PATCH     | /api/users/:id         | Admin                                                           |
| GET       | /api/leave-types       | Authenticated (non-admin sees active types)                     |
| POST      | /api/leave-types       | Admin                                                           |
| PATCH     | /api/leave-types/:id   | Admin                                                           |
| GET, POST | /api/leaves            | Employee, Manager (own records/apply)                           |
| GET       | /api/leaves/team       | Manager, Admin (assigned/unassigned respectively)               |
| PATCH     | /api/leaves/:id/status | Authenticated roles; service enforces ownership and transitions |
| GET       | /api/balances          | Employee, Manager                                               |
| GET       | /api/audit-logs        | Admin; latest 100 logs                                          |

Protected requests use `Authorization: Bearer <token>`. The backend verifies JWT signature/expiry and fetches the current user before checking roles. The frontend stores the session in localStorage and signals, refreshes identity via `/me` on guarded entry, and attaches the token using an interceptor. Protected API 401 responses clear the session when the token still matches. Logout from the navbar also clears user-specific shared state.

## Data model

- User: name, unique email, password hash, isRegistered, role, managerId, isActive, timestamps.
- LeaveType: name, description, annualAllowance, isActive.
- Leave: employeeId, leaveTypeId, managerId, startDate, endDate, totalDays, reason, status, approverComment, timestamps.
- AuditLog: actor, role, action, module, targetId, statusCode, timestamps.

Balances are calculated from requests, rather than stored as a separate balance collection: available = allocated − approved; applicable = max(0, allocated − approved − pending).

## Development and validation

```sh
# From client/
npm run build
npm test
```

Manual workflow: seed Admin → add employee/manager → register eligible user → log in → create leave type → apply → approve/reject/cancel → verify balance, authorization and audit log. Test invalid dates, insufficient allowance, overlapping leave, expired JWT and unauthorized direct API calls.

## Snapshot limitations and planned improvements

- The supplied archive has local Employee Management pagination, not the later shared `PaginationComponent`/`createPagination()` integration discussed separately. Audit and leave lists do not have that shared implementation in this snapshot.
- Employee filters compare `All`/`Active`/`Inactive` against HTML values `''`/`active`/`inactive`; align them.
- User routes are duplicated; earlier unaudited mutation handlers shadow later audited handlers. Keep only the audited POST/PATCH routes. Leave type routes import audit middleware but do not apply it. Leave mutations do use it. Audit persistence is best effort.
- Registration verifies email presence, not ownership. Add email OTP/invitation verification, rate limiting and secure session handling for production. No refresh tokens or server-side JWT revocation are implemented.
- Balance/overlap checks are read-before-write and can race under concurrent applications. Use transactional/atomic reservation logic for production. Existing balances use current allowances rather than historical policy snapshots.
- `config/db.js` catches connection errors without rethrowing; propagate failure to prevent startup after a failed connection.
- Global wildcard redirects to login; role mismatch redirects to the user's dashboard; unknown role-section child paths redirect to Not Found. These are the actual snapshot behaviors.
- Audit listing is limited to 100 records. Server-side filtering/pagination and automated integration tests are future improvements.

This README describes the uploaded source snapshot and identifies later changes separately. Build and runtime tests have not been performed as part of this review.
