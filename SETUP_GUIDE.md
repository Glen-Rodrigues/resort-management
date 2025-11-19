# Quick Setup Guide

## Troubleshooting "Route not found" and Connection Issues

### Issue 1: Backend "Route not found"

The backend is running correctly! All API routes are under `/api/*`.

**Test the backend:**

- Visit: `http://localhost:5000/api/health`
- Or: `http://localhost:5000/` (shows all available endpoints)

### Issue 2: Frontend Connection Refused

The frontend server isn't starting. Follow these steps:

## Step-by-Step Setup

### 1. Install Dependencies (if not done already)

```bash
# From project root
npm run install:all
```

### 2. Set up Environment Variables

**Backend** - Create `backend/.env`:

```env
DATABASE_URL="mysql://user:password@localhost:3306/resort_management"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV=development
```

**Frontend** - Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 3. Set up Database

```bash
# Create MySQL database first
# Then run migrations
cd backend
npx prisma migrate dev
npx prisma generate
```

### 4. Start Servers

**Option A: Start both together (from root)**

```bash
npm run dev
```

**Option B: Start separately (in separate terminals)**

Terminal 1 (Backend):

```bash
cd backend
npm run dev
```

Terminal 2 (Frontend):

```bash
cd frontend
npm run dev
```

### 5. Verify Servers are Running

- **Backend**: Open `http://localhost:5000/api/health` in browser
- **Frontend**: Open `http://localhost:3000` in browser

## Common Issues

### Frontend won't start

1. Make sure you're in the `frontend` directory
2. Check if `node_modules` exists: `ls node_modules` (or `dir node_modules` on Windows)
3. If missing, run: `npm install`
4. Check for errors in the terminal

### Backend shows "Route not found"

- This is normal if you visit `http://localhost:5000` directly
- Use `http://localhost:5000/api/health` to test
- All API routes start with `/api/`

### Port already in use

- Backend (5000): Change `PORT` in `backend/.env`
- Frontend (3000): Use `npm run dev -- -p 3001` or change in Next.js config

### Database connection errors

- Verify MySQL is running
- Check `DATABASE_URL` in `backend/.env`
- Make sure database `resort_management` exists

## Testing the Setup

1. **Backend Health Check:**

   ```
   http://localhost:5000/api/health
   ```

   Should return: `{"status":"ok","message":"Resort Management API is running"}`

2. **Frontend:**

   ```
   http://localhost:3000
   ```

   Should show the landing page

3. **Test Registration:**
   - Go to `http://localhost:3000/register`
   - Create an account
   - Or use seeded credentials: `guest@example.com` / `guest123`
