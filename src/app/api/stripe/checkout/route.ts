import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import {
  createServerSideClient,
  createServiceClient,
} from "@/lib/supabase-server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const type = body?.type;
    if (type !== "pro" && type !== "credits") {
      return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    }
    const supabase = await createServerSideClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    // An auth outage also returns no user; don't report it as signed out.
    if (authError?.name === "AuthRetryableFetchError") {
      return NextResponse.json(
        { error: "Sign-in unavailable", code: "AUTH_UNAVAILABLE" },
        { status: 503 },
      );
    }
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("plan, stripe_customer_id")
      .eq("id", user.id)
      .single();

    // Without the profile we can't tell whether they already pay for Pro.
    if (profileError || !profile) {
      console.error("Checkout profile error:", profileError);
      return NextResponse.json(
        { error: "Account unavailable", code: "PROFILE_UNAVAILABLE" },
        { status: 503 },
      );
    }

    if (type === "pro" && profile.plan === "pro") {
      return NextResponse.json(
        { error: "Already subscribed", code: "ALREADY_PRO" },
        { status: 409 },
      );
    }

    // Get or create Stripe customer
    let customerId = profile.stripe_customer_id;

    if (!customerId) {
      const customer = await stripe.customers.create(
        {
          email: user.email,
          metadata: { supabase_user_id: user.id },
        },
        // Two requests at once get the same customer, not one each.
        { idempotencyKey: `customer-${user.id}` },
      );
      customerId = customer.id;

      // Losing this ID would hide an existing subscription from the check below.
      const { error: saveError } = await createServiceClient()
        .from("profiles")
        .update({ stripe_customer_id: customerId })
        .eq("id", user.id)
        .select("id")
        .single();
      if (saveError) throw new Error(saveError.message);
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;

    if (type === "pro") {
      // The webhook may not have updated the profile yet, so ask Stripe too.
      const subscriptions = await stripe.subscriptions.list({
        customer: customerId,
        status: "all",
        limit: 100,
      });
      if (
        subscriptions.data.some((s) =>
          ["active", "trialing", "past_due"].includes(s.status),
        )
      ) {
        return NextResponse.json(
          { error: "Already subscribed", code: "ALREADY_PRO" },
          { status: 409 },
        );
      }

      // A checkout left open in another tab could still be paid as well.
      const open = await stripe.checkout.sessions.list({
        customer: customerId,
        status: "open",
        limit: 100,
      });
      for (const s of open.data) {
        if (s.mode === "subscription") await stripe.checkout.sessions.expire(s.id);
      }

      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        mode: "subscription",
        line_items: [
          {
            price: process.env.STRIPE_PRO_PRICE_ID!,
            quantity: 1,
          },
        ],
        success_url: `${baseUrl}/dashboard?upgrade=success`,
        cancel_url: `${baseUrl}/dashboard/plans`,
        metadata: { user_id: user.id, type: "pro" },
      });
      return NextResponse.json({ url: session.url });
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "payment",
      allow_promotion_codes: true,
      line_items: [
        {
          price: process.env.STRIPE_CREDIT_PRICE_ID!,
          quantity: 1,
        },
      ],
      success_url: `${baseUrl}/dashboard?credits=success`,
      cancel_url: `${baseUrl}/dashboard/plans`,
      metadata: { user_id: user.id, type: "credits" },
    });
    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json({ error: "Checkout failed" }, { status: 500 });
  }
}
