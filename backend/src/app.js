import express from "express";
import cors from "cors";
import linksRouter from "./routes/links.js";
import { redirect } from "./controllers/linksController.js";

const app = express();

app.use(cors());
app.use(express.json());

// Healthcheck
app.get("/healthz", (req, res) => {
  res.json({ ok: true, version: "1.0" });
});

// API routes
app.use("/api/links", linksRouter);

// Redirect endpoint
app.get("/:code", redirect);

export default app;
