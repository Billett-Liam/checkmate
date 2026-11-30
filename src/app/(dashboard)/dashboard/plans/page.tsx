"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearch } from "@/lib/use-search";
import Tick from "@/components/Tick";
import { PLANS } from "@/lib/plans";
import { createClient } from "@/lib/supabase";

const LOAD_TIMEOUT_MS = 10_000;
const CHECKOUT_TIMEOUT_MS = 20_000;

type LoadResult =
  | { status: "ready"; plan: string; credits: number }
  | { status: "error" }
  | { status: "signed-out" };

type CheckoutFailure = {
  type: "pro" | "credits";
  message: string;
  signIn?: boolean;
};

async function fetchPlan(): Promise<LoadResult> {
  const supabase = createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (!user) {
    // A network failure also returns no user, so only treat a real auth
    // rejection as signed out.
    const signedOut =
      !authError ||
      authError.name === "AuthSessionMissingError" ||
      authError.status === 401 ||
      authError.status === 403;
    return { status: signedOut ? "signed-out" : "error" };
  }
  const { data, error } = await supabase
    .from("profiles")
    .select("plan, credits")
    .eq("id", user.id)
    .single();
  // Never fall back to Free: a Pro user would be offered Pro again.
  if (error || !data) return { status: "error" };
  const credits = Number(data.credits);
  return {
    status: "ready",
    plan: data.plan ?? "free",
    credits: Number.isFinite(credits) ? Math.max(0, Math.floor(credits)) : 0,
  };
}

async function loadPlan(): Promise<LoadResult> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<LoadResult>((resolve) => {
    timer = setTimeout(() => resolve({ status: "error" }), LOAD_TIMEOUT_MS);
  });
  try {
    return await Promise.race([fetchPlan(), timeout]);
  } catch (err) {
    console.error("Plan load error:", err);
    return { status: "error" };
  } finally {
    clearTimeout(timer);
  }
}

export default function PlansPage() {
  const [status, setStatus] = useState<"loading" | LoadResult["status"]>(
    "loading",
  );
  const [plan, setPlan] = useState("free");
  const [credits, setCredits] = useState(0);
  const [checkingOut, setCheckingOut] = useState<string | null>(null);
  const [failure, setFailure] = useState<CheckoutFailure | null>(null);
  const chosen = new URLSearchParams(useSearch()).get("plan");
  const inFlight = useRef(false);
  const latestLoad = useRef(0);

  const refresh = useCallback(async () => {
    const id = ++latestLoad.current;
    const result = await loadPlan();
    if (id !== latestLoad.current) return;
    if (result.status === "ready") {
      setPlan(result.plan);
      setCredits(result.credits);
    }
    setStatus(result.status);
  }, []);

  useEffect(() => {
    const loads = latestLoad;
    const start = setTimeout(refresh, 0);
    // Returning from Stripe with Back can restore this page mid-checkout.
    function onPageShow(event: PageTransitionEvent) {
      if (!event.persisted) return;
      inFlight.current = false;
      setCheckingOut(null);
      setFailure(null);
      setStatus("loading");
      refresh();
    }
    window.addEventListener("pageshow", onPageShow);
    return () => {
      clearTimeout(start);
      loads.current++; // ignore results that arrive after unmount
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [refresh]);

  function retry() {
    setStatus("loading");
    refresh();
  }

  async function handleCheckout(type: "pro" | "credits") {
    if (inFlight.current || status !== "ready") return;
    inFlight.current = true;
    setCheckingOut(type);
    setFailure(null);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), CHECKOUT_TIMEOUT_MS);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
        signal: controller.signal,
      });
      // Error pages from a proxy or crash may not be JSON.
      const body = await res.json().catch(() => null);

      if (res.ok && typeof body?.url === "string") {
        if (new URL(body.url).protocol === "https:") {
          window.location.assign(body.url);
          return; // stay locked while the browser leaves the page
        }
      }
      if (res.status === 401) {
        setFailure({
          type,
          message: "You've been signed out, so checkout didn't open.",
          signIn: true,
        });
      } else if (res.status === 409) {
        setFailure({
          type,
          message:
            "You already have a Pro subscription, so checkout didn't open. If Pro isn't showing yet, reload this page in a minute.",
        });
        refresh();
      } else {
        setFailure({
          type,
          message: "Checkout couldn't be opened. Try again in a moment.",
        });
      }
    } catch (err) {
      console.error("Checkout error:", err);
      setFailure({
        type,
        message:
          "Checkout couldn't be opened. Check your connection and try again.",
      });
    } finally {
      clearTimeout(timer);
    }
    inFlight.current = false;
    setCheckingOut(null);
  }

  const known = status === "ready";
  const isPro = known && plan === "pro";

  if (status === "loading") {
    return (
      <div role="status" className="skeleton">
        <span className="hint">Loading your plan…</span>
        <i /><i /><i />
      </div>
    );
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Plans</h1>
          <p>
            Every plan includes an AI report and a similarity report.
            {known && !isPro && credits === 0 && " You're on Free, with 1 scan a day."}
          </p>
        </div>
      </div>

      {!known && (
        <div role="alert" className="notice notice-error notice-row">
          <div>
            <strong>{status === "signed-out" ? "You're signed out" : "Your plan couldn't be loaded"}</strong>
            <p>
              {status === "signed-out"
                ? "Sign in to see your plan or buy one."
                : "Buying is paused so you aren't charged for a plan you already have."}
            </p>
          </div>
          {status === "signed-out" ? (
            <a href="/login" className="btn btn-danger">Sign in</a>
          ) : (
            <button type="button" onClick={retry} className="btn btn-danger">Try again</button>
          )}
        </div>
      )}
      {isPro && <p className="notice"><strong>You&apos;re on Pro.</strong> Unlimited scans, with both reports.</p>}
      {known && credits > 0 && !isPro && (
        <p className="notice">
          <strong>{credits.toLocaleString("en-GB")} credit{credits !== 1 ? "s" : ""} remaining.</strong>{" "}
          Each credit covers one scan, and is used before your free daily scan.
        </p>
      )}

      <div className="plans">
        <div className="plans-grid">
          {PLANS.map((p) => {
            const current = known && (p.id === "pro" ? isPro : p.id === "free" && !isPro);
            const type = p.id === "free" ? null : p.id;
            const label = current ? "Current plan" : p.id === "pro" ? "Upgrade to Pro" : "Buy 1 credit";
            return (
              <div className="plan-card" key={p.id} data-chosen={chosen === p.id || undefined}>
                <div>
                  <h2>{p.name}</h2>
                  <p className="plan-desc">
                    {p.id === "credits" && isPro
                      ? "Pro scans don't use credits. Any you buy are kept for after Pro ends."
                      : p.description}
                  </p>
                  <p className="plan-price">{p.price}<small> {p.period}</small></p>
                </div>
                <ul className="plan-features">
                  {p.features.map((f) => <li key={f.text} className={f.included ? undefined : "off"}><Tick on={f.included} />{f.text}</li>)}
                </ul>
                <div className="plan-action">
                  {chosen === p.id && !current && <p>The plan you chose</p>}
                  {type === null ? (
                    current && <strong>Current plan</strong>
                  ) : (
                    <button
                      className={`btn ${p.id === "pro" ? "btn-primary" : "btn-secondary"}`}
                      onClick={() => handleCheckout(type)}
                      disabled={!known || current || checkingOut !== null}
                    >
                      {checkingOut === type ? "Opening Stripe checkout…" : label}
                    </button>
                  )}
                  {failure !== null && failure.type === type && (
                    <p role="alert" className="notice notice-error">
                      {failure.message}
                      {failure.signIn && <> <a className="link" href="/login">Sign in</a></>}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <p className="hint" style={{ marginTop: 16 }}>Pro renews monthly until you cancel. Have a discount code for credits? Enter it at checkout. <a className="link" href="/terms#cancel">Cancelling and refunds</a></p>
    </>
  );
}
