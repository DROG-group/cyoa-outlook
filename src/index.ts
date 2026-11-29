import express from "express";
import { config } from "./config.js";
import { actionRouter } from "./routes/action.js";
import { startRouter } from "./routes/start.js";

const app = express();

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api", actionRouter);
app.use("/api", startRouter);

// Express 5 hands listen errors (e.g. EADDRINUSE) to the callback instead of throwing.
app.listen(config.port, (error) => {
  if (error) throw error;
  console.log(`cyoa-outlook listening on port ${config.port}`);
});

export { app };
