import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { createServiceClient } from "@/lib/supabase-server";
import Stripe from "stripe";

const PRO_STATUSES = ["active", "trialing", "past_due"];

// Any throw becomes a 500, so Stripe redelivers instead of losing a payment.
async function handle(event: Stripe.Event) {
  const db = createServiceClient();

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      const session = event.data.object;
      const userId = session.metadata?.user_id;
      if (!userId || session.payment_status === "unpaid") return;

      if (session.metadata?.type === "credits") {
        const { error } = await db.rpc("grant_credit", {
          p_session_id: session.id,
          p_user_id: userId,
        });
        if (error) throw new Error(error.message);
      }

      if (session.metadata?.type === "pro" && session.subscription) {
        const id =
          typeof session.subscription === "string"
            ? session.subscription
            : session.subscription.id;
        // Read the current state: a late redelivery must not revive Pro.
        const subscription = await stripe.subscriptions.retrieve(id);
        if (!PRO_STATUSES.includes(subscription.status)) return;
        const { data, error } = await db
          .from("profiles")
          .update({ plan: "pro", stripe_subscription_id: id })
          .eq("id", userId)
          .select("id");
        if (error || !data?.length) {
          throw new Error(error?.message ?? "Profile not found");
        }
      }
      return;
    }

    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      // Events can arrive out of order, so trust Stripe's current state.
      const { id } = event.data.object;
      const { status } = await stripe.subscriptions.retrieve(id);
      if (status === "incomplete") return;
      const plan = PRO_STATUSES.includes(status) ? "pro" : "free";
      const ended = status === "canceled" || status === "incomplete_expired";
      const { error } = await db
        .from("profiles")
        .update(
          ended ? { plan, stripe_subscription_id: null } : { plan },
        )
        .eq("stripe_subscription_id", id);
      if (error) throw new Error(error.message);
    }
  }
}

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature ?? "",
      process.env.STRIPE_WEBHOOK_SECRET!,
    );
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    await handle(event);
  } catch (error) {
    console.error(`Webhook ${event.id} (${event.type}) failed:`, error);
    return NextResponse.json({ error: "Not processed" }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}
