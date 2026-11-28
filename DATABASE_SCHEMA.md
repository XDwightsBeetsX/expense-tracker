# Database schema

```mermaid
erDiagram
    COMPANIES o|--o{ USERS : "COMPANY_ID (nullable)"
    COMPANIES ||--o{ EXPENSES : "COMPANY_ID"

    USERS {
        uuid ID PK
        varchar USERNAME "NOT NULL"
        varchar PASSWORD "nullable"
        uuid COMPANY_ID FK "nullable"
    }

    COMPANIES {
        uuid ID PK
        text NAME "NOT NULL"
        timestamptz CREATED_DATE "NOT NULL, default now()"
    }

    EXPENSES {
        uuid ID PK
        uuid COMPANY_ID FK "NOT NULL"
        text DESCRIPTION "NOT NULL"
        numeric AMOUNT "NOT NULL, check >= 0"
        text CATEGORY "NOT NULL"
        date SPENT_ON_DATE "NOT NULL"
        timestamptz CREATED_DATE "NOT NULL, default now()"
    }
```

## Relationships and access

- `USERS.COMPANY_ID` references `COMPANIES.ID` and is nullable.
- `EXPENSES.COMPANY_ID` references `COMPANIES.ID` and is required.
- `USERS.USERNAME` is not declared unique in the supplied schema. The app expects one matching username; make it unique if multiple users will be added.
- The supplied RLS policies allow `SELECT` on `COMPANIES` and `EXPENSES` for `anon` and `authenticated` with `USING (true)`. No `USERS` policy was included.

The app's Supabase queries use the uppercase table and column names from your database. PostgreSQL folds unquoted SQL identifiers to lowercase; if you create these tables from an unquoted SQL script, verify the names in Supabase and adjust the API queries to match.
