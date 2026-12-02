import {
  pgTable,
  serial,
  text,
  integer,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

/*

    Products Table, records product information: sku, name, category and price

*/

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  sku: text("sku").notNull().unique(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  unitPriceCents: integer("unit_price_cents").notNull(),
  costPriceCents: integer("cost_price_cents").notNull(),
});

/*

    Orders Table

*/

export const orders = pgTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    orderNumber: text("order_number").notNull().unique(),
    customerEmail: text("customer_email").notNull(),
    region: text("region").notNull(),
    channel: text("channel").notNull(),
    status: text("status").notNull(),
    totalAmountCents: integer("total_amount_cents").notNull(),
    createdAt: timestamp("create_at").defaultNow().notNull(),
  },
  (table) => [
    index("orders_created_at_idx").on(table.createdAt),
    index("orders_status_region_idx").on(table.status, table.region),
  ],
);

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id")
    .references(() => orders.id, { onDelete: "cascade" })
    .notNull(),
  productId: integer("product_id")
    .references(() => products.id)
    .notNull(),
  quantity: integer("quantity").notNull(),
  unitPriceCents: integer("unit_price_cents").notNull(),
  costPriceCents: integer("cost_price_cents").notNull(),
});
