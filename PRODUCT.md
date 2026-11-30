# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: UK students who used AI tools to some degree in an essay or report. Before submitting, they want to find the passages likely to be flagged as AI-written and revise them.

Educators and institutions are not a confirmed audience.

## Product Purpose

Checkmate checks a student's PDF before submission and returns an AI-writing estimate with sentence-level findings, plus a similarity assessment, so the student can see what may be flagged and make changes.

Success measures are undecided.

## Positioning

An independent preview of the result a student might see from Turnitin's AI detection. Checkmate is not Turnitin, and its results are estimates.

## Operating Context

- Students sign up, upload one PDF, wait for processing, then read a report with AI and similarity results.
- Use happens individually, before a submission, in desktop or mobile browsers.
- Payments go through Stripe-hosted Checkout. Accounts and files use Supabase.
- An admin area shows users and usage statistics.

## Capabilities and Constraints

- Input is PDF only, up to 10MB, enforced in the browser and on the server. Failed scans are not charged. Scanned PDFs without extractable text are not supported.
- Each analysis prompt receives at most the first 6,000 words.
- The AI report gives AI, possible-AI and human percentages, flagged sentences (at most 30 requested), a confidence level, a classification, false-positive risk and a summary. Sentences the model did not flag are shown as human.
- Privacy and terms pages read owner details from `src/lib/legal.ts` and stay marked as drafts until every value is set. Keep them true to the code when data handling, plans or billing change.
- Both checks are Claude prompts. The similarity check has no source database lookup; its sources are model estimates.
- Plans in the code: Free (1 AI scan a day), Pro (£8/month, unlimited), Credits (£2.99 each, one scan). Prices must stay affordable, but these exact amounts are not a fixed commitment.
- Promotion codes may be redeemed on credit purchases in Stripe Checkout. Codes for personal contacts are private and must not appear in marketing or the interface. The owner confirmed a 60% friends discount on credits (£2.99 becomes £1.20); public prices are unchanged.
- Every plan includes AI and similarity reports. Free's daily limit applies to the whole scan.
- Owner-confirmed: analysis usually takes 30-60 seconds (up to 2 minutes for long documents).
- Priority processing and 24/7 support were removed from the plans on 30 November 2026 at the owner's decision: neither exists in the product. Do not advertise them until they do.
- Word document support is described as coming soon; it is not implemented.

## Brand Commitments

- Name: Checkmate.
- British English and GBP.
- Reports keep the notice that similarity detection is not connected to Turnitin's database and results are a guide only. Never imply affiliation with or endorsement by Turnitin.

## Evidence on Hand

- Owner-confirmed: scores are typically within 5% of Turnitin's AI detection score, based on private recorded side-by-side tests. The claim may be stated; the data is not in the repository and is not for publication. Sample size and method are not recorded here, so do not invent them or present the claim as independently verified.
- The claim covers AI detection only, not similarity.
- Unverified, do not reuse as fact: checking against a vast source database; documents never shared with third parties (text is sent to Claude); files or text deleted after analysis.
- No testimonials, customer numbers, press or institutional partnerships on hand. Do not fabricate them.

## Product Principles

1. Show which passages drive a result; a score alone gives the student nothing to revise.
2. Present every result as an estimate, with its confidence and false-positive risk.
3. Draw on the Turnitin comparison without borrowing Turnitin's identity or authority.
4. Claim only what the product does or the owner can evidence.
5. Keep it affordable for an individual student.
