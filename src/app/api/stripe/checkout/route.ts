import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { createServerSideClient } from "@/lib/supabase-server";

export async function POST(request: NextRequest) {
  try {
    const { type } = await request.json();
    const supabase = await createServerSideClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    // Get or create Stripe customer
    let customerId = profile?.stripe_customer_id;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { supabase_user_id: user.id },
      });
      customerId = customer.id;

      await supabase
        .from("profiles")
        .update({ stripe_customer_id: customerId })
        .eq("id", user.id);
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

    if (type === "pro") {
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

    if (type === "credits") {
      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        mode: "payment",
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
    }

    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      {
        error: "Checkout failed",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
