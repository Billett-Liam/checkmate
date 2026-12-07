// Facts only the owner knows. An empty value shows as a marked gap and keeps
// the privacy and terms pages labelled as drafts and out of search engines.
export const LEGAL = {
  operator: "Liam Billett and Daniel Hamilton", // legal name of the person or company running Checkmate
  // Needed on the terms (selling online needs a geographical address), not on the
  // privacy page, which an email covers. Owner keeps the home address private for now.
  address: "",
  email: "support@checkmateai.dev", // ImprovMX forwards it to the owner's Gmail
  // confirmed by the owner, 7 December 2026
  minimumAge: "18",
  // confirmed by the owner, 7 December 2026: a yearly job for you, nothing automates it
  inactiveRetention: "kept until you ask us to delete them. Once a year we review accounts that have not been used for 24 months and delete those no longer needed",
  // confirmed by the owner, 7 December 2026. GOV.UK asks sole traders for 5 years after the 31 January deadline
  paymentRetention: "6 years after the end of the tax year they relate to",
  // checked on the live site, 30 November 2026
  hosting: "Vercel. Pages are delivered from locations near you, and our server code runs in Washington, D.C., United States",
  databaseRegion: "London, United Kingdom (eu-west-2)",
  // from their published agreements, read 30 November 2026. Vercel is on Hobby, which its data agreement doesn't cover
  transferSafeguard: "the UK International Data Transfer Addendum in our agreements with Supabase and Anthropic, and the UK-US Data Privacy Framework for Stripe, with that Addendum as its fallback. Vercel, and ImprovMX and Google, which handle email you send us, do so under their standard terms",
  // confirmed by the owner, 7 December 2026. Change it if you are based in Scotland or Northern Ireland
  law: "England and Wales",
  updated: "7 December 2026", // date the owner approved these pages
};

export type LegalKey = keyof typeof LEGAL;
// A page is final once every fact it needs is filled in.
export const legalComplete = (optional: LegalKey[] = []) =>
  (Object.keys(LEGAL) as LegalKey[]).every((k) => optional.includes(k) || LEGAL[k].trim() !== "");
export const LEGAL_COMPLETE = legalComplete();
// The privacy page only needs a way to contact us, which the email gives.
export const PRIVACY_OPTIONAL: LegalKey[] = ["address"];
export const PRIVACY_COMPLETE = legalComplete(PRIVACY_OPTIONAL);
