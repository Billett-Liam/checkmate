"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSearch } from "@/lib/use-search";
import Field from "@/components/Field";
import { afterAuth } from "@/lib/plans";
import { createClient } from "@/lib/supabase";

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const search = useSearch();
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) return setError("The two passwords don't match.");
    setLoading(true);
    setError("");
    try {
      const { data, error } = await createClient().auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName.trim() },
          emailRedirectTo: `${window.location.origin}/auth/confirm?next=${encodeURIComponent(afterAuth(window.location.search))}`,
        },
      });
      if (error) setError(error.message);
      else if (data.session) return router.push(afterAuth(window.location.search));
      else setSent(true);
    } catch {
      setError("Sign-up couldn't be reached. Check your connection and try again.");
    }
    setLoading(false);
  }

  if (sent) {
    return (
      <>
        <h1>Check your email</h1>
        <p role="status">Open the confirmation link sent to <strong>{email}</strong> to finish creating your account.</p>
        <p className="auth-foot"><Link className="link" href={`/login${search}`}>Back to sign in</Link></p>
      </>
    );
  }

  return (
    <>
      <h1>Create an account</h1>
      <form className="stack" onSubmit={submit}>
        <Field label="Full name" autoComplete="name" required maxLength={100} value={fullName} onChange={(e) => setFullName(e.target.value)} />
        <Field label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label="Password" hint="At least 6 characters" type="password" autoComplete="new-password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
        <Field label="Confirm password" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        {error && <p role="alert" className="notice notice-error">{error}</p>}
        <p className="hint">
          By creating an account you agree to the <Link className="link" href="/terms">terms</Link>. The <Link className="link" href="/privacy">privacy page</Link> explains how your data is used.
        </p>
        <button className="btn btn-primary" disabled={loading}>{loading ? "Creating account…" : "Create account"}</button>
      </form>
      <p className="auth-foot">Already have an account? <Link className="link" href={`/login${search}`}>Sign in</Link></p>
    </>
  );
}
