# Resort Management System

A full-stack web application for managing resort bookings, activities, and instructors.

## Tech Stack

- **Backend**: Node.js + Express + Prisma + MySQL
- **Frontend**: Next.js + React + TailwindCSS
- **Authentication**: JWT
- **Charts**: Chart.js
- **PDF Generation**: PDFKit

## Features

- Room booking with availability calendar
- Activity booking with instructor selection
- Group bookings and add-on services
- Instructor profiles and availability
- Booking management with PDF invoices
- Admin dashboard with analytics
- Dark/Light mode
- Real-time availability updates
- Seasonal pricing

## Setup

1. Install dependencies:
```bash
npm run install:all
```

2. Set up environment variables:
- Backend: Create `backend/.env` with:
  ```
  DATABASE_URL="mysql://user:password@localhost:3306/resort_management"
  JWT_SECRET="your-super-secret-jwt-key-change-in-production"
  JWT_EXPIRES_IN="7d"
  PORT=5000
  NODE_ENV=development
  ```
- Frontend: Create `frontend/.env.local` with:
  ```
  NEXT_PUBLIC_API_URL=http://localhost:5000/api
  ```

3. Set up MySQL database:
   - Create a MySQL database named `resort_management`
   - Update the `DATABASE_URL` in `backend/.env` with your credentials

4. Run database migrations:
```bash
cd backend
npx prisma migrate dev
npx prisma generate
```

5. Seed the database (optional but recommended):
```bash
cd backend
npm run seed
```

   This will create:
   - Admin user: `admin@resort.com` / `admin123`
   - Guest user: `guest@example.com` / `guest123`
   - Sample rooms, activities, instructors, and slots

6. Start development servers:
```bash
npm run dev
```

   This will start:
   - Backend API on http://localhost:5000
   - Frontend on http://localhost:3000

## Project Structure

```
resort-management/
├── backend/          # Express API server
│   ├── routes/      # API routes
│   ├── middleware/  # Auth middleware
│   ├── utils/       # Helper functions
│   └── prisma/       # Database schema and migrations
├── frontend/         # Next.js application
│   ├── app/          # Next.js app router pages
│   ├── components/   # React components
│   └── lib/          # API client and utilities
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Rooms
- `GET /api/rooms` - Get all rooms (with filters)
- `GET /api/rooms/:id` - Get room details
- `GET /api/rooms/:id/calendar` - Get room availability calendar
- `POST /api/rooms` - Create room (Admin only)
- `PUT /api/rooms/:id` - Update room (Admin only)
- `DELETE /api/rooms/:id` - Delete room (Admin only)

### Activities
- `GET /api/activities` - Get all activities (with filters)
- `GET /api/activities/:id` - Get activity details
- `GET /api/activities/:id/slots` - Get activity slots
- `POST /api/activities` - Create activity (Admin only)
- `PUT /api/activities/:id` - Update activity (Admin only)
- `DELETE /api/activities/:id` - Delete activity (Admin only)

### Instructors
- `GET /api/instructors` - Get all instructors
- `GET /api/instructors/:id` - Get instructor details
- `GET /api/instructors/:id/availability` - Get instructor availability

### Bookings
- `POST /api/bookings/room` - Book a room
- `POST /api/bookings/activity` - Book an activity
- `GET /api/bookings/my-bookings` - Get user bookings
- `GET /api/bookings/invoice/:bookingId` - Download invoice PDF

### Admin
- `GET /api/admin/dashboard` - Get dashboard analytics
- `GET /api/admin/bookings` - Get all bookings
- `POST /api/admin/slots` - Create activity slot
- `GET /api/admin/pricing` - Get seasonal pricing
- `POST /api/admin/pricing` - Create pricing rule
- `GET /api/admin/addons` - Get add-ons
- `POST /api/admin/addons` - Create add-on

## Default Credentials

After running the seed script:
- **Admin**: `admin@resort.com` / `admin123`
- **Guest**: `guest@example.com` / `guest123`

## Development

- Backend runs on port 5000
- Frontend runs on port 3000
- Prisma Studio: `cd backend && npm run prisma:studio`

## License

MIT
