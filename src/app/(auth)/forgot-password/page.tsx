"use client";

import { useState } from "react";
import Link from "next/link";
import Field from "@/components/Field";
import { createClient } from "@/lib/supabase";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    try {
      const { error } = await createClient().auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      setState(error ? "error" : "sent");
    } catch {
      setState("error");
    }
  }

  return (
    <>
      <h1>Reset your password</h1>
      {state === "sent" ? (
        <p role="status">If <strong>{email}</strong> has an account, a reset link is on its way. Open it in this browser.</p>
      ) : (
        <form className="stack" onSubmit={submit}>
          <Field label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          {state === "error" && <p role="alert" className="notice notice-error">The link couldn&apos;t be sent. Wait a minute and try again.</p>}
          <button className="btn btn-primary" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send reset link"}</button>
        </form>
      )}
      <p className="auth-foot"><Link className="link" href="/login">Back to sign in</Link></p>
    </>
  );
}
