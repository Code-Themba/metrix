import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import metricsRoutes from "./routes/metricsRoutes.js";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, "../public")));

app.use("/api/v1/metrics", metricsRoutes);

app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({
    error: err.cause?.message || err.message || "Internal Server Error",
  });
});

app.listen(PORT, () => {
  console.log(`Sales & KPI Dashboard running on http://localhost:${PORT}`);
});
