# SmartSlot — Offer Slot Booking System

A full-stack web application where businesses post time-limited promotional offers with bookable time slots, and customers can browse and reserve them.

**Stack:** .NET 8 Web API + PostgreSQL + React 18 + TypeScript + TailwindCSS

---

## Project Structure

```
OFFER_SLOT_BOOKING_SYSTEM/
├── backend/SmartBooking.API/   → .NET 8 REST API
└── frontend/                   → React + Vite + TypeScript SPA
```

---

## Running the Project

### Option A — Frontend Only (No Backend Required)

The frontend has a built-in **Mock Engine** that emulates all API endpoints using `localStorage` when the backend is unreachable. This is the fastest way to run and demo the app.

```bash
cd frontend
npm install
npm run dev
```

Open: http://localhost:3000

**Admin Login:** `admin@smartbooking.com` / `admin123`

---

### Option B — Full Stack with Docker (Recommended)

Requires Docker Desktop installed and running.

```bash
# From the project root
docker-compose up --build
```

- API runs at: http://localhost:5242
- Swagger UI: http://localhost:5242/swagger
- Frontend: run separately with `npm run dev` (see Option A)

---

### Option C — Full Stack Manual Setup

#### 1. Start PostgreSQL

Make sure PostgreSQL is running locally on port 5432 with:
- Database: `smartbooking_db`
- Username: `postgres`
- Password: `postgres`

Or update `appsettings.Development.json` with your own credentials.

#### 2. Run the Backend

```bash
cd backend/SmartBooking.API
dotnet restore
dotnet run
```

API runs at: http://localhost:5242  
Swagger UI: http://localhost:5242/swagger

The database is auto-created and seeded on first run (no migrations needed).

#### 3. Run the Frontend

```bash
cd frontend
npm install
npm run dev
```

Open: http://localhost:3000

---

## Key Features

### Public Portal
- Browse active promotional offers (Gym, Salon, Turf, Restaurant)
- Filter by category, price, availability
- View offer details with slot scheduler
- Book a slot (no payment required)
- View booking confirmation with QR ticket
- Look up any booking by reference code (e.g. `BK-193850`)

### Admin Dashboard (`/admin/login`)
- Dashboard with live metrics and charts
- Manage Offers (create, edit, duplicate, pause, delete)
- Manage Slots (add/edit time slots per offer)
- Manage Bookings (confirm, complete, cancel, export CSV)
- Business Profile editor
- Detailed Analytics (revenue, category breakdown, peak hours)

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/login` | No | Admin login |
| GET | `/api/offers` | No | List offers |
| GET | `/api/offers/:id` | No | Get offer |
| POST | `/api/offers` | Admin | Create offer |
| PUT | `/api/offers/:id` | Admin | Update offer |
| DELETE | `/api/offers/:id` | Admin | Soft delete |
| POST | `/api/offers/:id/duplicate` | Admin | Duplicate |
| PUT | `/api/offers/:id/status` | Admin | Change status |
| GET | `/api/offers/:id/slots` | No | Get slots for offer |
| GET | `/api/slots` | No | All slots |
| POST | `/api/slots` | Admin | Create slot |
| PUT | `/api/slots/:id` | Admin | Update slot |
| DELETE | `/api/slots/:id` | Admin | Delete slot |
| GET | `/api/bookings` | No | List bookings |
| POST | `/api/bookings` | No | Create booking |
| GET | `/api/bookings/ref/:ref` | No | Lookup by reference |
| PUT | `/api/bookings/:id/status` | Admin | Update status |
| GET | `/api/bookings/export` | Admin | Export CSV |
| GET | `/api/business` | No | Get business profile |
| PUT | `/api/business` | Admin | Update profile |
| GET | `/api/dashboard/summary` | Admin | Dashboard metrics |

---

## Seed Data

On first run, the database is seeded with:
- 1 Admin user: `admin@smartbooking.com` / `admin123`
- 1 Business: Pulse Fitness Arena (Mumbai)
- 3 Offers: Gym Pass, Hair Spa Combo, Football Turf Slot
- 7 Time Slots across the 3 offers
- 4 Sample Bookings

---

## Build for Production

```bash
# Frontend
cd frontend
npm run build
# Output in frontend/dist/

# Backend
cd backend/SmartBooking.API
dotnet publish -c Release -o ./publish
```
