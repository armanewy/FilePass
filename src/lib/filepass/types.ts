export type ProductStatus = "draft" | "live" | "archived";
export type DeliveryStatus = "pending" | "delivered" | "failed";

export type Seller = {
  id: string;
  ownerUserId: string;
  name: string;
  slug: string;
  supportEmail: string;
  createdAt: Date;
};

export type Product = {
  id: string;
  sellerId: string;
  filepassProductId: string;
  name: string;
  slug: string;
  referencePriceCents: number;
  currency: string;
  status: ProductStatus;
  createdAt: Date;
};

export type ProductAsset = {
  id: string;
  productId: string;
  objectKey: string;
  originalFilename: string;
  contentType: string;
  sizeBytes: number;
  checksumSha256: string;
  active: boolean;
  createdAt: Date;
};

export type FilePassOrder = {
  id: string;
  sellerId: string;
  productId: string;
  stripeCheckoutSessionId: string;
  stripePaymentIntentId?: string;
  buyerEmail: string;
  buyerName?: string;
  amountTotalCents: number;
  currency: string;
  deliveryStatus: DeliveryStatus;
  downloadCount: number;
  lastEvent: string;
  createdAt: Date;
  updatedAt: Date;
};

export type DownloadLink = {
  id: string;
  entitlementId: string;
  tokenHash: string;
  usedCount: number;
  maxUses: number;
  expiresAt: Date;
  revokedAt?: Date;
  createdAt: Date;
};

export type TimelineItem = {
  id: string;
  type: "webhook" | "email" | "download";
  status: "success" | "failed" | "pending";
  title: string;
  detail: string;
  createdAt: Date;
};
