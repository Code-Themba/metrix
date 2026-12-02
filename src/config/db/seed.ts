import { db } from "./index.js";
import { products, orders, orderItems } from "./schema.js";

const SEED_PRODUCTS = [
  {
    sku: "PRD-001",
    name: "Enterprise Cloud Plan",
    category: "Software",
    unitPriceCents: 249900,
    costPriceCents: 45000,
  },
  {
    sku: "PRD-002",
    name: "POS Terminal Pro",
    category: "Hardware",
    unitPriceCents: 499900,
    costPriceCents: 280000,
  },
  {
    sku: "PRD-003",
    name: "Barcode Scanner X2",
    category: "Hardware",
    unitPriceCents: 129900,
    costPriceCents: 65000,
  },
  {
    sku: "PRD-004",
    name: "Analytics Add-on",
    category: "Software",
    unitPriceCents: 89900,
    costPriceCents: 12000,
  },
  {
    sku: "PRD-005",
    name: "Thermal Receipt Paper (Box)",
    category: "Supplies",
    unitPriceCents: 35000,
    costPriceCents: 18000,
  },
  {
    sku: "PRD-006",
    name: "Onboarding & Setup Package",
    category: "Services",
    unitPriceCents: 350000,
    costPriceCents: 110000,
  },
  {
    sku: "PRD-007",
    name: "Inventory Sync Module",
    category: "Software",
    unitPriceCents: 149900,
    costPriceCents: 25000,
  },
  {
    sku: "PRD-008",
    name: "Kitchen Display Screen",
    category: "Hardware",
    unitPriceCents: 429900,
    costPriceCents: 245000,
  },
  {
    sku: "PRD-009",
    name: "24/7 Priority SLA Support",
    category: "Services",
    unitPriceCents: 199900,
    costPriceCents: 60000,
  },
  {
    sku: "PRD-010",
    name: "Label Roll Mega-Pack",
    category: "Supplies",
    unitPriceCents: 48000,
    costPriceCents: 22000,
  },
];

const REGIONS = ["Gauteng", "Western Cape", "KwaZulu-Natal", "Eastern Cape"];
const CHANNELS = ["Online", "Direct Sales", "Partner"];

async function seed() {
  console.log("Seeding database...");
  await db.delete(orderItems);
  await db.delete(orders);
  await db.delete(products);

  const insertedProducts = await db
    .insert(products)
    .values(SEED_PRODUCTS)
    .returning();
  const now = Date.now();

  for (let i = 1; i <= 300; i++) {
    const daysAgo = Math.floor(Math.random() * 90);
    const createdAt = new Date(now - daysAgo * 24 * 60 * 60 * 1000);
    const status = Math.random() < 0.08 ? "REFUNDED" : "COMPLETED";
    const region = REGIONS[Math.floor(Math.random() * REGIONS.length)];
    const channel = CHANNELS[Math.floor(Math.random() * CHANNELS.length)];

    const itemCount = Math.floor(Math.random() * 3) + 1;
    let totalAmountCents = 0;
    const chosenItems = [];

    for (let j = 0; j < itemCount; j++) {
      const prod =
        insertedProducts[Math.floor(Math.random() * insertedProducts.length)];
      const quantity = Math.floor(Math.random() * 4) + 1;
      totalAmountCents += prod.unitPriceCents * quantity;
      chosenItems.push({ prod, quantity });
    }

    const [order] = await db
      .insert(orders)
      .values({
        orderNumber: `ORD-${10000 + i}`,
        customerEmail: `client${Math.floor(Math.random() * 85) + 1}@company.co.za`,
        region,
        channel,
        status,
        totalAmountCents,
        createdAt,
      })
      .returning();

    await db.insert(orderItems).values(
      chosenItems.map((item) => ({
        orderId: order.id,
        productId: item.prod.id,
        quantity: item.quantity,
        unitPriceCents: item.prod.unitPriceCents,
        costPriceCents: item.prod.costPriceCents,
      })),
    );
  }
  console.log("Seed complete: 300 orders generated across 90 days.");
  process.exit(0);
}
seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
