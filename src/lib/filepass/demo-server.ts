import { env } from "@/lib/env";
import { demoAssets, demoDownloadLink, DEMO_DOWNLOAD_TOKEN, demoProducts, demoSeller } from "./demo-data";
import { constantTimeTokenMatch, hashDownloadToken } from "./tokens";

export function getDemoDeliveryByToken(token: string) {
  const demoTokenHash = hashDownloadToken(DEMO_DOWNLOAD_TOKEN);

  if (!constantTimeTokenMatch(hashDownloadToken(token), demoTokenHash)) {
    return null;
  }

  const product = demoProducts[0];
  const asset = demoAssets.find((item) => item.productId === product.id);

  if (!asset) {
    return null;
  }

  return {
    seller: demoSeller,
    product,
    asset,
    link: demoDownloadLink
  };
}

export function getStripeEndpointSecretForSeller(sellerId: string) {
  if (sellerId !== demoSeller.id) {
    return undefined;
  }

  return env.FILEPASS_DEMO_STRIPE_WEBHOOK_SECRET;
}
