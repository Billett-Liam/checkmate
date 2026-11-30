# Checkmate

Checks a student's PDF before submission: an AI-writing estimate with sentence highlights, plus a similarity estimate. Next.js, Supabase, Stripe and Claude.

## Run it

1. Copy `env.example` to `.env.local` and fill it in.
2. Run both files in `supabase/migrations`, in order, in the Supabase SQL editor.
3. `npm install && npm run dev`

## Before deploying

Do these in order.

1. **Database:** run both migrations, in order, just before deploying the matching code. It makes uploads private and stops users editing their own plan or credits. The webhook needs its `grant_credit` function: until it exists, credit purchases wait while Stripe retries.
2. **Review Supabase policies:** row level security must be on for `profiles` and `submissions`, with users limited to their own rows. Remove any older storage policy that lets people read other users' files.
3. **Auth redirect:** add `https://YOUR-DOMAIN/reset-password` and `https://YOUR-DOMAIN/login**` to Supabase's allowed redirect URLs.
4. **Stripe webhook:** point it at `/api/stripe/webhook` with `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `customer.subscription.updated` and `customer.subscription.deleted`.
5. **Discount codes:** create them in the Stripe dashboard, limited to the credit product. Test and live mode are separate, so a code made in one does not exist in the other.
6. **Privacy and terms:** fill in `src/lib/legal.ts`. Until every value is set, both pages are labelled drafts and hidden from search engines. Have someone qualified check them.
