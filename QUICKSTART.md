# Quickstart

Use this page to get the app running again. See [README.md](./README.md) for the project overview and [DATABASE_SCHEMA.md](./documents/DATABASE_SCHEMA.md) for the database diagram.

## 1. Install dependencies

Use Node.js 20 or newer and npm:

```powershell
npm install
```

## 2. Configure Supabase

The Node API reads `.env` from the project root. If you don't already have one:

```powershell
Copy-Item .env.example .env
```

Edit `.env` and set:

```dotenv
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SECRET_KEY=your-rotated-supabase-secret-key
PORT=3001
```

Use the project URL root only—do not append `/rest/v1/`. The API uses the secret key server-side to look up users; never put it in React code or commit it. The publishable key is not needed by this version of the API.

The tables should already exist in Supabase. Names and columns must match the uppercase schema documented in [DATABASE_SCHEMA.md](./documents/DATABASE_SCHEMA.md).

## 3. Start the app

```powershell
npm run dev
```

Open the Vite URL printed in the terminal, usually `http://localhost:5173`. Sign in with an existing row from `USERS`.

The API health endpoint is `http://localhost:3001/api/health`. It should return `status: "ok"` and `supabaseConfigured: true`.

## Troubleshooting

- **Supabase is not configured:** Confirm `.env` (not `.env.example`) is in the project root, its variable names are exact, and restart `npm run dev` after changing it.
- **Invalid username or password:** Confirm there is exactly one matching `USERS.USERNAME` row with a non-null `PASSWORD`.
- **Could not load a table or column:** Check the exact uppercase names and RLS setup in Supabase. See [DATABASE_SCHEMA.md](./documents/DATABASE_SCHEMA.md).
- **Port 3001 is already in use:** Stop the other app process, then restart `npm run dev`.

## Build and run

```powershell
npm run build
npm start
```

This serves the production build on port 3001. Existing plain-text passwords are replaced with bcrypt hashes after a successful sign-in. Use fake data only: the current company and expense policies allow public reads. Login sessions are kept in server memory, expire after eight hours, and are lost when the server restarts. Sign-in attempts are not rate-limited.
