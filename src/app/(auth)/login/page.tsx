"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Field from "@/components/Field";
import { afterAuth } from "@/lib/plans";
import { useSearch } from "@/lib/use-search";
import { createClient } from "@/lib/supabase";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const search = useSearch();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { error } = await createClient().auth.signInWithPassword({ email, password });
      if (!error) return router.push(afterAuth(window.location.search));
      setError(error.message);
    } catch {
      setError("Sign-in couldn't be reached. Check your connection and try again.");
    }
    setLoading(false);
  }

  return (
    <>
      <h1>Sign in</h1>
      {search.includes("confirm=failed") && (
        <p role="alert" className="notice notice-error">
          That confirmation link didn&apos;t work. It may have expired or already been used. Try signing in; if your email still isn&apos;t confirmed, sign up again to get a new link.
        </p>
      )}
      <form className="stack" onSubmit={submit}>
        <Field label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label="Password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p role="alert" className="notice notice-error">{error}</p>}
        <button className="btn btn-primary" disabled={loading}>{loading ? "Signing in…" : "Sign in"}</button>
      </form>
      <p className="auth-foot"><Link className="link" href="/forgot-password">Forgot your password?</Link></p>
      <p className="auth-foot">New to Checkmate? <Link className="link" href={`/signup${search}`}>Create an account</Link></p>
    </>
  );
}
