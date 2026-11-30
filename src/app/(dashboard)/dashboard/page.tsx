"use client";

import { useCallback, useEffect, useState } from "react";
import SubmissionsTable from "@/components/dashboard/SubmissionsTable";
import UploadModal from "@/components/dashboard/UploadModal";
import { createClient } from "@/lib/supabase";
import type { Submission } from "@/types";

interface Profile {
  plan: string | null;
  credits: number | null;
  daily_scans_used: number | null;
  last_scan_date: string | null;
}

function allowance(p: Profile): string {
  if (p.plan === "pro") return "Pro: unlimited scans.";
  const credits = p.credits ?? 0;
  if (credits > 0) return `${credits.toLocaleString("en-GB")} credit${credits === 1 ? "" : "s"} left.`;
  // The stored count belongs to last_scan_date, so it resets by itself each day.
  const today = new Date().toISOString().slice(0, 10);
  const used = p.last_scan_date === today ? (p.daily_scans_used ?? 0) : 0;
  return used >= 1 ? "Today's free scan is used." : "1 free scan left today.";
}

async function load() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("No user");
  const [docs, profile] = await Promise.all([
    supabase
      .from("submissions")
      .select("id, user_id, file_name, file_url, status, ai_score, similarity_score, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase.from("profiles").select("plan, credits, daily_scans_used, last_scan_date").eq("id", user.id).single(),
  ]);
  if (docs.error) throw docs.error;
  // A stuck scan is ended and refunded on the server; the next poll shows it.
  const limit = Date.now() - 10 * 60_000;
  if (docs.data.some((d) => d.status === "processing" && Date.parse(d.created_at) < limit)) {
    fetch("/api/process/recover", { method: "POST" }).catch(() => {});
  }
  return { docs: docs.data as Submission[], profile: profile.data as Profile | null };
}

export default function DashboardPage() {
  const [docs, setDocs] = useState<Submission[] | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState("");
  const [paid, setPaid] = useState("");
  const [uploading, setUploading] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const result = await load();
      setDocs(result.docs);
      setProfile(result.profile);
      setError("");
    } catch {
      setError("Your documents couldn't be loaded.");
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      const query = new URLSearchParams(window.location.search);
      if (query.get("upgrade") === "success") setPaid("Payment received. Pro is being switched on, which can take a minute.");
      if (query.get("credits") === "success") setPaid("Payment received. Your credit will appear here within a minute.");
      refresh();
    }, 0);
    return () => clearTimeout(timer);
  }, [refresh]);

  const waiting = docs?.some((d) => d.status === "pending" || d.status === "processing") || paid !== "";
  useEffect(() => {
    if (!waiting) return;
    const id = setInterval(refresh, 5000);
    const stop = setTimeout(() => clearInterval(id), 15 * 60_000);
    return () => {
      clearInterval(id);
      clearTimeout(stop);
    };
  }, [waiting, refresh]);

  async function remove(doc: Submission) {
    const supabase = createClient();
    const marker = "/storage/v1/object/public/submissions/";
    const at = doc.file_url.indexOf(marker);
    const path = at === -1 ? doc.file_url : decodeURIComponent(doc.file_url.slice(at + marker.length));
    // File first: a failure leaves the row, so the document can still be deleted.
    const { error: fileError } = await supabase.storage.from("submissions").remove([path]);
    const { data, error: rowError } = fileError
      ? { data: null, error: fileError }
      : await supabase.from("submissions").delete().eq("id", doc.id).select("id");
    if (rowError || !data?.length) return setError(`${doc.file_name} couldn't be deleted.`);
    setDocs((d) => d?.filter((x) => x.id !== doc.id) ?? null);
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Documents</h1>
          {profile && <p>{allowance(profile)}</p>}
        </div>
        <button className="btn btn-primary" onClick={() => setUploading(true)}>Check a document</button>
      </div>

      {paid && <p role="status" className="notice notice-ok" style={{ marginBottom: 20 }}>{paid}</p>}
      {error && (
        <div role="alert" className="notice notice-error notice-row" style={{ marginBottom: 20 }}>
          <span>{error}</span>
          <button className="btn btn-danger" onClick={refresh}>Try again</button>
        </div>
      )}

      {docs === null && !error && <div role="status" aria-label="Loading documents" className="skeleton"><i /><i /><i /></div>}
      {docs?.length === 0 && (
        <div className="empty">
          <h2>Upload your first draft</h2>
          <p>You&apos;ll get an AI report with the sentences most likely to be flagged, and a similarity report.</p>
          <button className="btn btn-secondary" onClick={() => setUploading(true)}>Choose a PDF</button>
        </div>
      )}
      {docs && docs.length > 0 && <SubmissionsTable submissions={docs} onDelete={remove} />}

      {uploading && <UploadModal onClose={() => setUploading(false)} onChange={refresh} />}
    </>
  );
}
