// Facts only the owner knows. An empty value shows as a marked gap and keeps
// the privacy and terms pages labelled as drafts and out of search engines.
export const LEGAL = {
  operator: "Liam Billett and Daniel Hamilton", // legal name of the person or company running Checkmate
  address: "", // owner wants a home address kept private: use a business address here
  email: "liambillett@gmail.com", // contact for support, privacy requests and cancellations
  // default chosen for you: confirm
  minimumAge: "18",
  // default chosen for you: a yearly job for you, nothing automates it
  inactiveRetention: "kept until you ask us to delete them. Once a year we review accounts that have not been used for 24 months and delete those no longer needed",
  // default chosen for you: GOV.UK asks sole traders for 5 years after the 31 January deadline
  paymentRetention: "6 years after the end of the tax year they relate to",
  // checked on the live site, 30 November 2026
  hosting: "Vercel. Pages are delivered from locations near you, and our server code runs in Washington, D.C., United States",
  databaseRegion: "London, United Kingdom (eu-west-2)",
  // from their published agreements, read 30 November 2026. Add Vercel once you know your plan: its agreement covers Pro and Enterprise only
  transferSafeguard: "the UK International Data Transfer Addendum in our agreements with Supabase and Anthropic, and the UK-US Data Privacy Framework for Stripe, with that Addendum as its fallback",
  // default chosen for you: change it if you are based in Scotland or Northern Ireland
  law: "England and Wales",
  updated: "30 November 2026", // date the owner approved these pages
};

export type LegalKey = keyof typeof LEGAL;
export const LEGAL_COMPLETE = Object.values(LEGAL).every((v) => v.trim() !== "");
