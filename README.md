# Ritman Ecom Analytics (Frontend)

Simple React + Vite frontend for Ritman Ecom Analytics — a SaaS product for Amazon sellers.

## Tech stack
- Frontend: React + Vite
- Styling: Tailwind CSS
- Auth / API: Spring Boot backend (JWT)
- Dev / Deploy: Local dev with Vite; production deploys (frontend) planned for Vercel and backend for Railway

## Quick start (local)
1. Install dependencies

```bash
npm install
```

2. Run dev server

```bash
npm run dev
```

3. Build for production

```bash
npm run build
```

## Environment
- The frontend reads `VITE_API_BASE_URL` for the backend API URL. When unset the app defaults to `http://localhost:8080` (local-only).

## Project structure (key files)
- `src/main.jsx` – React entry point that mounts the app.
- `src/App.jsx` – Router setup and route definitions.
- `src/pages/` – Route pages (marketing + auth + dashboard):
    - `Home.jsx` – Landing page (hero, features, preview, CTAs).
    - `Services.jsx` – Marketing/services listing.
    - `Pricing.jsx` – Pricing plans.
    - `About.jsx` – Company / mission page.
    - `Contact.jsx` – Contact form and details.
    - `Login.jsx` – Login form & backend health check; stores JWT on success.
    - `Register.jsx` – User registration form.
    - `Dashboard.jsx` – Authenticated workspace: upload reports, SKU costs, generate profit report.
    - `DetailedProfitReport.jsx` – Report rendering used by the dashboard.
- `src/components/` – Reusable UI components:
    - `Navbar.jsx` – Public site navigation used on marketing pages.
    - `DashboardNavbar.jsx` – Navbar for authenticated dashboard pages.
    - `ProtectedRoute.jsx` – Route guard; redirects to `/login` when token missing.
    - `FeatureCard.jsx`, `SectionHeading.jsx`, `DashboardSection.jsx` – small UI helpers.
- `src/api/` – API helpers:
    - `auth.js` – Axios auth client and helper functions (`login`, `register`, `checkHealth`).
    - `axios.js` – Central axios instance that attaches JWT and logs requests.
- `src/utils/auth.js` – LocalStorage token helpers: `setToken`, `getToken`, `isLoggedIn`, `logout`.

## Notes & next steps
- The app currently defaults to `http://localhost:8080` for the backend to ensure local-only testing.
- If you want, I can:
    - Generate a short `CONTRIBUTING.md` with dev workflow,
    - Run an automated unused-file scan and produce a report,
    - Or annotate specific files with inline comments explaining functions and props.
