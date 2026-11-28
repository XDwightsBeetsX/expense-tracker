import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import express from "express";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const app = express();
const port = Number(process.env.PORT ?? 3001);
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;
const supabase =
  supabaseUrl && supabaseSecretKey
    ? createClient(supabaseUrl, supabaseSecretKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : null;

app.use(express.json({ limit: "10kb" }));

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok", supabaseConfigured: Boolean(supabase) });
});

app.post("/api/login", async (request, response) => {
  if (!supabase) {
    response.status(503).json({
      error: "Supabase is not configured. Add SUPABASE_URL and SUPABASE_SECRET_KEY to .env.",
    });
    return;
  }

  const { username, password } = request.body ?? {};
  if (typeof username !== "string" || typeof password !== "string" || !username || !password) {
    response.status(400).json({ error: "Enter a username and password." });
    return;
  }

  try {
    const { data: users, error: userError } = await supabase
      .from("USERS")
      .select("ID, PASSWORD, COMPANY_ID")
      .eq("USERNAME", username)
      .limit(2);

    if (userError) {
      console.error("Could not look up user:", userError.message);
      response.status(502).json({ error: "Could not check the account. Verify the USERS table setup." });
      return;
    }

    if (!users || users.length !== 1) {
      response.status(401).json({ error: "Invalid username or password." });
      return;
    }

    const user = users[0];
    if (typeof user.PASSWORD !== "string") {
      response.status(401).json({ error: "Invalid username or password." });
      return;
    }

    const hasPasswordHash = /^\$2[aby]\$\d{2}\$/.test(user.PASSWORD);
    const validPassword = hasPasswordHash
      ? await bcrypt.compare(password, user.PASSWORD)
      : password === user.PASSWORD;

    if (!validPassword) {
      response.status(401).json({ error: "Invalid username or password." });
      return;
    }

    if (!hasPasswordHash) {
      const passwordHash = await bcrypt.hash(password, 12);
      const { error: updatePasswordError } = await supabase
        .from("USERS")
        .update({ PASSWORD: passwordHash })
        .eq("ID", user.ID);

      if (updatePasswordError) {
        console.error("Could not upgrade password hash:", updatePasswordError.message);
        response.status(502).json({ error: "Could not securely update the account password." });
        return;
      }
    }

    let company: { ID: string; NAME: string } | null = null;

    if (user.COMPANY_ID) {
      const { data, error: companyError } = await supabase
        .from("COMPANIES")
        .select("ID, NAME")
        .eq("ID", user.COMPANY_ID)
        .maybeSingle();

      if (companyError) {
        console.error("Could not load linked company:", companyError.message);
        response.status(502).json({ error: "Could not load the company." });
        return;
      }
      company = data;
    } else {
      const { data: companies, error: companiesError } = await supabase
        .from("COMPANIES")
        .select("ID, NAME")
        .order("CREATED_DATE", { ascending: true })
        .limit(2);

      if (companiesError) {
        console.error("Could not load company:", companiesError.message);
        response.status(502).json({ error: "Could not load the company." });
        return;
      }

      if (!companies?.length) {
        response.status(404).json({ error: "No company exists in the COMPANIES table." });
        return;
      }
      if (companies.length !== 1) {
        response.status(409).json({
          error: "This user has no company linked. Set USERS.COMPANY_ID before signing in.",
        });
        return;
      }

      company = companies[0];
      const { error: linkError } = await supabase
        .from("USERS")
        .update({ COMPANY_ID: company.ID })
        .eq("ID", user.ID);

      if (linkError) {
        console.error("Could not link user to company:", linkError.message);
        response.status(502).json({ error: "Could not associate the user with the company." });
        return;
      }
    }

    if (!company) {
      response.status(404).json({ error: "The user's company could not be found." });
      return;
    }

    const { data: expenses, error: expensesError } = await supabase
      .from("EXPENSES")
      .select("ID, DESCRIPTION, AMOUNT, CATEGORY, SPENT_ON_DATE")
      .eq("COMPANY_ID", company.ID)
      .order("SPENT_ON_DATE", { ascending: false });

    if (expensesError) {
      console.error("Could not load expenses:", expensesError.message);
      response.status(502).json({ error: "Could not load company expenses." });
      return;
    }

    response.json({
      company: { id: company.ID, name: company.NAME },
      expenses: expenses.map((expense) => ({
        id: expense.ID,
        description: expense.DESCRIPTION,
        amount: expense.AMOUNT,
        category: expense.CATEGORY,
        spent_on: expense.SPENT_ON_DATE,
      })),
    });
  } catch (error) {
    console.error("Login request failed:", error);
    response.status(500).json({ error: "Could not complete sign-in." });
  }
});

const staticDirectory = path.resolve(process.cwd(), "dist");
app.use(express.static(staticDirectory));
app.get("*", (_request, response, next) => {
  response.sendFile(path.join(staticDirectory, "index.html"), (error) => {
    if (error) next();
  });
});

app.listen(port, () => {
  console.log(`Expense tracker API listening on http://localhost:${port}`);
});
