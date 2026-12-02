import { interval } from "drizzle-orm/pg-core";
import { Request, Response, NextFunction } from "express";
import { z } from "zod";

export const metricsFilterSchema = z.object({
  days: z.coerce.number().int().min(1).max(365).default(30),
  region: z.string().optional(),
  interval: z.enum(["day", "week", "month"]).default("day"),
});

export const validateMetricsQuery = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const result = metricsFilterSchema.safeParse(req.query);
  if (!result.success) {
    return res.status(400).json({
      error: "Invalid filter parameter",
      detail: z.flattenError(result.error).fieldErrors,
    });
  }
  res.locals.filters = result.data;
  next();
};
