# CampusMarket — Campus Marketplace

**Buy. Sell. Reuse. Save.**

A student-focused peer-to-peer marketplace where college students can buy and sell used textbooks, scientific calculators, lab equipment, electronics kits, and campus essentials within their campus community.

---

## Problem Statement

Every semester, students purchase expensive textbooks, calculators, and lab equipment that are only needed for one or two semesters, while incoming students struggle to find affordable second-hand academic supplies within campus. General classified platforms are cluttered, lack academic categorization, and are not tailored to student-to-student exchanges.

## Objectives

- Provide a dedicated, reliable campus platform for buying and selling academic essentials.
- Enable fast discovery through backend search (title, description, category), filters (category, condition, price range, availability), and sorting.
- Enforce secure authentication and strict ownership authorization so only item owners can modify or delete their listings.
- Provide practical student-focused features such as saved wishlists, rule-based deal/popularity indicators, urgent sale tags, seller profile summaries, and listing moderation.

## Core Features

- **Student & Admin Authentication**: Registration, login, logout, and profile updates (`name` and `phone`) with `bcryptjs` password hashing and JWT + `HttpOnly` cookie sessions.
- **Marketplace Search & Filters**: Search across titles, descriptions, and categories; filter by category, condition, min/max price, and availability; sort by newest, oldest, price (low-to-high / high-to-low), or popularity.
- **Listing Management & Image Upload**: Create, edit, and delete listings with optional image upload via Multer (JPG, JPEG, PNG, WEBP up to 5 MB) and `AVAILABLE` / `SOLD` status toggling.
- **Seller Contact & Safety**: View seller contact information when available (disabled when `SOLD`), alongside a campus safety meetup reminder.
- **Admin Dashboard**: View platform metrics, category distribution chart, user directory, all listings, and reported items with dismiss/delete moderation actions.

## Innovative Features

1. **Wishlist / Saved Listings (`Wishlist` model)**: Save/unsave items to a database-backed wishlist with duplicate prevention and a dedicated `/saved` page.
2. **Trending on Campus & Recently Added**: Highlight sections powered by view counts, wishlist saves, and recency.
3. **Rule-Based Item Badges**: Transparent server-computed indicators for **Good Deal** (15%+ below category average), **Popular**, **New** (within 48 hours), and seller-marked **Urgent Sale**.
4. **Report Listing & Admin Moderation (`Report` model)**: Students can report spam, inaccurate info, or suspicious listings; admins can review, dismiss, or delete reported listings.
5. **Seller Profile Summary**: Listing details display seller join date, active listings count, and sold items count.
6. **Persisted Dark / Light Mode**: Full Tailwind CSS v4 dark/light theme switcher persisted across sessions.

## Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, React Router, Axios, Lucide React
- **Backend**: Node.js, Express.js, TypeScript, Multer
- **Database**: SQLite with Prisma ORM
- **Authentication**: JWT (`jsonwebtoken`), `bcryptjs`

## Architecture

- **Client (`client/src/`)**: Single-page React application communicating via `/api/*` using Axios with in-memory Bearer tokens and `HttpOnly` session cookies.
- **Server (`server/src/`)**: Layered Express REST API (`routes` -> `controllers` -> `services` -> `Prisma`), Multer upload middleware writing to `server/uploads/`, and centralized error handling.
- **Unified Dev & Production Entry (`server.ts`)**: Mounts Express API routes alongside Vite dev middleware on port `3000` (or serves `dist/` in production).

## Folder Structure

```text
campus-marketplace/
├── client/src/
│   ├── components/       # Navbar, Footer, ListingCard, ListingForm, ListingImage, ReportModal, ConfirmDialog, AlertBanner
│   ├── hooks/            # useAuth, useTheme, useWishlist
│   ├── layouts/          # MainLayout
│   ├── pages/            # Home, Login, Register, SavedListings, Add/Edit/Details, MyListings, Profile, Admin, 404
│   ├── services/         # Axios instance and API modules
│   ├── types/            # Shared TypeScript interfaces
│   ├── utils/            # Formatting, label helpers, and error parsing
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── prisma/
│   ├── migrations/
│   ├── schema.prisma     # User, Listing, Wishlist, Report models & enums
│   └── seed.ts
├── server/
│   ├── src/
│   │   ├── config/       # Environment & Prisma client setup
│   │   ├── controllers/  # auth, listing, wishlist, report, admin
│   │   ├── middleware/   # auth, upload, error handler
│   │   ├── routes/       # Express REST routers
│   │   ├── services/     # Business logic & Prisma queries
│   │   ├── utils/        # ApiError, jwt, validators
│   │   ├── app.ts
│   │   └── server.ts
│   └── uploads/          # Local uploaded images (gitignored)
├── src/assets/images/    # Sample catalog images
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── server.ts
└── vite.config.ts
```

## Database Design

- **User** (`id`, `name`, `email`, `password`, `phone`, `role`, `createdAt`, `updatedAt`)
- **Listing** (`id`, `title`, `description`, `price`, `category`, `condition`, `imageUrl`, `status`, `isUrgent`, `views`, `sellerId`, `createdAt`, `updatedAt`)
- **Wishlist** (`id`, `userId`, `listingId`, `createdAt`) — unique `(userId, listingId)` constraint prevents duplicate saves.
- **Report** (`id`, `listingId`, `reporterId`, `reason`, `details`, `status`, `createdAt`)

## Installation

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd campus-marketplace
npm install
```

## Environment Setup

Copy `.env.example` to `.env`:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="replace_with_a_long_random_secret_key"
PORT=3000
CLIENT_URL="http://localhost:3000"
```

## Database Migration & Seed

```bash
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
```

## Running the Project

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

Production build:

```bash
npm run build
npm start
```

## API Endpoints

### Auth
- `POST /api/auth/register` — Register student account
- `POST /api/auth/login` — Log in and issue session cookie + JWT
- `POST /api/auth/logout` — Clear session cookie
- `GET /api/auth/me` — Fetch current authenticated user
- `PUT /api/auth/profile` — Update logged-in user's name and phone

### Listings
- `GET /api/listings` — Search, filter (`category`, `condition`, `minPrice`, `maxPrice`, `status`), and sort (`newest`, `oldest`, `price_asc`, `price_desc`, `popular`)
- `GET /api/listings/highlights` — Fetch Trending on Campus and Recently Added items
- `GET /api/listings/my` — Fetch logged-in user's listings
- `GET /api/listings/:id` — Fetch listing details, increment view count, and return seller summary
- `POST /api/listings` — Create listing with optional image upload (auth required)
- `PUT /api/listings/:id` — Update own listing (owner only)
- `PATCH /api/listings/:id/status` — Toggle `AVAILABLE` / `SOLD` (owner only)
- `DELETE /api/listings/:id` — Delete own listing (owner only)

### Wishlist & Reports
- `GET /api/wishlist` — Fetch saved listings
- `GET /api/wishlist/ids` — Fetch saved listing IDs and count
- `POST /api/wishlist/:listingId` — Save listing (duplicate returns `409`)
- `DELETE /api/wishlist/:listingId` — Unsave listing
- `POST /api/reports` — Report a listing

### Admin
- `GET /api/admin/stats` — Summary metrics and category breakdown
- `GET /api/admin/listings` — View all listings
- `DELETE /api/admin/listings/:id` — Delete inappropriate listing
- `GET /api/admin/users` — View registered users
- `GET /api/admin/reports` — View submitted reports
- `PATCH /api/admin/reports/:id/dismiss` — Dismiss a report

## Test Credentials (Development Seed Only)

- **Admin**: `admin@campus.edu` / `admin123`
- **Student 1**: `aarav.sharma@campus.edu` / `student123`
- **Student 2**: `priya.nair@campus.edu` / `student123`

## Screenshots

- *Homepage (Light & Dark Mode)*: Add screenshot after running locally.
- *Listing Details & Seller Summary*: Add screenshot after running locally.
- *Saved Listings & Admin Dashboard*: Add screenshot after running locally.

## Future Enhancements

- In-app real-time buyer-seller messaging
- University domain email OTP verification
- Paginated infinite scroll for large catalogs

## Author

Built as a B.Tech Artificial Intelligence & Data Science college project.
