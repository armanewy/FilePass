import type { Product } from "./types";

export type CreateFulfilledOrderInput = {
  sellerId: string;
  productId: string;
  stripeEventId: string;
  stripeCheckoutSessionId: string;
  stripePaymentIntentId?: string;
  buyerEmail: string;
  buyerName?: string;
  amountTotalCents: number;
  currency: string;
  tokenHash: string;
  tokenExpiresAt: Date;
  maxDownloads: number;
};

export type CreatedFulfilledOrder = {
  id: string;
  entitlementId: string;
  downloadLinkId: string;
};

export type FulfillmentRepository = {
  getProductByFilePassId(sellerId: string, filepassProductId: string): Promise<Product | null>;
  findOrderByStripeSessionId(sellerId: string, stripeCheckoutSessionId: string): Promise<{ id: string } | null>;
  createFulfilledOrder(input: CreateFulfilledOrderInput): Promise<CreatedFulfilledOrder>;
};
