# RIDE SYNC — Share Rides, Share Fuel, Travel Together

A full-stack ride-sharing web app **for Pakistan** (RIDE SYNC): PKR pricing, local cities (Karachi, Lahore, Islamabad, Motorway-friendly copy), Urdu taglines, and a PostgreSQL (**Neon**) database.

## Features (working in this repo)

- **Authentication** — Email + password (NextAuth.js, credentials) with bcrypt-hashed passwords in Postgres  
- **Ride board** — Search by from / to / date; browse active rides from the database  
- **Post & manage rides** — Drivers publish route, date, time, seats, vehicle, notes; edit or delete  
- **Requests** — Passengers request a seat; drivers **accept / reject**; seats decrement on accept  
- **Chat** — In-app messaging between users (linked to a ride when opened from a card)  
- **Profiles** — Phone + vehicle fields; ratings stored for future reviews  
- **Public browsing** — Anyone can open `/dashboard` and search; sign in to post, request, or chat  
- **Marketing pages** — Home, features, pricing, safety, help, about, contact, careers, terms, privacy  

## Tech stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS  
- **Auth**: NextAuth.js (JWT sessions)  
- **Database**: PostgreSQL via **Prisma ORM** (Neon-compatible connection string)  
- **Forms / UX**: React Hook Form, React Hot Toast  

## Getting started

### Prerequisites

- Node.js 18+  
- A Neon (or any Postgres) database  

### Setup

1. **Clone and install**

   ```bash
   cd carpool-app
   npm install
   ```

2. **Environment**

   Copy `.env.example` to `.env.local` and fill in:

   - `DATABASE_URL` — Neon connection string (`sslmode=require` recommended)  
   - `NEXTAUTH_SECRET` — run `openssl rand -base64 32`  
   - `NEXTAUTH_URL` — `http://localhost:3000` locally, or your production URL  

3. **Database schema & demo data**

   ```bash
   npm run db:push    # Prisma: sync schema to Postgres (reads .env.local)
   npm run db:seed    # Optional: demo users + sample rides
   ```

4. **Dev server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000). Ride board: [http://localhost:3000/dashboard](http://localhost:3000/dashboard).

### Demo accounts (after `npm run db:seed`)

| Email                 | Password   |
|-----------------------|------------|
| `driver.demo@ridesync.app` | `Demo12345` |
| `sana.demo@ridesync.app`   | `Demo12345` |
| `passenger.demo@ridesync.app` | `Demo12345` |

## Deploy (e.g. Vercel — “go live”)

1. Push the repo to GitHub and import the project in [Vercel](https://vercel.com).  
2. **Environment variables** in the Vercel project:

   - `DATABASE_URL` — same Neon string (pooler URL is fine)  
   - `NEXTAUTH_SECRET` — strong random string  
   - `NEXTAUTH_URL` — `https://your-domain.vercel.app` (exact production URL)  

3. Build command: `npm run build` (already runs `prisma generate`).  
4. After first deploy, run migrations/schema on production DB (from your machine with prod `DATABASE_URL`):

   ```bash
   npm run db:push
   ```

   Or use `prisma migrate` for versioned migrations in larger teams.

## Project layout

```
app/                 # Routes & UI (App Router)
app/api/             # REST-style API (rides, auth, messages, profile)
components/          # Shared client components (e.g. SessionProvider)
lib/                 # Prisma client, auth config, password helpers, PKR formatting
prisma/              # schema.prisma + seed
types/               # NextAuth type extensions
```

## Security notes

- Never commit `.env.local` or real database passwords.  
- If a connection string was shared in chat or tickets, **rotate the Neon password** and update `DATABASE_URL`.  
- This app is a solid MVP; for production hardening, add rate limiting, email verification, and HTTPS-only cookies review.

## License

MIT

---

**Happy travels with RIDE SYNC — safar sath, kharcha aadha.**
