import { demoOrders, demoProducts } from "./demo-data";
import type { CreateFulfilledOrderInput, FulfillmentRepository } from "./repository";

const ordersByStripeSession = new Map(demoOrders.map((order) => [order.stripeCheckoutSessionId, { id: order.id }]));

export const memoryFulfillmentRepository: FulfillmentRepository = {
  async getProductByFilePassId(sellerId, filepassProductId) {
    return demoProducts.find((product) => product.sellerId === sellerId && product.filepassProductId === filepassProductId) ?? null;
  },

  async findOrderByStripeSessionId(_sellerId, stripeCheckoutSessionId) {
    return ordersByStripeSession.get(stripeCheckoutSessionId) ?? null;
  },

  async createFulfilledOrder(input: CreateFulfilledOrderInput) {
    const order = {
      id: `order_${crypto.randomUUID().replaceAll("-", "").slice(0, 12)}`
    };

    ordersByStripeSession.set(input.stripeCheckoutSessionId, order);

    return {
      id: order.id,
      entitlementId: `ent_${crypto.randomUUID().replaceAll("-", "").slice(0, 12)}`,
      downloadLinkId: `link_${crypto.randomUUID().replaceAll("-", "").slice(0, 12)}`
    };
  }
};
