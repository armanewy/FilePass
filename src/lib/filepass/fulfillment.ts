import Stripe from "stripe";
import { createDownloadToken } from "./tokens";
import { memoryFulfillmentRepository } from "./memory-repository";
import type { FulfillmentRepository } from "./repository";

export type FulfillCheckoutSessionInput = {
  sellerId: string;
  stripeEventId: string;
  livemode: boolean;
  session: Stripe.Checkout.Session;
};

export type FulfillmentResult =
  | {
      status: "fulfilled";
      orderId: string;
      entitlementId: string;
      downloadLinkId: string;
      downloadToken: string;
    }
  | {
      status: "ignored";
      reason: string;
      orderId?: string;
    }
  | {
      status: "failed";
      reason: string;
    };

const DEFAULT_LINK_TTL_HOURS = 72;
const DEFAULT_MAX_DOWNLOADS = 5;

export async function fulfillCheckoutSession(
  input: FulfillCheckoutSessionInput,
  repository: FulfillmentRepository = memoryFulfillmentRepository
): Promise<FulfillmentResult> {
  const filepassProductId = input.session.metadata?.filepass_product_id;

  if (!filepassProductId) {
    return {
      status: "failed",
      reason: "missing_filepass_product_id"
    };
  }

  const product = await repository.getProductByFilePassId(input.sellerId, filepassProductId);

  if (!product) {
    return {
      status: "failed",
      reason: "unknown_filepass_product_id"
    };
  }

  const existingOrder = await repository.findOrderByStripeSessionId(input.sellerId, input.session.id);

  if (existingOrder) {
    return {
      status: "ignored",
      reason: "duplicate_checkout_session",
      orderId: existingOrder.id
    };
  }

  const buyerEmail = input.session.customer_details?.email ?? input.session.customer_email;

  if (!buyerEmail) {
    return {
      status: "failed",
      reason: "missing_buyer_email"
    };
  }

  const token = createDownloadToken();
  const tokenExpiresAt = new Date(Date.now() + DEFAULT_LINK_TTL_HOURS * 60 * 60 * 1000);
  const createdOrder = await repository.createFulfilledOrder({
    sellerId: input.sellerId,
    productId: product.id,
    stripeEventId: input.stripeEventId,
    stripeCheckoutSessionId: input.session.id,
    stripePaymentIntentId: normalizeStripeId(input.session.payment_intent),
    buyerEmail,
    buyerName: input.session.customer_details?.name ?? undefined,
    amountTotalCents: input.session.amount_total ?? 0,
    currency: input.session.currency ?? product.currency,
    tokenHash: token.tokenHash,
    tokenExpiresAt,
    maxDownloads: DEFAULT_MAX_DOWNLOADS
  });

  return {
    status: "fulfilled",
    orderId: createdOrder.id,
    entitlementId: createdOrder.entitlementId,
    downloadLinkId: createdOrder.downloadLinkId,
    downloadToken: token.token
  };
}

function normalizeStripeId(value: string | Stripe.PaymentIntent | null) {
  if (!value) {
    return undefined;
  }

  if (typeof value === "string") {
    return value;
  }

  return value.id;
}
