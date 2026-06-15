import { NextResponse } from "next/server";
import Stripe from "stripe";
import { fulfillCheckoutSession } from "@/lib/filepass/fulfillment";
import { getStripeEndpointSecretForSeller } from "@/lib/filepass/demo-server";
import { env } from "@/lib/env";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    sellerId: string;
  }>;
};

const stripe = new Stripe(env.STRIPE_SECRET_KEY ?? "sk_test_filepass_placeholder");

export async function POST(request: Request, context: RouteContext) {
  const { sellerId } = await context.params;
  const signature = request.headers.get("stripe-signature");
  const endpointSecret = getStripeEndpointSecretForSeller(sellerId);
  const rawBody = await request.text();

  if (!signature) {
    return NextResponse.json({ error: "missing_stripe_signature" }, { status: 400 });
  }

  if (!endpointSecret) {
    return NextResponse.json({ error: "webhook_secret_not_configured" }, { status: 503 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, endpointSecret);
  } catch (error) {
    return NextResponse.json(
      {
        error: "stripe_signature_verification_failed",
        message: error instanceof Error ? error.message : "Unable to verify webhook signature."
      },
      { status: 400 }
    );
  }

  if (event.type !== "checkout.session.completed") {
    return NextResponse.json({ received: true, ignored: event.type });
  }

  const result = await fulfillCheckoutSession({
    sellerId,
    stripeEventId: event.id,
    livemode: event.livemode,
    session: event.data.object as Stripe.Checkout.Session
  });

  if (result.status === "failed") {
    return NextResponse.json(result, { status: 422 });
  }

  return NextResponse.json(result);
}
