import { NextFunction, Request, Response, Router } from "express";
import { validateMetricsQuery } from "../middleware/validate.js";
import {
  getKpiSummary,
  getRevenueTrend,
  getRegionBreakdown,
  getTopProducts,
} from "../services/analyticsService.js";

const router = Router();

router.get(
  "/summary",
  validateMetricsQuery,
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const { days, region } = res.locals.filters;
      const data = await getKpiSummary(days, region);
      res.json(data);
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  "/trend",
  validateMetricsQuery,
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const { days, interval, region } = res.locals.filters;
      const data = await getRevenueTrend(days, interval, region);
      res.json({ periodDays: days, interval, data });
    } catch (err) {
      next(err);
    }
  },
);
router.get(
  "/top-products",
  validateMetricsQuery,
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const { days, region } = res.locals.filters;
      const data = await getTopProducts(days, region);
      res.json({ periodDays: days, products: data });
    } catch (err) {
      next(err);
    }
  },
);
router.get(
  "/regions",
  validateMetricsQuery,
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const { days } = res.locals.filters;
      const data = await getRegionBreakdown(days);
      res.json({ periodDays: days, regions: data });
    } catch (err) {
      next(err);
    }
  },
);

export default router;
