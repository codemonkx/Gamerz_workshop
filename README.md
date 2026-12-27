# GAMERZWORKSHOP

**GAMERZWORKSHOP** is an architectural custom PC studio, hardware store, and gaming arena web platform based in Gaya, Bihar. It combines a studio showcase homepage with an interactive custom PC configurator, curated prebuilds, an e-commerce component store, online gaming centre seat booking, and a password-protected admin dashboard.

---

## Features & Pages

- **Homepage (`/`):** 5-section interactive showcase with scroll-linked animations:
  - Studio Hero with full-bleed parallax panorama and clickable hardware hotspots
  - Flagship Lineup switcher (`STUDIO SILENCE`, `APEX 4K ULTRA`, `MONOLITH AI`, `COMPACT SFF`)
  - Internal Architecture with scroll-linked red `X-RAY` laser wipe (`pc-apex.png` → `pc-exploded.png`) and interactive thermal zone markers
  - Signature Prebuilds 4-card grid with category filters
  - Workshop Telemetry Lab with interactive workload toggles (`4K Gaming`, `AI Render`, `Idle / Studio`) and live SVG thermal curves
- **Custom PC Configurator (`/configurator`):** Searchable parts catalog powered by `/api/parts`, custom part links, downloadable PDF build manifest (`jspdf`), and WhatsApp quote export.
- **Signature Prebuilds (`/prebuilds` & `/prebuilds/[slug]`):** Filterable catalog and detailed product pages with interactive specs, X-Ray reveal, and benchmark data.
- **Component Store (`/store`):** 17 hardware & peripheral categories, partner brand filtering, search, INR pricing, slide-out cart drawer, PAN India pincode check, and checkout/WhatsApp ordering.
- **Gaming Centre (`/gaming-centre`):** Zone showcase (Standard / Pro 360Hz / Bootcamp) and interactive pre-booking widget with custom calendar date picker and double-booking prevention.
- **Additional Pages:** `/brands`, `/process`, `/gallery`, `/benchmarks`, `/support`, and `/about`.
- **Admin Dashboard (`/admin`):** Password-protected management console (session cookie auth) for Overview KPIs, Products, Orders, and Gaming Centre Bookings.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework & Language** | Next.js `^16.0.0` (App Router, Turbopack), React `^19.0.0`, TypeScript `^5.7.0` |
| **Styling & Icons** | Tailwind CSS `^4.0.0`, `@tailwindcss/postcss`, `clsx`, `lucide-react` |
| **Typography** | `Syne` (display), `Inter` (UI & body), `JetBrains Mono` (specs & telemetry) |
| **Animation & Scrolling** | `framer-motion` `^15.0.2`, `lenis` `^1.3.32`, `next-view-transitions` `^0.3.5` |
| **3D Graphics** | `three` `^0.173.0`, `@react-three/fiber` `^9.0.0`, `@react-three/drei` `^10.0.0` |
| **Forms, Dates & Validation** | `zod` `^4.6.7`, `react-day-picker` `^10.0.3`, `date-fns` `^4.4.0` |
| **PDF Generation** | `jspdf` `^4.2.1`, `jspdf-autotable` `^5.0.9` |
| **Database** | Local PostgreSQL via `pg` `^8.23.1` (`db/schema.sql`, `db/seed.ts`) |

---

## Running Locally

### Prerequisites
- **Node.js** 18+ (LTS recommended) and `npm`
- **PostgreSQL** (optional for browsing static pages, required for `/admin`, live orders, and gaming centre bookings)

### 1. Clone the Repository
```bash
git clone https://github.com/codemonkx/Gamerz_workshop.git
cd Gamerz_workshop
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env.local` and update the values with your local credentials:

```bash
cp .env.example .env.local
```

Variables in `.env.example`:
- `DATABASE_URL` — Local PostgreSQL connection string (e.g., `postgresql://postgres:password@localhost:5432/gamerzworkshop`)
- `NEXT_PUBLIC_RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` — Razorpay checkout keys
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` — Credentials and signing secret for `/admin/login`

### 4. Set Up the Local Database (Optional)
Create the `gamerzworkshop` database in PostgreSQL, apply the schema, and seed the catalog:

```bash
createdb gamerzworkshop
psql "$DATABASE_URL" -f db/schema.sql
npm run db:seed
```

### 5. Start the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Useful Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Next.js development server (`localhost:3000`) |
| `npm run build` | Build the production bundle |
| `npm run start` | Start the production server |
| `npm run lint` | Run TypeScript type-checking (`tsc --noEmit`) |
| `npm run db:seed` | Seed the local PostgreSQL database (`db/seed.ts`) |
| `npm run frames:extract` | Extract static `.webp` frames from `pc-explode.mp4` via `ffmpeg` |
