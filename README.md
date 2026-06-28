# Corporate Cafeteria System

A complete production-ready corporate cafeteria ordering system with QR code-based order fulfillment.

## Features

- **Multi-Role System**: Admin, Customer, and Operator roles
- **Menu Management**: Weekly menu planning with allergen filtering
- **Order System**: Complete order lifecycle with QR codes
- **Payment Integration**: Order payment and tracking
- **Statistics Dashboard**: Real-time analytics for administrators
- **Mobile-Ready**: Responsive design for all devices

## Tech Stack

### Backend
- NestJS 11 with TypeScript
- PostgreSQL 16 with Prisma ORM
- JWT Authentication with Refresh Tokens
- Swagger API Documentation
- Docker containerization

### Frontend
- Next.js 15 with App Router
- TypeScript
- TailwindCSS with shadcn/ui
- TanStack Query for data fetching
- Zustand for state management
- React Hook Form with Zod validation

## Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js 20+ (for local development)

### Running the Application

```bash
# Clone the repository
git clone <repository-url>
cd corporate-cafeteria

# Start all services
docker compose up --build
The application will be available at: - Frontend: http://localhost - Backend API: http://localhost/api - API Documentation: http://localhost/api/docs
Default Accounts
Admin:
Email: admin@example.com
Password: admin123

Operator:
Email: operator@example.com
Password: operator123

Customer:
Email: customer@example.com
Password: customer123
Development
Backend Development
cd backend
npm install
cp .env.example .env
npx prisma migrate dev
npx prisma db seed
npm run start:dev
Frontend Development
cd frontend
npm install
cp .env.example .env
npm run dev
Testing
Backend Tests
cd backend
npm run test
npm run test:e2e
Frontend Tests
cd frontend
npm run test
npx playwright test
Architecture
Order Lifecycle
PENDING_PAYMENT → PAID → READY_FOR_PICKUP → ISSUED
                ↓
            CANCELLED
Human-Readable Order Numbers
Orders use daily sequential numbering (1, 2, 3…) that resets each day. Uniqueness is guaranteed by the combination of (businessDate, staffNumber).
License
MIT

---

## Backend Files

### backend/Dockerfile

```dockerfile
FROM node:20-alpine AS base

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma/

RUN npm ci

COPY . .

RUN npx prisma generate

RUN npm run build

FROM node:20-alpine AS production

WORKDIR /app

COPY --from=base /app/node_modules ./node_modules
COPY --from=base /app/dist ./dist
COPY --from=base /app/prisma ./prisma
COPY --from=base /app/package*.json ./

EXPOSE 3001

CMD ["npm", "run", "start:prod"]
