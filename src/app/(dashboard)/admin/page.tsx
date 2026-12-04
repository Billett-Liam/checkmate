"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Stats from "@/components/admin/StatsCards";
import UsersTable, { type AdminUser } from "@/components/admin/UsersTable";
import { createClient } from "@/lib/supabase";

type Doc = { user_id: string; status: string; ai_score: number | null };
type State = "loading" | "denied" | "error" | { users: AdminUser[]; docs: Doc[] };

async function load(): Promise<State> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return "denied";
  const me = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (me.error) return "error";
  if (me.data.role !== "admin") return "denied";
  // Users can only read their own submissions, so everyone's comes from an
  // admin-only function that returns just these columns (reports contain essays).
  const [profiles, docs] = await Promise.all([
    supabase.from("profiles").select("id, email, full_name, role, created_at").order("created_at", { ascending: false }),
    supabase.rpc("admin_submissions"),
  ]);
  if (profiles.error || docs.error) return "error";
  const counts = new Map<string, number>();
  const rows = (docs.data ?? []) as Doc[];
  for (const d of rows) counts.set(d.user_id, (counts.get(d.user_id) ?? 0) + 1);
  return { docs: rows, users: profiles.data.map((p) => ({ ...p, submission_count: counts.get(p.id) ?? 0 })) };
}

export default function AdminPage() {
  const [state, setState] = useState<State>("loading");

  useEffect(() => {
    let active = true;
    load().catch((): State => "error").then((s) => active && setState(s));
    return () => {
      active = false;
    };
  }, []);

  if (state === "loading") return <div role="status" aria-label="Loading admin data" className="skeleton"><i /><i /><i /></div>;
  if (state === "denied" || state === "error") {
    return (
      <div className="empty">
        <h1 style={{ fontSize: 24 }}>{state === "denied" ? "Admins only" : "Admin data couldn't be loaded"}</h1>
        <p>{state === "denied" ? "Your account doesn't have access to this page." : "Reload the page to try again."}</p>
        <Link className="btn btn-secondary" href="/dashboard">Back to documents</Link>
      </div>
    );
  }

  const done = state.docs.filter((d) => d.status === "complete");
  const scores = done.flatMap((d) => (d.ai_score === null ? [] : [d.ai_score]));
  return (
    <>
      <div className="page-head"><h1>Admin</h1></div>
      <Stats
        totalUsers={state.users.length}
        totalSubmissions={state.docs.length}
        completedSubmissions={done.length}
        avgAiScore={scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null}
      />
      <UsersTable users={state.users} />
    </>
  );
}
