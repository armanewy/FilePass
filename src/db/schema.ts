import { relations } from "drizzle-orm";
import {
  bigint,
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
});

export const sellers = pgTable(
  "sellers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    ownerUserId: uuid("owner_user_id")
      .notNull()
      .references(() => users.id),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    supportEmail: text("support_email"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [index("sellers_owner_user_id_idx").on(table.ownerUserId)]
);

export const stripeWebhookConfigs = pgTable(
  "stripe_webhook_configs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sellerId: uuid("seller_id")
      .notNull()
      .references(() => sellers.id),
    webhookUrl: text("webhook_url").notNull(),
    webhookSecretEncrypted: text("webhook_secret_encrypted").notNull(),
    mode: text("mode").default("live").notNull(),
    active: boolean("active").default(true).notNull(),
    lastEventAt: timestamp("last_event_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [index("stripe_webhook_configs_seller_id_idx").on(table.sellerId)]
);

export const products = pgTable(
  "products",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sellerId: uuid("seller_id")
      .notNull()
      .references(() => sellers.id),
    filepassProductId: text("filepass_product_id").notNull().unique(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    description: text("description"),
    referencePriceCents: integer("reference_price_cents"),
    currency: text("currency").default("usd").notNull(),
    status: text("status").default("draft").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [
    index("products_seller_id_idx").on(table.sellerId),
    uniqueIndex("products_seller_slug_idx").on(table.sellerId, table.slug)
  ]
);

export const productAssets = pgTable(
  "product_assets",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id),
    storageProvider: text("storage_provider").default("r2").notNull(),
    bucket: text("bucket").notNull(),
    objectKey: text("object_key").notNull(),
    originalFilename: text("original_filename").notNull(),
    contentType: text("content_type"),
    sizeBytes: bigint("size_bytes", { mode: "number" }).notNull(),
    checksumSha256: text("checksum_sha256"),
    active: boolean("active").default(true).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [index("product_assets_product_id_idx").on(table.productId)]
);

export const stripeEvents = pgTable(
  "stripe_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sellerId: uuid("seller_id")
      .notNull()
      .references(() => sellers.id),
    stripeEventId: text("stripe_event_id").notNull(),
    eventType: text("event_type").notNull(),
    livemode: boolean("livemode").notNull(),
    payload: jsonb("payload").notNull(),
    signatureVerified: boolean("signature_verified").default(false).notNull(),
    processingStatus: text("processing_status").default("received").notNull(),
    errorMessage: text("error_message"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [
    uniqueIndex("stripe_events_seller_event_idx").on(table.sellerId, table.stripeEventId),
    index("stripe_events_seller_id_idx").on(table.sellerId)
  ]
);

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sellerId: uuid("seller_id")
      .notNull()
      .references(() => sellers.id),
    productId: uuid("product_id").references(() => products.id),
    stripeEventId: uuid("stripe_event_id").references(() => stripeEvents.id),
    stripeCheckoutSessionId: text("stripe_checkout_session_id"),
    stripePaymentIntentId: text("stripe_payment_intent_id"),
    buyerEmail: text("buyer_email").notNull(),
    buyerName: text("buyer_name"),
    amountTotalCents: integer("amount_total_cents"),
    currency: text("currency"),
    status: text("status").default("paid").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [
    index("orders_seller_id_idx").on(table.sellerId),
    index("orders_buyer_email_idx").on(table.buyerEmail)
  ]
);

export const entitlements = pgTable(
  "entitlements",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id),
    buyerEmail: text("buyer_email").notNull(),
    status: text("status").default("active").notNull(),
    maxDownloads: integer("max_downloads").default(5).notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [index("entitlements_order_id_idx").on(table.orderId)]
);

export const downloadLinks = pgTable(
  "download_links",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    entitlementId: uuid("entitlement_id")
      .notNull()
      .references(() => entitlements.id),
    tokenHash: text("token_hash").notNull().unique(),
    usedCount: integer("used_count").default(0).notNull(),
    maxUses: integer("max_uses").default(5).notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [index("download_links_entitlement_id_idx").on(table.entitlementId)]
);

export const downloadEvents = pgTable(
  "download_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    downloadLinkId: uuid("download_link_id").references(() => downloadLinks.id),
    entitlementId: uuid("entitlement_id")
      .notNull()
      .references(() => entitlements.id),
    productAssetId: uuid("product_asset_id").references(() => productAssets.id),
    ipHash: text("ip_hash"),
    userAgent: text("user_agent"),
    status: text("status").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [index("download_events_entitlement_id_idx").on(table.entitlementId)]
);

export const emailEvents = pgTable(
  "email_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sellerId: uuid("seller_id")
      .notNull()
      .references(() => sellers.id),
    orderId: uuid("order_id").references(() => orders.id),
    recipientEmail: text("recipient_email").notNull(),
    template: text("template").notNull(),
    providerMessageId: text("provider_message_id"),
    status: text("status").default("queued").notNull(),
    errorMessage: text("error_message"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [index("email_events_seller_id_idx").on(table.sellerId)]
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sellerId: uuid("seller_id")
      .notNull()
      .references(() => sellers.id),
    actorUserId: uuid("actor_user_id").references(() => users.id),
    action: text("action").notNull(),
    targetType: text("target_type"),
    targetId: uuid("target_id"),
    metadata: jsonb("metadata"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [index("audit_logs_seller_id_idx").on(table.sellerId)]
);

export const usersRelations = relations(users, ({ many }) => ({
  sellers: many(sellers)
}));

export const sellersRelations = relations(sellers, ({ one, many }) => ({
  owner: one(users, {
    fields: [sellers.ownerUserId],
    references: [users.id]
  }),
  products: many(products),
  orders: many(orders)
}));
