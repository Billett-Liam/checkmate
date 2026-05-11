"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase";
import Link from "next/link";

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const supabase = createClient();

  async function handleSignup() {
    setLoading(true);
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      setSuccess(true);
    }
  }

  const inputStyle = {
    width: "100%",
    boxSizing: "border-box" as const,
    background: "#0d0d14",
    border: "1px solid #2a2a3d",
    borderRadius: 10,
    padding: "10px 14px",
    color: "#fff",
    fontSize: 14,
    outline: "none",
    transition: "border-color 0.15s",
  };

  if (success) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-4"
        style={{ backgroundColor: "#0a0a0f" }}
      >
        <div
          style={{
            background: "#111118",
            border: "1px solid #1f1f2e",
            borderRadius: 16,
            padding: "40px 28px",
            maxWidth: 360,
            width: "100%",
            textAlign: "center",
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: "rgba(99,102,241,0.12)",
              border: "1px solid rgba(99,102,241,0.3)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 20px",
            }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#818cf8"
              strokeWidth="2.5"
            >
              <path d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2
            style={{
              color: "#fff",
              fontSize: 20,
              fontWeight: 700,
              margin: "0 0 8px",
            }}
          >
            Check your email
          </h2>
          <p style={{ color: "#6b7280", fontSize: 14, margin: 0 }}>
            We sent a confirmation link to{" "}
            <span style={{ color: "#9ca3af" }}>{email}</span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        backgroundColor: "#0a0a0f",
        backgroundImage: `
          linear-gradient(rgba(99,102,241,0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(99,102,241,0.03) 1px, transparent 1px)
        `,
        backgroundSize: "48px 48px",
      }}
    >
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2.5 mb-6">
            <div
              style={{
                width: 36,
                height: 36,
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                borderRadius: 10,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width="18"
                height="18"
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
                fontSize: 20,
                fontWeight: 700,
                letterSpacing: "-0.5px",
              }}
            >
              Checkmate
            </span>
          </div>
          <h1
            style={{
              color: "#fff",
              fontSize: 26,
              fontWeight: 700,
              letterSpacing: "-0.5px",
              margin: "0 0 6px",
            }}
          >
            Create an account
          </h1>
          <p style={{ color: "#6b7280", fontSize: 14, margin: 0 }}>
            Start checking your work today
          </p>
        </div>

        {/* Card */}
        <div
          style={{
            background: "#111118",
            border: "1px solid #1f1f2e",
            borderRadius: 16,
            padding: "28px 28px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {[
              {
                label: "Full Name",
                type: "text",
                value: fullName,
                setter: setFullName,
                placeholder: "Full name",
              },
              {
                label: "Email",
                type: "email",
                value: email,
                setter: setEmail,
                placeholder: "you@example.com",
              },
              {
                label: "Password",
                type: "password",
                value: password,
                setter: setPassword,
                placeholder: "••••••••",
              },
              {
                label: "Confirm Password",
                type: "password",
                value: confirmPassword,
                setter: setConfirmPassword,
                placeholder: "••••••••",
              },
            ].map(({ label, type, value, setter, placeholder }) => (
              <div key={label}>
                <label
                  style={{
                    display: "block",
                    color: "#9ca3af",
                    fontSize: 13,
                    fontWeight: 500,
                    marginBottom: 6,
                  }}
                >
                  {label}
                </label>
                <input
                  type={type}
                  value={value}
                  onChange={(e) => setter(e.target.value)}
                  placeholder={placeholder}
                  style={inputStyle}
                  onFocus={(e) => (e.target.style.borderColor = "#6366f1")}
                  onBlur={(e) => (e.target.style.borderColor = "#2a2a3d")}
                />
              </div>
            ))}

            {error && (
              <div
                style={{
                  background: "rgba(239,68,68,0.08)",
                  border: "1px solid rgba(239,68,68,0.2)",
                  borderRadius: 8,
                  padding: "10px 14px",
                  color: "#f87171",
                  fontSize: 13,
                }}
              >
                {error}
              </div>
            )}

            <button
              onClick={handleSignup}
              disabled={loading}
              style={{
                width: "100%",
                padding: "11px",
                background: loading
                  ? "#4338ca"
                  : "linear-gradient(135deg, #6366f1, #8b5cf6)",
                border: "none",
                borderRadius: 10,
                color: "#fff",
                fontSize: 14,
                fontWeight: 600,
                cursor: loading ? "not-allowed" : "pointer",
                opacity: loading ? 0.7 : 1,
                marginTop: 4,
              }}
            >
              {loading ? "Creating account..." : "Create account →"}
            </button>
          </div>
        </div>

        <p
          style={{
            textAlign: "center",
            color: "#6b7280",
            fontSize: 13,
            marginTop: 20,
          }}
        >
          Already have an account?{" "}
          <Link
            href="/login"
            style={{
              color: "#818cf8",
              textDecoration: "none",
              fontWeight: 500,
            }}
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
