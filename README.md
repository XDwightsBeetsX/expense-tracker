# Expense tracker

A learning project built with React, TypeScript, Vite, Node.js, Express, and Supabase Postgres. Users sign in with a username and password; the server associates them with a company and returns that company's expenses.

## Get started

Follow [QUICKSTART.md](./QUICKSTART.md) to configure the local environment, start the app, and troubleshoot common setup issues.

## Database

The app queries the uppercase table and column names in the supplied schema. See [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) for the Mermaid diagram, relationships, and RLS notes.

On the first successful login, a plain-text password is upgraded to a bcrypt hash. A user with no `COMPANY_ID` is linked to the company only when exactly one company exists.

## Security notes

- Keep the Supabase secret key in the ignored local `.env`; the Node server uses it, never the frontend.
- The current `COMPANIES` and `EXPENSES` RLS policies allow public reads. Use fake data until you replace them with company-scoped policies.
- This learning app does not create persistent login sessions or rate-limit sign-in attempts. Add real sessions, rate limiting, and HTTPS before production use.
- Make `USERS.USERNAME` unique to ensure sign-in matches one account.

## Project structure

```text
.
├── .env                         Local settings and keys (ignored by Git)
├── .env.example                 Safe environment-variable template
├── .gitignore                   Project-specific Git exclusions
├── DATABASE_SCHEMA.md           Mermaid database diagram and notes
├── QUICKSTART.md                Setup and run instructions
├── README.md                    Project overview and file map
├── index.html                   Vite HTML entry point
├── package.json                 Dependencies and npm scripts
├── package-lock.json            Locked dependency versions
├── tsconfig.json                TypeScript project references
├── tsconfig.app.json            Frontend TypeScript settings
├── tsconfig.server.json         API TypeScript settings
├── vite.config.ts               Vite configuration and API proxy
├── server/
│   └── index.ts                 Express API and Supabase queries
├── src/
│   ├── App.tsx                  Login and expense dashboard UI
│   ├── main.tsx                 React application entry point
│   └── styles.css               App styling
├── node_modules/                Installed dependencies (generated, ignored)
├── dist/                        Production frontend build (generated, ignored)
└── dist-server/                 Compiled API build (generated, ignored)
```
