# Finance Dashboard API

A secure, role-based finance management REST API built with Next.js 16, Prisma, and MySQL. Features JWT authentication, role-based access control (RBAC), and comprehensive financial record management.

## Features

- JWT-based authentication with bcrypt password hashing
- Role-based access control (VIEWER, ANALYST, ADMIN)
- CRUD operations for financial records
- Filtering and pagination for records
- Soft delete support
- MySQL database with Prisma ORM

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Database**: MySQL
- **ORM**: Prisma
- **Authentication**: JWT (jsonwebtoken) + bcrypt
- **Validation**: Zod
- **Language**: TypeScript

## Setup Instructions

```bash
# Clone repository
git clone https://github.com/sarvadnyaJawale/finance-dashboard-api
cd finance-dashboard-api

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your MySQL credentials

# Run migrations
npx prisma migrate dev

# Seed database (optional)
npx prisma db seed

# Start development server
npm run dev
```

## Environment Variables Required

Create a `.env` file in the root directory with:

```env
DATABASE_URL="mysql://user:password@localhost:3306/finance_dashboard"
JWT_SECRET="your-secret-key-min-32-chars"
NODE_ENV="development"
```

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | MySQL connection string |
| `JWT_SECRET` | Secret key for JWT signing (min 32 characters recommended) |
| `NODE_ENV` | Environment mode (`development` or `production`) |

## API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |

### Records

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/records` | Get all records (with filters) | Yes |
| POST | `/api/records` | Create new record | Yes (ADMIN) |

## API Authentication

All protected endpoints require a Bearer token:

```
Authorization: Bearer <your_jwt_token>
```

Get token by calling `/api/auth/login` or `/api/auth/register`

## Role Hierarchy

| Role | Permissions |
|------|-------------|
| **VIEWER** | Read-only access to records and dashboard |
| **ANALYST** | Same as Viewer (can be extended for advanced analytics) |
| **ADMIN** | Full CRUD on records and user management |

### Permission Matrix

| Resource | Action | VIEWER | ANALYST | ADMIN |
|----------|--------|--------|---------|-------|
| records | read | ✓ | ✓ | ✓ |
| records | create | ✗ | ✗ | ✓ |
| records | update | ✗ | ✗ | ✓ |
| records | delete | ✗ | ✗ | ✓ |
| users | read | ✗ | ✗ | ✓ |
| users | create | ✗ | ✗ | ✓ |
| users | update | ✗ | ✗ | ✓ |
| users | delete | ✗ | ✗ | ✓ |
| dashboard | read | ✓ | ✓ | ✓ |

## Testing Credentials (if seeded)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@example.com | password123 |
| Analyst | analyst@example.com | password123 |
| Viewer | viewer@example.com | password123 |

## API Examples

### Register User

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "name": "John Doe"
  }'
```

### Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123"
  }'
```

### Get Records (with filters)

```bash
curl -X GET "http://localhost:3000/api/records?type=INCOME&category=Salary&page=1&limit=10" \
  -H "Authorization: Bearer <your_token>"
```

### Create Record

```bash
curl -X POST http://localhost:3000/api/records \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your_token>" \
  -d '{
    "amount": 5000.00,
    "type": "INCOME",
    "category": "Salary",
    "date": "2026-04-05T00:00:00Z",
    "description": "Monthly salary"
  }'
```

## Query Parameters (GET /api/records)

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `type` | string | - | Filter by `INCOME` or `EXPENSE` |
| `category` | string | - | Filter by category name |
| `startDate` | ISO date | - | Filter records from date |
| `endDate` | ISO date | - | Filter records to date |
| `page` | number | 1 | Page number |
| `limit` | number | 20 | Records per page (max 100) |

## Project Structure

```
finance-dashboard/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/route.ts
│   │   │   └── register/route.ts
│   │   └── records/route.ts
│   ├── layout.tsx
│   └── page.tsx
├── lib/
│   ├── auth.ts        # JWT & bcrypt utilities
│   ├── db.ts          # Prisma client instance
│   ├── permissions.ts # RBAC permission definitions
│   └── validators.ts  # Zod validation schemas
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── public/
├── .env
├── package.json
└── tsconfig.json
```

## Database Schema

### User Model

| Field | Type | Description |
|-------|------|-------------|
| id | String (cuid) | Primary key |
| email | String | Unique email |
| password | String | Hashed password |
| name | String | Display name |
| role | Enum | VIEWER, ANALYST, ADMIN |
| status | Enum | ACTIVE, INACTIVE |
| createdAt | DateTime | Creation timestamp |
| updatedAt | DateTime | Update timestamp |

### Record Model

| Field | Type | Description |
|-------|------|-------------|
| id | String (cuid) | Primary key |
| amount | Decimal(15,2) | Transaction amount |
| type | Enum | INCOME, EXPENSE |
| category | String | Category name |
| date | DateTime | Transaction date |
| description | String? | Optional description |
| userId | String | Foreign key to User |
| createdAt | DateTime | Creation timestamp |
| updatedAt | DateTime | Update timestamp |
| deletedAt | DateTime? | Soft delete timestamp |

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint

# Open Prisma Studio
npx prisma studio
```

## License

MIT