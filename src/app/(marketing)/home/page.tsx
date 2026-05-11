"use client";

import { useState } from "react";
import Link from "next/link";

function Navbar() {
  return (
    <nav
      className="nav-bar"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        borderBottom: "1px solid #1f1f2e",
        backdropFilter: "blur(12px)",
        backgroundColor: "rgba(10,10,15,0.8)",
        padding: "0 40px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        height: 64,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div
          style={{
            width: 32,
            height: 32,
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            borderRadius: 8,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="2.5"
          >
            <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <span
          style={{
            color: "#fff",
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: "-0.3px",
          }}
        >
          Checkmate
        </span>
      </div>

      <div
        className="nav-links"
        style={{ display: "flex", alignItems: "center", gap: 32 }}
      >
        {["Features", "How it works", "Pricing", "FAQ"].map((item) => (
          <a
            key={item}
            href={`#${item.toLowerCase().replace(/\s/g, "-")}`}
            style={{
              color: "#9ca3af",
              fontSize: 14,
              textDecoration: "none",
              transition: "color 0.15s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "#9ca3af")}
          >
            {item}
          </a>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <Link
          href="/login"
          style={{
            color: "#9ca3af",
            fontSize: 14,
            textDecoration: "none",
            padding: "8px 16px",
            borderRadius: 8,
            transition: "color 0.15s",
          }}
        >
          Sign in
        </Link>
        <Link
          href="/signup"
          style={{
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            color: "#fff",
            fontSize: 14,
            fontWeight: 600,
            textDecoration: "none",
            padding: "8px 20px",
            borderRadius: 8,
            transition: "opacity 0.15s",
          }}
        >
          Get started →
        </Link>
      </div>
    </nav>
  );
}

function Hero() {
  return (
    <section
      className="hero-section"
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "120px 40px 80px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `
          linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px),
          linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px)
        `,
          backgroundSize: "48px 48px",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "20%",
          left: "50%",
          transform: "translateX(-50%)",
          width: 600,
          height: 600,
          background:
            "radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />
      <div style={{ position: "relative", maxWidth: 800 }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            background: "rgba(99,102,241,0.1)",
            border: "1px solid rgba(99,102,241,0.2)",
            borderRadius: 20,
            padding: "6px 16px",
            marginBottom: 32,
          }}
        >
          <div
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "#6366f1",
            }}
          />
          <span style={{ color: "#818cf8", fontSize: 13, fontWeight: 500 }}>
            Powered by Claude AI
          </span>
        </div>

        <h1
          className="hero-title"
          style={{
            color: "#fff",
            fontSize: 72,
            fontWeight: 800,
            letterSpacing: "-2px",
            lineHeight: 1.05,
            margin: "0 0 24px",
          }}
        >
          Check your work{" "}
          <span
            style={{
              background: "linear-gradient(135deg, #6366f1, #a78bfa)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            before
          </span>{" "}
          your professor does
        </h1>

        <p
          style={{
            color: "#9ca3af",
            fontSize: 20,
            lineHeight: 1.6,
            margin: "0 auto 40px",
            maxWidth: 560,
          }}
        >
          Detect AI-generated content in your essays and reports using the same
          methodology as Turnitin — before you submit.
        </p>

        <div
          style={{
            display: "flex",
            gap: 16,
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          <Link
            href="/signup"
            style={{
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              color: "#fff",
              fontSize: 16,
              fontWeight: 600,
              textDecoration: "none",
              padding: "14px 32px",
              borderRadius: 12,
              display: "inline-block",
            }}
          >
            Get started free →
          </Link>
          <a
            href="#how-it-works"
            style={{
              background: "transparent",
              border: "1px solid #2a2a3d",
              color: "#9ca3af",
              fontSize: 16,
              textDecoration: "none",
              padding: "14px 32px",
              borderRadius: 12,
              display: "inline-block",
            }}
          >
            See how it works
          </a>
        </div>
        <p style={{ color: "#4b5563", fontSize: 13, marginTop: 32 }}>
          Free to get started · No credit card required
        </p>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      number: "01",
      title: "Upload your document",
      description:
        "Securely upload your essay or report as a PDF through your Checkmate dashboard.",
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
      ),
    },
    {
      number: "02",
      title: "AI analysis runs",
      description:
        "Our system analyses every sentence for AI-generated patterns using advanced linguistic detection.",
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
        </svg>
      ),
    },
    {
      number: "03",
      title: "Receive your report",
      description:
        "Get a detailed breakdown with an overall AI score, sentence-level highlights, and confidence ratings.",
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
    },
    {
      number: "04",
      title: "Make your changes",
      description:
        "Use the report to identify and revise flagged sections before submitting to your institution.",
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
      ),
    },
  ];

  return (
    <section
      id="how-it-works"
      className="section-pad"
      style={{ padding: "100px 40px", maxWidth: 1100, margin: "0 auto" }}
    >
      <div style={{ textAlign: "center", marginBottom: 64 }}>
        <p
          style={{
            color: "#6366f1",
            fontSize: 13,
            fontWeight: 600,
            letterSpacing: "0.1em",
            margin: "0 0 12px",
          }}
        >
          HOW IT WORKS
        </p>
        <h2
          className="section-title"
          style={{
            color: "#fff",
            fontSize: 44,
            fontWeight: 800,
            letterSpacing: "-1px",
            margin: "0 0 16px",
          }}
        >
          From upload to report in minutes
        </h2>
        <p style={{ color: "#9ca3af", fontSize: 18, margin: 0 }}>
          A simple four-step process to check your work before your professor
          does.
        </p>
      </div>
      <div
        className="how-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 24,
        }}
      >
        {steps.map((step, i) => (
          <div
            key={i}
            style={{
              background: "#0d0d14",
              border: "1px solid #1f1f2e",
              borderRadius: 16,
              padding: 28,
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 16,
                right: 16,
                color: "#1f1f2e",
                fontSize: 48,
                fontWeight: 800,
                lineHeight: 1,
                userSelect: "none",
              }}
            >
              {step.number}
            </div>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: "rgba(99,102,241,0.1)",
                border: "1px solid rgba(99,102,241,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#818cf8",
                marginBottom: 20,
              }}
            >
              {step.icon}
            </div>
            <h3
              style={{
                color: "#fff",
                fontSize: 16,
                fontWeight: 700,
                margin: "0 0 8px",
              }}
            >
              {step.title}
            </h3>
            <p
              style={{
                color: "#6b7280",
                fontSize: 14,
                lineHeight: 1.6,
                margin: 0,
              }}
            >
              {step.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Features() {
  const features = [
    {
      title: "AI Content Detection",
      description:
        "Every sentence is scored for AI probability using advanced linguistic analysis calibrated to match Turnitin's detection methodology.",
      icon: (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <path d="M8 21h8M12 17v4" />
        </svg>
      ),
      badge: "Core feature",
    },
    {
      title: "Sentence-Level Breakdown",
      description:
        "See exactly which sentences are flagged as AI-generated with individual probability scores and colour-coded highlights.",
      icon: (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      badge: "Core feature",
    },
    {
      title: "Confidence Ratings",
      description:
        "Every report includes a confidence level and false positive risk assessment so you know how reliable the result is.",
      icon: (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
      badge: "Coming soon",
    },
    {
      title: "Similarity Detection",
      description:
        "Check your document for plagiarism against a vast database of academic sources, books, and web content.",
      icon: (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
      ),
      badge: "Coming soon",
    },
    {
      title: "Upload Anonymity",
      description:
        "Your documents are never shared with third parties or added to any academic database.",
      icon: (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0110 0v4" />
        </svg>
      ),
      badge: "Privacy",
    },
    {
      title: "Instant Results",
      description:
        "Most documents are analysed and returned within 30 seconds, so you can check and revise without waiting.",
      icon: (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M12 6v6l4 2" />
        </svg>
      ),
      badge: "Performance",
    },
  ];

  return (
    <section
      id="features"
      className="section-pad"
      style={{
        padding: "100px 40px",
        backgroundColor: "#0d0d14",
        borderTop: "1px solid #1f1f2e",
        borderBottom: "1px solid #1f1f2e",
      }}
    >
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 64 }}>
          <p
            style={{
              color: "#6366f1",
              fontSize: 13,
              fontWeight: 600,
              letterSpacing: "0.1em",
              margin: "0 0 12px",
            }}
          >
            FEATURES
          </p>
          <h2
            className="section-title"
            style={{
              color: "#fff",
              fontSize: 44,
              fontWeight: 800,
              letterSpacing: "-1px",
              margin: "0 0 16px",
            }}
          >
            Everything you need to submit with confidence
          </h2>
          <p style={{ color: "#9ca3af", fontSize: 18, margin: 0 }}>
            Built for students who want to know exactly what their professor
            will see.
          </p>
        </div>
        <div
          className="features-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 24,
          }}
        >
          {features.map((feature, i) => (
            <div
              key={i}
              style={{
                background: "#0a0a0f",
                border: "1px solid #1f1f2e",
                borderRadius: 16,
                padding: 28,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: 16,
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 10,
                    background: "rgba(99,102,241,0.1)",
                    border: "1px solid rgba(99,102,241,0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#818cf8",
                  }}
                >
                  {feature.icon}
                </div>
                <span
                  style={{
                    background:
                      feature.badge === "Coming soon"
                        ? "rgba(251,191,36,0.1)"
                        : "rgba(99,102,241,0.1)",
                    color:
                      feature.badge === "Coming soon" ? "#fbbf24" : "#818cf8",
                    fontSize: 11,
                    fontWeight: 600,
                    padding: "3px 10px",
                    borderRadius: 20,
                    letterSpacing: "0.05em",
                  }}
                >
                  {feature.badge.toUpperCase()}
                </span>
              </div>
              <h3
                style={{
                  color: "#fff",
                  fontSize: 16,
                  fontWeight: 700,
                  margin: "0 0 8px",
                }}
              >
                {feature.title}
              </h3>
              <p
                style={{
                  color: "#6b7280",
                  fontSize: 14,
                  lineHeight: 1.6,
                  margin: 0,
                }}
              >
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  const plans = [
    {
      name: "Free",
      price: "Free",
      description: "Get started with basic AI detection.",
      features: [
        { text: "AI Detection Report", included: true },
        { text: "Sentence-Level Breakdown", included: true },
        { text: "1 Upload Per Day", included: true },
        { text: "Upload Anonymity", included: true },
        { text: "Similarity Report", included: false },
        { text: "Unlimited Uploads", included: false },
        { text: "Priority Processing", included: false },
      ],
      cta: "Get started",
      href: "/signup",
      featured: false,
    },
    {
      name: "Pro",
      price: "£8",
      period: "/month",
      description: "Everything you need for full document checking.",
      features: [
        { text: "AI Detection Report", included: true },
        { text: "Sentence-Level Breakdown", included: true },
        { text: "Unlimited Uploads", included: true },
        { text: "Upload Anonymity", included: true },
        { text: "Similarity Report", included: true },
        { text: "Priority Processing", included: true },
        { text: "24/7 Support", included: true },
      ],
      cta: "Get started",
      href: "/signup",
      featured: true,
    },
    {
      name: "Credits",
      price: "£2.99",
      period: "/upload",
      description: "Pay per use, no subscription needed.",
      features: [
        { text: "AI Detection Report", included: true },
        { text: "Sentence-Level Breakdown", included: true },
        { text: "Similarity Report", included: true },
        { text: "Upload Anonymity", included: true },
        { text: "Priority Processing", included: true },
        { text: "No Expiry", included: true },
        { text: "Unlimited Uploads", included: false },
      ],
      cta: "Buy credits",
      href: "/signup",
      featured: false,
    },
  ];

  return (
    <section
      id="pricing"
      className="section-pad"
      style={{ padding: "100px 40px", maxWidth: 1100, margin: "0 auto" }}
    >
      <div style={{ textAlign: "center", marginBottom: 64 }}>
        <p
          style={{
            color: "#6366f1",
            fontSize: 13,
            fontWeight: 600,
            letterSpacing: "0.1em",
            margin: "0 0 12px",
          }}
        >
          PRICING
        </p>
        <h2
          className="section-title"
          style={{
            color: "#fff",
            fontSize: 44,
            fontWeight: 800,
            letterSpacing: "-1px",
            margin: "0 0 16px",
          }}
        >
          Choose your plan
        </h2>
        <p style={{ color: "#9ca3af", fontSize: 18, margin: 0 }}>
          Start free, upgrade when you need more.
        </p>
      </div>
      <div
        className="pricing-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 24,
          alignItems: "start",
        }}
      >
        {plans.map((plan, i) => (
          <div
            key={i}
            style={{
              background: "#0d0d14",
              border: plan.featured ? "2px solid #6366f1" : "1px solid #1f1f2e",
              borderRadius: 20,
              padding: 32,
              position: "relative",
            }}
          >
            {plan.featured && (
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
                {plan.name}
              </h3>
              <p style={{ color: "#6b7280", fontSize: 14, margin: "0 0 20px" }}>
                {plan.description}
              </p>
              <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
                <span style={{ color: "#fff", fontSize: 36, fontWeight: 800 }}>
                  {plan.price}
                </span>
                {plan.period && (
                  <span style={{ color: "#6b7280", fontSize: 15 }}>
                    {plan.period}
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
              {plan.features.map((feature, j) => (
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
            <Link
              href={plan.href}
              style={{
                display: "block",
                textAlign: "center",
                padding: "12px",
                background: plan.featured
                  ? "linear-gradient(135deg, #6366f1, #8b5cf6)"
                  : "transparent",
                border: plan.featured ? "none" : "1px solid #2a2a3d",
                borderRadius: 10,
                color: plan.featured ? "#fff" : "#9ca3af",
                fontSize: 14,
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              {plan.cta} →
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}

function FAQ() {
  const [open, setOpen] = useState<number | null>(null);

  const faqs = [
    {
      question: "How accurate is Checkmate's AI detection?",
      answer:
        "Checkmate uses Claude AI with a detection methodology calibrated to match Turnitin's results. In our testing, scores are typically within 5% of Turnitin's AI detection score. No detector is 100% accurate — we recommend using Checkmate as a guide, not a guarantee.",
    },
    {
      question: "Will my document be added to any database?",
      answer:
        "No. Your documents are never stored permanently or added to any academic database. Files are processed and the text is deleted after analysis. Only the report results are saved to your account.",
    },
    {
      question: "What file types are supported?",
      answer:
        "Currently Checkmate supports PDF files. Support for Word documents (.docx) is coming soon.",
    },
    {
      question: "How long does analysis take?",
      answer:
        "Most documents are analysed within 30-60 seconds depending on length. Longer documents may take up to 2 minutes.",
    },
    {
      question: "What is a false positive?",
      answer:
        "A false positive is when the detector flags a sentence as AI-written when it was actually written by a human. Formal academic writing can sometimes trigger false positives. Checkmate includes a false positive risk rating in every report to help you interpret results.",
    },
    {
      question: "Does Checkmate work for all subjects?",
      answer:
        "Yes — Checkmate analyses linguistic patterns rather than subject-specific content, so it works across all academic disciplines including sciences, humanities, business, and engineering.",
    },
  ];

  return (
    <section
      id="faq"
      className="section-pad"
      style={{
        padding: "100px 40px",
        backgroundColor: "#0d0d14",
        borderTop: "1px solid #1f1f2e",
      }}
    >
      <div style={{ maxWidth: 720, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 64 }}>
          <p
            style={{
              color: "#6366f1",
              fontSize: 13,
              fontWeight: 600,
              letterSpacing: "0.1em",
              margin: "0 0 12px",
            }}
          >
            FAQ
          </p>
          <h2
            className="section-title"
            style={{
              color: "#fff",
              fontSize: 44,
              fontWeight: 800,
              letterSpacing: "-1px",
              margin: "0 0 16px",
            }}
          >
            Frequently asked questions
          </h2>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {faqs.map((faq, i) => (
            <div
              key={i}
              style={{
                background: "#0a0a0f",
                border: "1px solid #1f1f2e",
                borderRadius: 12,
                overflow: "hidden",
              }}
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                style={{
                  width: "100%",
                  padding: "18px 24px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  background: "transparent",
                  border: "none",
                  color: "#fff",
                  fontSize: 15,
                  fontWeight: 500,
                  cursor: "pointer",
                  textAlign: "left",
                  gap: 16,
                }}
              >
                {faq.question}
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#6b7280"
                  strokeWidth="2"
                  style={{
                    flexShrink: 0,
                    transform: open === i ? "rotate(180deg)" : "rotate(0)",
                    transition: "transform 0.2s",
                  }}
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>
              {open === i && (
                <div style={{ padding: "0 24px 18px" }}>
                  <p
                    style={{
                      color: "#9ca3af",
                      fontSize: 14,
                      lineHeight: 1.7,
                      margin: 0,
                    }}
                  >
                    {faq.answer}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer
      style={{
        borderTop: "1px solid #1f1f2e",
        padding: "40px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 16,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div
          style={{
            width: 28,
            height: 28,
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            borderRadius: 7,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="2.5"
          >
            <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <span style={{ color: "#6b7280", fontSize: 14 }}>
          © 2026 Checkmate. All rights reserved.
        </span>
      </div>
      <div style={{ display: "flex", gap: 24 }}>
        {["Privacy", "Terms", "Contact"].map((item) => (
          <a
            key={item}
            href="#"
            style={{ color: "#6b7280", fontSize: 14, textDecoration: "none" }}
          >
            {item}
          </a>
        ))}
      </div>
    </footer>
  );
}

export default function HomePage() {
  return (
    <div style={{ backgroundColor: "#0a0a0f", minHeight: "100vh" }}>
      <style>{`
        @media (max-width: 768px) {
          .hero-title { font-size: 40px !important; letter-spacing: -1px !important; }
          .hero-section { padding: 100px 20px 60px !important; }
          .how-grid { grid-template-columns: 1fr 1fr !important; }
          .features-grid { grid-template-columns: 1fr !important; }
          .pricing-grid { grid-template-columns: 1fr !important; }
          .nav-links { display: none !important; }
          .nav-bar { padding: 0 20px !important; }
          .section-pad { padding: 60px 20px !important; }
          .section-title { font-size: 28px !important; }
        }
        @media (max-width: 480px) {
          .how-grid { grid-template-columns: 1fr !important; }
          .hero-title { font-size: 32px !important; }
        }
      `}</style>
      <Navbar />
      <Hero />
      <HowItWorks />
      <Features />
      <Pricing />
      <FAQ />
      <Footer />
    </div>
  );
}
