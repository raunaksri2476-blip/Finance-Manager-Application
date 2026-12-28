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
| `DATA_ENCRYPTION_KEY` | Recommended, at least 32 random characters. Encrypts the keys of two-step login. Without it the API uses a random key that it keeps in the database. Never change it once it is set. |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | Optional. Sends all emails from a Gmail account, without a domain: codes at sign-up and login, password reset, email confirmation and security notices. The password is a [Google app password](https://myaccount.google.com/apppasswords), not the one for the account. |
| `RESEND_API_KEY`, `EMAIL_FROM` | Optional. The same through Resend, for a site with its own domain. Used instead of Gmail when both are set. `EMAIL_FROM` must use a domain that is verified in Resend, such as `VYNQRO <no-reply@your-domain.com>`. |
| `ADMIN_USER_IDS` | Optional. Who may open the Users page: the `_id` of each admin from the `users` collection, comma separated. Without it nobody can. |
| `APP_URL` | Optional. The public address, if you use your own domain. |

Preview releases use the separate database `vynqro_preview`, so tests never touch real data. Without a database the landing page works and sign-in says that the service is not available.

## How it works

- **Balances** change together with their transaction in one database transaction, so they cannot drift apart. This needs a replica set, which Atlas always is.
- **Dates** are calendar days without a time zone. The browser sends its own "today", so months and budgets follow the user's calendar.
- **Goals** track progress only. Contributions do not move money between accounts.

## Security

| Area | What protects it |
| --- | --- |
| Sessions | A random token in an `httpOnly`, `Secure`, `SameSite=Strict`, `__Host-` cookie; the database holds only its hash. Tokens are replaced every 15 minutes, and a replaced token that turns up again ends the session. A session ends after a day without use, after a week, at log out, and when the password, email or two-step login changes. |
| Login | bcrypt (cost 12), no common passwords, 6-digit codes by email for confirmed addresses once email is set up, or authenticator codes with recovery codes. An email code works once, for 10 minutes, and only in the browser that asked for it. If the email provider fails, the password alone signs in, so an outage locks nobody out; authenticator codes are always required. 10 tries per address and 50 per account and hour, counted in the database for all server instances, with the same answer for unknown emails. |
| Data of other users | Every query names its owner. `utils/tenant.js` makes a query without one fail. |
| Users page | Only for the ids in `ADMIN_USER_IDS`, checked by the server on every request. Others get the answer for an address that does not exist. It shows names, emails, joining dates and last logins, never finances, and the requests from the Book a Demo form. |
| Book a Demo form | Open to visitors, so it has the same origin, JSON and schema checks as everything else, 10 tries per address and hour, and 300 requests a day in total. |
| Requests | JSON only, checked by a schema that drops unknown fields; no MongoDB operators; changes need this site's `Origin`. |
| Money | Balances change in one database transaction. Repeated submissions carry an `Idempotency-Key` and are saved once. |
| Previews | Use the database `vynqro_preview`, never the real one. |

`npm test` in `backend/` runs the attack tests in `test/security.test.js` and `test/login.test.js` on a throwaway database.
