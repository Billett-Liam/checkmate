import Stripe from "stripe";

let client: Stripe | undefined;

// Created on first use rather than on import, so the site can build without
// the secret key (Vercel preview builds don't have it). Requests still need it.
export const stripe = new Proxy({} as Stripe, {
  get(_, prop) {
    client ??= new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: "2026-04-22.dahlia",
    });
    return Reflect.get(client, prop, client);
  },
});
