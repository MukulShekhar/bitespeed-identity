# Bitespeed Identity Reconciliation API

A Node.js/Express API for identity reconciliation that links contacts based on email and phone number.

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL database
- npm or yarn

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   Create a `.env` file in the root directory with:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/bitespeed_identity?schema=public"
   PORT=3000
   ```
   Replace `user`, `password`, `localhost`, `5432`, and `bitespeed_identity` with your PostgreSQL credentials.

3. **Generate Prisma Client:**
   ```bash
   npm run prisma:generate
   ```

4. **Run database migrations:**
   ```bash
   npm run prisma:migrate
   ```

## Running the Application

### Development Mode (with auto-reload):
```bash
npm run dev
```

### Production Mode:
```bash
npm start
```

The server will start on `http://localhost:3000` (or the PORT specified in your `.env` file).

## API Endpoints

### POST /identify
Identify and reconcile contacts based on email and/or phone number.

**Request Body:**
```json
{
  "email": "user@example.com",
  "phoneNumber": "+1234567890"
}
```

**Response:**
```json
{
  "contact": {
    "primaryContactId": 1,
    "emails": ["user@example.com"],
    "phoneNumbers": ["+1234567890"],
    "secondaryContactIds": []
  }
}
```

### GET /health
Health check endpoint.

**Response:**
```json
{
  "status": "ok"
}
```

## Available Scripts

- `npm run dev` - Start development server with auto-reload
- `npm start` - Start production server
- `npm run build` - Build TypeScript to JavaScript
- `npm run prisma:generate` - Generate Prisma Client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:studio` - Open Prisma Studio (database GUI)

## Project Structure

```
src/
  ├── index.ts              # Express app setup
  ├── routes/
  │   └── identify.ts       # Identify endpoint
  ├── services/
  │   └── contactService.ts # Contact reconciliation logic
  └── database/
      └── prismaClient.ts   # Prisma client configuration
prisma/
  └── schema.prisma        # Database schema
```

## Troubleshooting

1. **Database connection errors:**
   - Verify your `DATABASE_URL` in `.env` is correct
   - Ensure PostgreSQL is running
   - Check database credentials

2. **Port already in use:**
   - Change the `PORT` in `.env` to a different port
   - Or stop the process using port 3000

3. **Prisma errors:**
   - Run `npm run prisma:generate` to regenerate the client
   - Run `npm run prisma:migrate` to sync database schema
