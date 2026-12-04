const reports = [
  { text: "AI report", included: true },
  { text: "Similarity report", included: true },
  { text: "Sentence highlights", included: true },
];

export const PLANS = [
  {
    id: "free",
    name: "Free",
    price: "£0",
    period: "",
    description: "Try one full check before you pay.",
    features: [{ text: "1 free scan when you sign up", included: true }, ...reports],
  },
  {
    id: "pro",
    name: "Pro",
    price: "£8",
    period: "/month",
    description: "Check as many drafts as you need.",
    features: [{ text: "Unlimited scans", included: true }, ...reports],
  },
  {
    id: "credits",
    name: "Credits",
    price: "£2.99",
    period: "/credit",
    description: "Pay for a single scan, without a subscription.",
    features: [{ text: "1 scan per credit", included: true }, ...reports, { text: "Credits don't expire", included: true }],
  },
] as const;

// Only known plans are carried through sign-up, so this can't redirect elsewhere.
export function afterAuth(search: string): string {
  const plan = new URLSearchParams(search).get("plan");
  return plan === "pro" || plan === "credits" ? `/dashboard/plans?plan=${plan}` : "/dashboard";
}
