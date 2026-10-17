import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import jwt from "jsonwebtoken";
import { dispatch } from "./server/api.js";
import { appRouter } from "./server/platform/routes.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));

app.post("/api/auth/token", (req, res) => {
  if (process.env.NODE_ENV === "production") {
    res.status(404).json({ error: "Not found" });
    return;
  }
  const role = String(req.body?.role || "admin");
  const token = jwt.sign(
    { sub: String(req.body?.sub || "dev-user"), role },
    process.env.JWT_SECRET || "dev-secret",
    { expiresIn: "12h" }
  );
  res.json({ token, role });
});

app.use("/api", appRouter);

app.use("/api", async (req, res) => {
  try {
    const result = await dispatch(req.method, req.originalUrl, req.body || {});
    res.status(result.status || 200).json(result.body);
  } catch (error) {
    res.status(error.status || 500).json({ ok: false, error: error.message });
  }
});

app.use((error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  res.status(400).json({ error: error.message });
});

const indexHtml = path.join(__dirname, "dist", "index.html");
if (fs.existsSync(indexHtml)) {
  app.use(express.static(path.join(__dirname, "dist")));
  app.get("*", (_req, res) => {
    res.sendFile(indexHtml);
  });
}

app.listen(port, () => {
  console.log(`API running at http://localhost:${port}`);
});
