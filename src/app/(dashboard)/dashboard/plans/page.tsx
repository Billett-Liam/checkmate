"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";

export default function PlansPage() {
  const [plan, setPlan] = useState("free");
  const [credits, setCredits] = useState(0);
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    async function loadPlan() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("profiles")
        .select("plan, credits")
        .eq("id", user.id)
        .single();
      setPlan(data?.plan ?? "free");
      setCredits(data?.credits ?? 0);
      setLoading(false);
    }
    loadPlan();
  }, []);

  async function handleCheckout(type: "pro" | "credits") {
    setCheckingOut(type);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      });
      const { url, error } = await res.json();
      if (error) throw new Error(error);
      window.location.href = url;
    } catch (err) {
      console.error("Checkout error:", err);
      setCheckingOut(null);
    }
  }

  const plans = [
    {
      name: "Free",
      price: "Free",
      description: "Get started with basic AI detection.",
      current: plan === "free" && credits === 0,
      features: [
        { text: "1 AI Detection per day", included: true },
        { text: "Unlimited Similarity Reports", included: true },
        { text: "Sentence-Level Breakdown", included: true },
        { text: "Upload Anonymity", included: true },
        { text: "Unlimited AI Detections", included: false },
        { text: "Priority Processing", included: false },
      ],
      cta: "Current plan",
      type: null,
      featured: false,
    },
    {
      name: "Pro",
      price: "£8",
      period: "/month",
      description: "Unlimited AI detection for serious students.",
      current: plan === "pro",
      features: [
        { text: "Unlimited AI Detections", included: true },
        { text: "Unlimited Similarity Reports", included: true },
        { text: "Sentence-Level Breakdown", included: true },
        { text: "Upload Anonymity", included: true },
        { text: "Priority Processing", included: true },
        { text: "24/7 Support", included: true },
      ],
      cta: plan === "pro" ? "Current plan" : "Upgrade to Pro",
      type: "pro" as const,
      featured: true,
    },
    {
      name: "Credits",
      price: "£2.99",
      period: "/credit",
      description: "Pay per scan, no subscription needed.",
      current: false,
      features: [
        { text: "1 AI Detection credit", included: true },
        { text: "Unlimited Similarity Reports", included: true },
        { text: "Sentence-Level Breakdown", included: true },
        { text: "Upload Anonymity", included: true },
        { text: "No Expiry", included: true },
        { text: "Priority Processing", included: true },
      ],
      cta: "Buy a credit",
      type: "credits" as const,
      featured: false,
    },
  ];

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "60vh",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              width: 40,
              height: 40,
              border: "3px solid #1f1f2e",
              borderTop: "3px solid #6366f1",
              borderRadius: "50%",
              animation: "spin 0.8s linear infinite",
              margin: "0 auto 16px",
            }}
          />
          <p style={{ color: "#6b7280", fontSize: 14 }}>Loading plans...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1
          style={{
            color: "#fff",
            fontSize: 24,
            fontWeight: 700,
            margin: "0 0 4px",
            letterSpacing: "-0.5px",
          }}
        >
          Plans
        </h1>
        <p style={{ color: "#6b7280", fontSize: 14, margin: 0 }}>
          {plan === "pro"
            ? "You're on the Pro plan — enjoy unlimited AI detections."
            : credits > 0
              ? `You have ${credits} credit${credits !== 1 ? "s" : ""} remaining.`
              : "You're on the Free plan — 1 AI detection per day."}
        </p>
      </div>

      {/* Current plan banner */}
      {plan === "pro" && (
        <div
          style={{
            background: "rgba(99,102,241,0.08)",
            border: "1px solid rgba(99,102,241,0.2)",
            borderRadius: 12,
            padding: "16px 20px",
            marginBottom: 32,
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: "rgba(99,102,241,0.2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#818cf8"
              strokeWidth="2"
            >
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
          </div>
          <div>
            <p
              style={{
                color: "#fff",
                fontSize: 14,
                fontWeight: 600,
                margin: 0,
              }}
            >
              You're on Pro
            </p>
            <p style={{ color: "#818cf8", fontSize: 13, margin: 0 }}>
              Unlimited AI detections active
            </p>
          </div>
        </div>
      )}

      {/* Credits banner */}
      {credits > 0 && plan !== "pro" && (
        <div
          style={{
            background: "rgba(74,222,128,0.08)",
            border: "1px solid rgba(74,222,128,0.2)",
            borderRadius: 12,
            padding: "16px 20px",
            marginBottom: 32,
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: "rgba(74,222,128,0.2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#4ade80"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" />
            </svg>
          </div>
          <div>
            <p
              style={{
                color: "#fff",
                fontSize: 14,
                fontWeight: 600,
                margin: 0,
              }}
            >
              {credits} credit{credits !== 1 ? "s" : ""} remaining
            </p>
            <p style={{ color: "#4ade80", fontSize: 13, margin: 0 }}>
              Each credit runs one full AI detection
            </p>
          </div>
        </div>
      )}

      {/* Plans grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 24,
          alignItems: "start",
        }}
      >
        {plans.map((p, i) => (
          <div
            key={i}
            style={{
              background: "#0d0d14",
              border: p.featured ? "2px solid #6366f1" : "1px solid #1f1f2e",
              borderRadius: 20,
              padding: 32,
              position: "relative",
            }}
          >
            {p.featured && (
              <div
                style={{
                  position: "absolute",
                  top: -14,
                  left: "50%",
                  transform: "translateX(-50%)",
                  background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                  color: "#fff",
                  fontSize: 12,
                  fontWeight: 700,
                  padding: "4px 16px",
                  borderRadius: 20,
                  letterSpacing: "0.05em",
                  whiteSpace: "nowrap",
                }}
              >
                MOST POPULAR
              </div>
            )}

            <div style={{ marginBottom: 24 }}>
              <h3
                style={{
                  color: "#fff",
                  fontSize: 20,
                  fontWeight: 700,
                  margin: "0 0 6px",
                }}
              >
                {p.name}
              </h3>
              <p style={{ color: "#6b7280", fontSize: 14, margin: "0 0 20px" }}>
                {p.description}
              </p>
              <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
                <span style={{ color: "#fff", fontSize: 36, fontWeight: 800 }}>
                  {p.price}
                </span>
                {p.period && (
                  <span style={{ color: "#6b7280", fontSize: 15 }}>
                    {p.period}
                  </span>
                )}
              </div>
            </div>

            <div
              style={{
                borderTop: "1px solid #1f1f2e",
                paddingTop: 24,
                marginBottom: 24,
              }}
            >
              {p.features.map((feature, j) => (
                <div
                  key={j}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    marginBottom: 12,
                  }}
                >
                  {feature.included ? (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#4ade80"
                      strokeWidth="2.5"
                    >
                      <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  ) : (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#374151"
                      strokeWidth="2.5"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <path d="M15 9l-6 6M9 9l6 6" />
                    </svg>
                  )}
                  <span
                    style={{
                      color: feature.included ? "#d1d5db" : "#4b5563",
                      fontSize: 14,
                    }}
                  >
                    {feature.text}
                  </span>
                </div>
              ))}
            </div>

            <button
              onClick={() => p.type && handleCheckout(p.type)}
              disabled={p.current || !p.type || checkingOut !== null}
              style={{
                width: "100%",
                padding: "12px",
                background: p.current
                  ? "transparent"
                  : p.featured
                    ? "linear-gradient(135deg, #6366f1, #8b5cf6)"
                    : "transparent",
                border: p.current
                  ? "1px solid #1f1f2e"
                  : p.featured
                    ? "none"
                    : "1px solid #2a2a3d",
                borderRadius: 10,
                color: p.current ? "#4b5563" : p.featured ? "#fff" : "#9ca3af",
                fontSize: 14,
                fontWeight: 600,
                cursor: p.current || !p.type ? "not-allowed" : "pointer",
                opacity:
                  checkingOut !== null && checkingOut !== p.type ? 0.5 : 1,
                transition: "all 0.15s",
              }}
            >
              {checkingOut === p.type
                ? "Redirecting to Stripe..."
                : p.cta + (p.type ? " →" : "")}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
