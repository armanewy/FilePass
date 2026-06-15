import { describe, expect, it } from "vitest";
import type Stripe from "stripe";
import { fulfillCheckoutSession } from "./fulfillment";
import type { FulfillmentRepository } from "./repository";
import type { Product } from "./types";

const product: Product = {
  id: "prod_1",
  sellerId: "seller_1",
  filepassProductId: "fp_prod_1",
  name: "Launch Kit",
  slug: "launch-kit",
  referencePriceCents: 4900,
  currency: "usd",
  status: "live",
  createdAt: new Date()
};

function createRepository(existingOrder = false): FulfillmentRepository {
  return {
    async getProductByFilePassId(_sellerId, filepassProductId) {
      return filepassProductId === product.filepassProductId ? product : null;
    },
    async findOrderByStripeSessionId() {
      return existingOrder ? { id: "order_existing" } : null;
    },
    async createFulfilledOrder() {
      return {
        id: "order_1",
        entitlementId: "ent_1",
        downloadLinkId: "link_1"
      };
    }
  };
}

function createSession(overrides: Partial<Stripe.Checkout.Session> = {}) {
  return {
    id: "cs_test_1",
    metadata: {
      filepass_product_id: product.filepassProductId
    },
    customer_details: {
      email: "buyer@example.com",
      name: "Buyer"
    },
    customer_email: null,
    amount_total: 4900,
    currency: "usd",
    payment_intent: "pi_1",
    ...overrides
  } as Stripe.Checkout.Session;
}

describe("fulfillCheckoutSession", () => {
  it("creates a fulfilled order and download token", async () => {
    const result = await fulfillCheckoutSession(
      {
        sellerId: "seller_1",
        stripeEventId: "evt_1",
        livemode: false,
        session: createSession()
      },
      createRepository()
    );

    expect(result.status).toBe("fulfilled");

    if (result.status === "fulfilled") {
      expect(result.orderId).toBe("order_1");
      expect(result.downloadToken.length).toBeGreaterThan(20);
    }
  });

  it("rejects sessions without FilePass metadata", async () => {
    const result = await fulfillCheckoutSession(
      {
        sellerId: "seller_1",
        stripeEventId: "evt_1",
        livemode: false,
        session: createSession({ metadata: {} })
      },
      createRepository()
    );

    expect(result).toEqual({
      status: "failed",
      reason: "missing_filepass_product_id"
    });
  });

  it("ignores duplicate checkout sessions", async () => {
    const result = await fulfillCheckoutSession(
      {
        sellerId: "seller_1",
        stripeEventId: "evt_1",
        livemode: false,
        session: createSession()
      },
      createRepository(true)
    );

    expect(result).toEqual({
      status: "ignored",
      reason: "duplicate_checkout_session",
      orderId: "order_existing"
    });
  });
});
