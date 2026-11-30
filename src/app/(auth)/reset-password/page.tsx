"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Field from "@/components/Field";
import { createClient } from "@/lib/supabase";

export default function ResetPasswordPage() {
  const [ready, setReady] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  // The browser client exchanges the code in the link while it initialises,
  // and getSession waits for that.
  useEffect(() => {
    let active = true;
    createClient()
      .auth.getSession()
      .then(({ data }) => active && setReady(Boolean(data.session)))
      .catch(() => active && setReady(false));
    return () => {
      active = false;
    };
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) return setError("The two passwords don't match.");
    setSaving(true);
    setError("");
    try {
      const { error } = await createClient().auth.updateUser({ password });
      if (!error) return router.push("/dashboard");
      setError(error.message);
    } catch {
      setError("Your password couldn't be saved. Check your connection and try again.");
    }
    setSaving(false);
  }

  return (
    <>
      <h1>Choose a new password</h1>
      {ready === null && <p role="status">Checking your link…</p>}
      {ready === false && (
        <>
          <p role="alert">This link has expired or was opened in a different browser.</p>
          <p className="auth-foot"><Link className="btn btn-primary" href="/forgot-password">Send a new link</Link></p>
        </>
      )}
      {ready && (
        <form className="stack" onSubmit={submit}>
          <Field label="New password" hint="At least 6 characters" type="password" autoComplete="new-password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
          <Field label="Confirm new password" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          {error && <p role="alert" className="notice notice-error">{error}</p>}
          <button className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : "Save password"}</button>
        </form>
      )}
    </>
  );
}
