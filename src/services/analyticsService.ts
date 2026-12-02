import { sql, eq, and, gte, lt, desc } from "drizzle-orm";
import { db } from "../config/db/index.js";
import { orders, orderItems, products } from "../config/db/schema.js";

export async function getKpiSummary(days: number, region?: string) {
  const now = new Date();
  const currentStart = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  const previousStart = new Date(
    currentStart.getTime() - days * 24 * 60 * 60 * 1000,
  );

  const buildConditions = (start: Date, end: Date) => {
    const conds = [
      eq(orders.status, "COMPLETED"),
      gte(orders.createdAt, start),
      lt(orders.createdAt, end),
    ];
    if (region && region !== "ALL") {
      conds.push(eq(orders.region, region));
    }
    return and(...conds);
  };

  const queryPeriod = async (start: Date, end: Date) => {
    const [res] = await db
      .select({
        revenueCents: sql<number>`COALESCE(SUM(${orderItems.unitPriceCents} * ${orderItems.quantity}),0)::int`,
        costCents: sql<number>`COALESCE(SUM(${orderItems.costPriceCents} * ${orderItems.quantity}),0)::int`,
        orderCount: sql<number>`COUNT(DISTINCT ${orders.id})::int`,
      })
      .from(orders)
      .innerJoin(orderItems, eq(orders.id, orderItems.orderId))
      .where(buildConditions(start, end));

    return res;
  };

  const [current, previous] = await Promise.all([
    await queryPeriod(currentStart, now),
    queryPeriod(previousStart, currentStart),
  ]);

  const grossProfitCents = current.revenueCents - current.costCents;

  const marginPct =
    current.revenueCents > 0
      ? Number(((grossProfitCents / current.revenueCents) * 100).toFixed(2))
      : 0;

  const aovCents =
    current.orderCount > 0
      ? Math.round(current.revenueCents / current.orderCount)
      : 0;

  const revenueGrowthPct =
    previous.revenueCents > 0
      ? Number(
          (
            ((current.revenueCents - previous.revenueCents) /
              previous.revenueCents) *
            100
          ).toFixed(2),
        )
      : 0;

  return {
    periodDays: days,
    region: region || "ALL",
    currency: "ZAR",
    kpis: {
      totalRevenue: Number((current.revenueCents / 100).toFixed(2)),
      grossProfit: Number((grossProfitCents / 100).toFixed(2)),
      profitMarginPct: marginPct,
      totalOrders: current.orderCount,
      averageOrderValue: Number((aovCents / 100).toFixed(2)),
      revenueGrowthPct,
    },
  };
}

// export async function getRevenueTrend(
//   days: number,
//   interval: "day" | "week" | "month",
//   region?: string,
// ) {
//   const start = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
//   const conds = [eq(orders.status, "COMPLETED"), gte(orders.createdAt, start)];
//   if (region && region !== "ALL") {
//     conds.push(eq(orders.region, region));
//   }

//   const bucket = sql`DATE_TRUNC(${interval},${orders.createdAt})`;
//   const rows = await db
//     .select({
//       period: sql<string>`TO_CHAR(${bucket}, 'YYYY-MM-DD')`,
//       revenueCents: sql<number>`COALESCE(SUM(${orders.totalAmountCents}))`,
//       costCents: sql<number>`COALESCE(SUM(${orderItems.costPriceCents} * ${orderItems.quantity}),0)::int`,
//       ordersCount: sql<number>`COUNT(${orders.id})::int`,
//     })
//     .from(orders)
//     .innerJoin(orderItems, eq(orders.id, orderItems.orderId))
//     .where(and(...conds))
//     .groupBy(bucket)
//     .orderBy(bucket);

//   return rows.map((r) => ({
//     date: r.period,
//     revenue: Number((r.revenueCents / 100).toFixed(2)),
//     profit: Number(((r.revenueCents - r.costCents) / 100).toFixed(2)),
//     orders: r.ordersCount,
//   }));
// }

export async function getRevenueTrend(
  days: number,
  interval: "day" | "week" | "month",
  region?: string,
) {
  const start = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const conds = [eq(orders.status, "COMPLETED"), gte(orders.createdAt, start)];
  if (region && region !== "ALL") {
    conds.push(eq(orders.region, region));
  }

  // Use sql.raw() since Zod already strictly validated interval to 'day' | 'week' | 'month'
  const bucket = sql`DATE_TRUNC('${sql.raw(interval)}', ${orders.createdAt})`;

  const rows = await db
    .select({
      period: sql<string>`TO_CHAR(${bucket}, 'YYYY-MM-DD')`,
      revenueCents: sql<number>`COALESCE(SUM(${orderItems.unitPriceCents} * ${orderItems.quantity}), 0)::int`,
      costCents: sql<number>`COALESCE(SUM(${orderItems.costPriceCents} * ${orderItems.quantity}), 0)::int`,
      ordersCount: sql<number>`COUNT(DISTINCT ${orders.id})::int`,
    })
    .from(orders)
    .innerJoin(orderItems, eq(orders.id, orderItems.orderId))
    .where(and(...conds))
    .groupBy(bucket)
    .orderBy(bucket);

  return rows.map((r) => ({
    date: r.period,
    revenue: Number((r.revenueCents / 100).toFixed(2)),
    profit: Number(((r.revenueCents - r.costCents) / 100).toFixed(2)),
    orders: r.ordersCount,
  }));
}

export async function getTopProducts(days: number, region?: string) {
  const start = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const conds = [eq(orders.status, "COMPLETED"), gte(orders.createdAt, start)];
  if (region && region !== "ALL") {
    conds.push(eq(orders.region, region));
  }

  const rows = await db
    .select({
      sku: products.sku,
      name: products.name,
      category: products.category,
      unitsSold: sql<number>`SUM(${orderItems.quantity})::int`,
      revenueCents: sql<number>`SUM(${orderItems.unitPriceCents} * ${orderItems.quantity})::int`,
    })
    .from(orderItems)
    .innerJoin(orders, eq(orderItems.orderId, orders.id))
    .innerJoin(products, eq(orderItems.productId, products.id))
    .where(and(...conds))
    .groupBy(products.id, products.sku, products.name, products.category)
    .orderBy(
      desc(sql`SUM(${orderItems.unitPriceCents} * ${orderItems.quantity})`),
    )
    .limit(5);

  return rows.map((r) => ({
    sku: r.sku,
    name: r.name,
    category: r.category,
    unitsSold: r.unitsSold,
    revenue: Number((r.revenueCents / 100).toFixed(2)),
  }));
}

export async function getRegionBreakdown(days: number) {
  const start = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const rows = await db
    .select({
      region: orders.region,
      revenueCents: sql<number>`COALESCE(SUM(${orders.totalAmountCents}), 0)::int`,
      ordersCount: sql<number>`COUNT(${orders.id})::int`,
    })
    .from(orders)
    .where(and(eq(orders.status, "COMPLETED"), gte(orders.createdAt, start)))
    .groupBy(orders.region)
    .orderBy(desc(sql`SUM(${orders.totalAmountCents})`));

  return rows.map((r) => ({
    region: r.region,
    revenue: Number((r.revenueCents / 100).toFixed(2)),
    orders: r.ordersCount,
  }));
}
