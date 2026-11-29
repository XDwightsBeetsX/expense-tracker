import express from "express";
import path from "node:path";
import authRouter from "./routes/auth";
import expensesRouter from "./routes/expenses";
import { supabase } from "./supabase";

const app = express();
const port = Number(process.env.PORT ?? 3001);

app.use(express.json({ limit: "10kb" }));

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok", supabaseConfigured: Boolean(supabase) });
});

app.use("/api", authRouter);
app.use("/api", expensesRouter);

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
