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
