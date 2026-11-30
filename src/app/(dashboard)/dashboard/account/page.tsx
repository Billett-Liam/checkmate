"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Field from "@/components/Field";
import { createClient } from "@/lib/supabase";

type Message = { ok: boolean; text: string } | null;

function Notice({ message }: { message: Message }) {
  if (!message) return null;
  return <p role={message.ok ? "status" : "alert"} className={`notice ${message.ok ? "notice-ok" : "notice-error"}`}>{message.text}</p>;
}

export default function AccountPage() {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [plan, setPlan] = useState("free");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState<"" | "name" | "password" | "cancel">("");
  const [nameMsg, setNameMsg] = useState<Message>(null);
  const [passwordMsg, setPasswordMsg] = useState<Message>(null);
  const [cancelMsg, setCancelMsg] = useState<Message>(null);
  const [confirming, setConfirming] = useState(false);

  const load = useCallback(async () => {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return setState("error");
      const { data, error } = await supabase.from("profiles").select("full_name, plan").eq("id", user.id).single();
      if (error || !data) return setState("error");
      setUserId(user.id);
      setEmail(user.email ?? "");
      setName(data.full_name ?? "");
      setPlan(data.plan ?? "free");
      setState("ready");
    } catch {
      setState("error");
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    setBusy("name");
    const { data, error } = await createClient().from("profiles").update({ full_name: name.trim() }).eq("id", userId).select("id");
    setNameMsg(error || !data?.length ? { ok: false, text: "Your name couldn't be saved. Try again." } : { ok: true, text: "Name saved." });
    setBusy("");
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) return setPasswordMsg({ ok: false, text: "The two passwords don't match." });
    setBusy("password");
    const { error } = await createClient().auth.updateUser({ password });
    setPasswordMsg(error ? { ok: false, text: error.message } : { ok: true, text: "Password changed." });
    if (!error) {
      setPassword("");
      setConfirm("");
    }
    setBusy("");
  }

  async function cancel() {
    setBusy("cancel");
    try {
      const res = await fetch("/api/stripe/cancel", { method: "POST" });
      if (!res.ok) throw new Error();
      setCancelMsg({ ok: true, text: "Subscription cancelled. You keep Pro until the end of the period you've paid for." });
      setConfirming(false);
    } catch {
      setCancelMsg({ ok: false, text: "Your subscription couldn't be cancelled. Try again." });
    }
    setBusy("");
  }

  if (state === "loading") return <div role="status" aria-label="Loading account" className="skeleton narrow"><i /><i /><i /></div>;
  if (state === "error") {
    return (
      <div role="alert" className="notice notice-error notice-row">
        <span>Your account couldn&apos;t be loaded.</span>
        <button className="btn btn-danger" onClick={() => { setState("loading"); load(); }}>Try again</button>
      </div>
    );
  }

  return (
    <div className="narrow">
      <div className="page-head"><h1>Account</h1></div>

      <section className="panel">
        <h2>Profile</h2>
        <form className="stack" onSubmit={saveName}>
          <Field label="Full name" autoComplete="name" maxLength={100} required value={name} onChange={(e) => setName(e.target.value)} />
          <Field label="Email" type="email" value={email} disabled hint="Email can't be changed." />
          <Notice message={nameMsg} />
          <button className="btn btn-primary" disabled={busy === "name"}>{busy === "name" ? "Saving…" : "Save name"}</button>
        </form>
      </section>

      <section className="panel">
        <h2>Password</h2>
        <form className="stack" onSubmit={savePassword}>
          <Field label="New password" hint="At least 6 characters" type="password" autoComplete="new-password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
          <Field label="Confirm new password" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          <Notice message={passwordMsg} />
          <button className="btn btn-secondary" disabled={busy === "password"}>{busy === "password" ? "Changing…" : "Change password"}</button>
        </form>
      </section>

      <section className="panel">
        <h2>Plan</h2>
        <div className="stack">
          {plan === "pro" ? (
            <>
              <p>You&apos;re on Pro, £8/month.</p>
              <Notice message={cancelMsg} />
              {confirming ? (
                <>
                  <p>You&apos;ll keep Pro until the end of the period you&apos;ve paid for, then move to Free.</p>
                  <div className="actions">
                    <button className="btn btn-danger" onClick={cancel} disabled={busy === "cancel"}>{busy === "cancel" ? "Cancelling…" : "Cancel subscription"}</button>
                    <button className="btn btn-secondary" onClick={() => setConfirming(false)} disabled={busy === "cancel"}>Keep Pro</button>
                  </div>
                </>
              ) : (
                !cancelMsg?.ok && <button className="btn btn-danger" onClick={() => setConfirming(true)}>Cancel subscription…</button>
              )}
            </>
          ) : (
            <>
              <p>You&apos;re on Free.</p>
              <Link className="btn btn-secondary" href="/dashboard/plans">See plans</Link>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
