# VYNQRO

Personal finance app: accounts, transactions, budgets, savings goals and reports, with a public landing page.

| Folder | What it is |
| --- | --- |
| `frontend/` | React 18, TypeScript, Vite, Tailwind, Framer Motion. The landing page is in `src/pages/LandingPage.tsx` and `src/components/Landing`. The signed-in app is in `src/app`. |
| `backend/` | Express API with MongoDB (Mongoose). Every record belongs to one user. |
| `vercel.json` | Deploys both as one site. `/api/*` goes to the backend. |

The other files at the top level (`src/`, `android/`, `supabase-*.sql`, `test_*.py`, `mybudget.html`) belong to an earlier version and are not part of the deployed site.

## Run it locally

You need Node.js 20 or newer. In two terminals:

```bash
cd backend
npm install
npm run dev
```

```bash
cd frontend
npm install
npm run dev -- --port 5173
```

Open http://localhost:5173/ and create an account. No configuration is needed: without `MONGODB_URI` the API downloads and starts a local MongoDB once, and keeps its data in `backend/data/`.

For a demonstration, `npm run demo` in `backend/` creates a separate demo user with a year of sample activity and prints its login. It only works against a local server.

## Tests

```bash
cd backend && npm test        # API, security and calculations
cd frontend && npm run build  # type check and production build
```

## Deploy to Vercel

1. In the Vercel project, open Storage, choose MongoDB Atlas and create a free cluster in the Mumbai region (`bom1`, where the API runs). Connect it to this project for Production and Preview. This sets `MONGODB_URI`.
2. Redeploy, because a running release does not see new variables.
3. Open `/api/health`. It answers `{"status":"ok","database":"connected"}` when everything is in place.

| Variable | |
| --- | --- |
| `MONGODB_URI` | Required. An existing MongoDB replica set works too. |
| `JWT_SECRET` | Optional, at least 32 characters. Without it the API creates a random key and keeps it in the database. |
| `RESEND_API_KEY`, `EMAIL_FROM` | Optional. Needed for "Forgot your password?" emails. |
| `APP_URL` | Optional. The public address, if you use your own domain. |

Preview releases use the separate database `vynqro_preview`, so tests never touch real data. Without a database the landing page works and sign-in says that the service is not available.

## How it works

- **Sign-in** uses an `httpOnly` cookie. Passwords are hashed with bcrypt. Changing a password signs out other devices.
- **Balances** change together with their transaction in one database transaction, so they cannot drift apart. This needs a replica set, which Atlas always is.
- **Dates** are calendar days without a time zone. The browser sends its own "today", so months and budgets follow the user's calendar.
- **Goals** track progress only. Contributions do not move money between accounts.
