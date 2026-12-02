# Sales & KPI Metrics Dashboard

A full-stack sales analytics and business intelligence platform built with **Node.js**, **Express**, **TypeScript**, **PostgreSQL**, and **Drizzle ORM**, paired with a responsive **Tailwind CSS** and **Chart.js** dashboard UI. Rather than loading raw records into memory, all financial aggregations, period-over-period growth rates, and time-series bucketings are executed directly in PostgreSQL.

![Dashboard Overview](./docs/screenshots/Screenshot%202026-12-02%20220657.png)

---

## Key Features

- **Database-Level SQL Aggregations:** Computes Total Revenue, Gross Profit, Profit Margin %, Completed Order Counts, and Average Order Value (AOV) inside PostgreSQL using parameterized `SUM()`, `COUNT(DISTINCT ...)`, and `DATE_TRUNC()` queries.
- **Period-over-Period Growth Tracking:** Automatically compares current metrics against the immediately preceding window of equal length (e.g., last 30 days vs. prior 30 days) to calculate percentage growth.
- **Dynamic Filtering & Time Bucketing:** Interactive UI and REST endpoints filter metrics across rolling date windows (`7`, `30`, `90`, or `180` days), South African sales regions (`Gauteng`, `Western Cape`, `KwaZulu-Natal`, `Eastern Cape`), and time intervals (`Daily`, `Weekly`, `Monthly`).
- **Integer-Cent Financial Precision:** Stores all unit prices, product costs, and order totals in integer cents (`unit_price_cents`, `cost_price_cents`, `total_amount_cents`) to eliminate floating-point rounding discrepancies, formatting cleanly to South African Rands (`ZAR`) at the API boundary.
- **High-Speed Batched Seeder:** Includes a relational database seeder (`src/db/seed.ts`) capable of generating 1,500+ orders and thousands of line items across a multi-category catalog in under a second.

---

## Visual Walkthrough

### Executive KPI Cards

Displays real-time headline performance indicators with automatic variance indicators against the prior period and refund exclusions:

![KPI Summary Strip](./docs/screenshots/Screenshot%202026-12-02%20220756.png)

|                               Total Revenue                               |                               Gross Profit                               |                               Completed Orders                               |
| :-----------------------------------------------------------------------: | :----------------------------------------------------------------------: | :--------------------------------------------------------------------------: |
| ![Total Revenue](./docs/screenshots/Screenshot%202026-12-02%20220807.png) | ![Gross Profit](./docs/screenshots/Screenshot%202026-12-02%20220817.png) | ![Completed Orders](./docs/screenshots/Screenshot%202026-12-02%20220825.png) |

---

### Time-Series & Comparative Analytics

1. **Dual-Axis Revenue vs. Order Volume:** Overlays a smooth revenue trend line (left Y-axis in ZAR) against completed order bars (right Y-axis) to distinguish volume-driven spikes from high-ticket sales.
2. **Revenue vs. Gross Profit Comparison:** Side-by-side grouped bar chart tracking top-line revenue against net product margin per time bucket.

|                     Revenue (Line) vs. Order Volume (Bar)                     |                      Revenue vs. Gross Profit Over Time                      |
| :---------------------------------------------------------------------------: | :--------------------------------------------------------------------------: |
| ![Combo Trend Chart](./docs/screenshots/Screenshot%202026-12-02%20220709.png) | ![Profit Bar Chart](./docs/screenshots/Screenshot%202026-12-02%20220716.png) |

---

### Product Leaderboard & Regional Distribution

Ranks top-performing SKUs by total revenue and units sold while breaking down regional market share across provinces:

![Top Products and Regional Breakdown](./docs/screenshots/Screenshot%202026-12-02%20220744.png)

|                                  Top Performing Products                                  |                                   Revenue by Region                                    |
| :---------------------------------------------------------------------------------------: | :------------------------------------------------------------------------------------: |
| ![Top Performing Products Table](./docs/screenshots/Screenshot%202026-12-02%20220731.png) | ![Revenue by Region Doughnut](./docs/screenshots/Screenshot%202026-12-02%20220737.png) |

---

## Tech Stack

- **Runtime & Language:** Node.js, TypeScript (ES Modules)
- **Web Framework:** Express.js
- **Database & ORM:** PostgreSQL, Drizzle ORM, `node-postgres` (`pg`)
- **Validation:** Zod (query coercion & schema validation)
- **Frontend Visualization:** HTML5, Tailwind CSS, Chart.js

---

## Project Structure

```text
metrix/
├── docs/
│   └── screenshots/          # Dashboard UI screenshots
├── drizzle/                  # Generated SQL migrations
├── public/
│   └── index.html            # Interactive Chart.js & Tailwind dashboard
├── src/
│   ├── db/
│   │   ├── index.ts          # PostgreSQL connection pool & Drizzle client
│   │   ├── schema.ts         # Relational schema (products, orders, order_items)
│   │   └── seed.ts           # Bulk historical data generator
│   ├── middleware/
│   │   └── validate.ts       # Zod query parameter validation
│   ├── routes/
│   │   └── metricsRoutes.ts  # REST API route definitions
│   ├── services/
│   │   └── analyticsService.ts # PostgreSQL aggregation & time-series queries
│   └── index.ts              # Express server & static asset hosting
├── drizzle.config.ts
├── package.json
└── tsconfig.json
```
