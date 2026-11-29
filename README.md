# Expense tracker

A learning project built with React, TypeScript, Vite, Node.js, Express, and Supabase Postgres. Users sign in with a username and password; the server associates them with a company and returns that company's expenses.

The dashboard supports searching descriptions, filtering multiple categories, sorting expense columns, exporting the current results, and creating, editing, and deleting expenses for the signed-in company's account.

## Get started

Follow [QUICKSTART.md](./QUICKSTART.md) to configure the local environment, start the app, and troubleshoot common setup issues.

## Database

The app queries the uppercase table and column names in the supplied schema. See [DATABASE_SCHEMA.md](./documents/DATABASE_SCHEMA.md) for the Mermaid diagram, relationships, and RLS notes.

On the first successful login, a plain-text password is upgraded to a bcrypt hash. A user with no `COMPANY_ID` is linked to the company only when exactly one company exists.

## Security notes

- Keep the Supabase secret key in the ignored local `.env`; the Node server uses it, never the frontend.
- The current `COMPANIES` and `EXPENSES` RLS policies allow public reads. Use fake data until you replace them with company-scoped policies.
- Expense writes use an HttpOnly, SameSite session cookie; the session is held in server memory and ends when the server restarts or after eight hours. Use a persistent session store, rate limiting, and HTTPS before production use.
- Make `USERS.USERNAME` unique to ensure sign-in matches one account.

The React entry component handles authentication and shared server data. Login and Overview are separate pages; Overview composes the account and expense modals. The Express entry point wires middleware and routes, while authentication, expense operations, sessions, and Supabase configuration live in separate modules.

## Project structure

```text
.
├── .env                         Local settings and keys (ignored by Git)
├── .env.example                 Safe environment-variable template
├── .gitignore                   Project-specific Git exclusions
├── QUICKSTART.md                Setup and run instructions
├── README.md                    Project overview and file map
├── documents/
│   ├── DATABASE_SCHEMA.md       Mermaid database diagram and notes
│   └── Create Expense.jpe       Expense modal reference image
├── index.html                   Vite HTML entry point
├── package.json                 Dependencies and npm scripts
├── package-lock.json            Locked dependency versions
├── tsconfig.json                TypeScript project references
├── tsconfig.app.json            Frontend TypeScript settings
├── tsconfig.server.json         API TypeScript settings
├── vite.config.ts               Vite configuration and API proxy
├── server/
│   ├── index.ts                 Express setup and route registration
│   ├── session.ts               In-memory session and cookie helpers
│   ├── supabase.ts              Server-only Supabase client configuration
│   └── routes/
│       ├── auth.ts              Login and logout endpoints
│       └── expenses.ts          Company-scoped expense endpoints
├── src/
│   ├── App.tsx                  Authentication and page selection
│   ├── components/
│   │   ├── AccountDetailsModal.tsx Account information dialog
│   │   └── ExpenseModal.tsx     Create and edit expense dialog
│   ├── pages/
│   │   ├── Login.tsx            Sign-in screen
│   │   └── Overview.tsx         Expense dashboard and related UI state
│   ├── utils/
│   │   └── expenses.ts          Formatting and CSV helpers
│   ├── types.ts                 Shared frontend data types
│   ├── main.tsx                 React application entry point
│   └── styles.scss              App styling
├── node_modules/                Installed dependencies (generated, ignored)
├── dist/                        Production frontend build (generated, ignored)
└── dist-server/                 Compiled API build (generated, ignored)
```
