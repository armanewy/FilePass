import type { DownloadLink, FilePassOrder, Product, ProductAsset, Seller, TimelineItem } from "./types";

export const DEMO_DOWNLOAD_TOKEN = "demo-download-token";

export const demoSeller: Seller = {
  id: "seller_demo_01",
  ownerUserId: "user_demo_01",
  name: "Northstar Templates",
  slug: "northstar-templates",
  supportEmail: "support@northstar.test",
  createdAt: new Date("2026-06-01T14:00:00.000Z")
};

export const demoProducts: Product[] = [
  {
    id: "prod_demo_01",
    sellerId: demoSeller.id,
    filepassProductId: "fp_prod_northstar_kit",
    name: "Northstar Launch Kit",
    slug: "northstar-launch-kit",
    referencePriceCents: 4900,
    currency: "usd",
    status: "live",
    createdAt: new Date("2026-06-02T14:00:00.000Z")
  },
  {
    id: "prod_demo_02",
    sellerId: demoSeller.id,
    filepassProductId: "fp_prod_pricing_sheet",
    name: "Pricing Model Sheet",
    slug: "pricing-model-sheet",
    referencePriceCents: 1900,
    currency: "usd",
    status: "draft",
    createdAt: new Date("2026-06-04T14:00:00.000Z")
  }
];

export const demoAssets: ProductAsset[] = [
  {
    id: "asset_demo_01",
    productId: "prod_demo_01",
    objectKey: "seller_demo_01/fp_prod_northstar_kit/northstar-launch-kit.zip",
    originalFilename: "northstar-launch-kit.zip",
    contentType: "application/zip",
    sizeBytes: 18874368,
    checksumSha256: "demo",
    active: true,
    createdAt: new Date("2026-06-02T14:12:00.000Z")
  }
];

export const demoOrders: FilePassOrder[] = [
  {
    id: "order_demo_01",
    sellerId: demoSeller.id,
    productId: "prod_demo_01",
    stripeCheckoutSessionId: "cs_test_filepass_001",
    stripePaymentIntentId: "pi_filepass_001",
    buyerEmail: "buyer@example.com",
    buyerName: "Taylor Buyer",
    amountTotalCents: 4900,
    currency: "usd",
    deliveryStatus: "delivered",
    downloadCount: 2,
    lastEvent: "Download completed",
    createdAt: new Date("2026-06-07T16:05:00.000Z"),
    updatedAt: new Date("2026-06-07T16:20:00.000Z")
  }
];

export const demoDownloadLink: DownloadLink = {
  id: "link_demo_01",
  entitlementId: "ent_demo_01",
  tokenHash: "demo",
  usedCount: 2,
  maxUses: 5,
  expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 48),
  createdAt: new Date("2026-06-07T16:05:00.000Z")
};

export const demoTimeline: TimelineItem[] = [
  {
    id: "evt_demo_01",
    type: "webhook",
    status: "success",
    title: "Stripe checkout completed",
    detail: "cs_test_filepass_001 matched fp_prod_northstar_kit.",
    createdAt: new Date("2026-06-07T16:05:00.000Z")
  },
  {
    id: "evt_demo_02",
    type: "email",
    status: "success",
    title: "Buyer email sent",
    detail: "Download link queued for buyer@example.com.",
    createdAt: new Date("2026-06-07T16:05:04.000Z")
  },
  {
    id: "evt_demo_03",
    type: "download",
    status: "success",
    title: "Download completed",
    detail: "Signed R2 URL issued for northstar-launch-kit.zip.",
    createdAt: new Date("2026-06-07T16:20:00.000Z")
  }
];
