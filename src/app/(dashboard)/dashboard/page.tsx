"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase";
import { Submission } from "@/types";
import SubmissionsTable from "@/components/dashboard/SubmissionsTable";
import UploadModal from "@/components/dashboard/UploadModal";
import Link from "next/link";

interface Profile {
  full_name: string | null;
  plan: string;
  credits: number;
  daily_scans_used: number;
}

export default function DashboardPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const supabase = createClient();

  const fetchSubmissions = useCallback(async () => {
    const { data } = await supabase
      .from("submissions")
      .select("*")
      .order("created_at", { ascending: false });
    setSubmissions((data as Submission[]) ?? []);
    setLoading(false);
  }, [supabase]);

  const fetchProfile = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from("profiles")
      .select("full_name, plan, credits, daily_scans_used")
      .eq("id", user.id)
      .single();
    setProfile(data);
  }, [supabase]);

  useEffect(() => {
    fetchSubmissions();
    fetchProfile();
  }, [fetchSubmissions, fetchProfile]);

  useEffect(() => {
    const hasProcessing = submissions.some(
      (s) => s.status === "pending" || s.status === "processing",
    );
    if (!hasProcessing) return;
    const interval = setInterval(fetchSubmissions, 5000);
    return () => clearInterval(interval);
  }, [submissions, fetchSubmissions]);

  async function handleDelete(id: string) {
    await supabase.from("submissions").delete().eq("id", id);
    setSubmissions((prev) => prev.filter((s) => s.id !== id));
  }

  function PlanBadge() {
    if (!profile) return null;
    if (profile.plan === "pro") {
      return (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: "rgba(99,102,241,0.1)",
            border: "1px solid rgba(99,102,241,0.2)",
            borderRadius: 20,
            padding: "4px 12px",
          }}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="#818cf8"
            stroke="none"
          >
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
          <span style={{ color: "#818cf8", fontSize: 12, fontWeight: 600 }}>
            Pro
          </span>
        </div>
      );
    }
    if (profile.credits > 0) {
      return (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: "rgba(74,222,128,0.1)",
            border: "1px solid rgba(74,222,128,0.2)",
            borderRadius: 20,
            padding: "4px 12px",
          }}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#4ade80"
            strokeWidth="2.5"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
          <span style={{ color: "#4ade80", fontSize: 12, fontWeight: 600 }}>
            {profile.credits} credit{profile.credits !== 1 ? "s" : ""}
          </span>
        </div>
      );
    }
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          background: "rgba(107,114,128,0.1)",
          border: "1px solid rgba(107,114,128,0.2)",
          borderRadius: 20,
          padding: "4px 12px",
        }}
      >
        <span style={{ color: "#9ca3af", fontSize: 12, fontWeight: 600 }}>
          Free
        </span>
        <span style={{ color: "#4b5563", fontSize: 12 }}>
          · {Math.max(0, 1 - (profile.daily_scans_used ?? 0))} scan
          {1 - (profile.daily_scans_used ?? 0) !== 1 ? "s" : ""} left today
        </span>
      </div>
    );
  }

  return (
    <div>
      <style>{`
        @media (max-width: 768px) {
          .dashboard-header { flex-direction: column !important; align-items: flex-start !important; gap: 16px !important; }
          .dashboard-actions { width: 100%; justify-content: flex-start !important; }
          .stats-grid { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 480px) {
          .stats-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>

      {/* Header */}
      <div
        className="dashboard-header"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 32,
        }}
      >
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 4,
              flexWrap: "wrap",
            }}
          >
            <h1
              style={{
                color: "#fff",
                fontSize: 24,
                fontWeight: 700,
                margin: 0,
                letterSpacing: "-0.5px",
              }}
            >
              {profile?.full_name
                ? `Hey, ${profile.full_name.split(" ")[0]} 👋`
                : "Documents"}
            </h1>
            <PlanBadge />
          </div>
          <p style={{ color: "#6b7280", fontSize: 14, margin: 0 }}>
            {submissions.length} document{submissions.length !== 1 ? "s" : ""}{" "}
            uploaded
          </p>
        </div>
        <div
          className="dashboard-actions"
          style={{ display: "flex", gap: 12, alignItems: "center" }}
        >
          {profile?.plan !== "pro" && (
            <Link
              href="/dashboard/plans"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "9px 16px",
                borderRadius: 10,
                background: "transparent",
                border: "1px solid #2a2a3d",
                color: "#9ca3af",
                fontSize: 14,
                textDecoration: "none",
                transition: "all 0.15s",
              }}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              Upgrade
            </Link>
          )}
          <button
            onClick={() => setShowUpload(true)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 20px",
              borderRadius: 10,
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              border: "none",
              color: "#fff",
              fontSize: 14,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            Upload
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div
        className="stats-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 16,
          marginBottom: 32,
        }}
      >
        {[
          { label: "Total Documents", value: submissions.length },
          {
            label: "Completed",
            value: submissions.filter((s) => s.status === "complete").length,
          },
          {
            label:
              profile?.plan === "pro"
                ? "Plan"
                : (profile?.credits ?? 0) > 0
                  ? "Credits Left"
                  : "Scans Left Today",
            value:
              profile?.plan === "pro"
                ? "Pro ∞"
                : (profile?.credits ?? 0) > 0
                  ? profile?.credits
                  : Math.max(0, 1 - (profile?.daily_scans_used ?? 0)),
          },
        ].map(({ label, value }) => (
          <div
            key={label}
            style={{
              background: "#0d0d14",
              border: "1px solid #1f1f2e",
              borderRadius: 12,
              padding: "16px 20px",
            }}
          >
            <p
              style={{
                color: "#6b7280",
                fontSize: 12,
                fontWeight: 500,
                margin: "0 0 6px",
                letterSpacing: "0.05em",
              }}
            >
              {label.toUpperCase()}
            </p>
            <p
              style={{
                color: "#fff",
                fontSize: 24,
                fontWeight: 700,
                margin: 0,
              }}
            >
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <div
          style={{
            textAlign: "center",
            padding: 60,
            color: "#6b7280",
            fontSize: 14,
          }}
        >
          Loading...
        </div>
      ) : (
        <SubmissionsTable submissions={submissions} onDelete={handleDelete} />
      )}

      {showUpload && (
        <UploadModal
          onClose={() => setShowUpload(false)}
          onSuccess={() => {
            fetchSubmissions();
            fetchProfile();
          }}
        />
      )}
    </div>
  );
}
