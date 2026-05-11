"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase";
import { Submission } from "@/types";
import SubmissionsTable from "@/components/dashboard/SubmissionsTable";
import UploadModal from "@/components/dashboard/UploadModal";

export default function DashboardPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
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

  // Auto-refresh while any submission is processing
  useEffect(() => {
    const hasProcessing = submissions.some(
      (s) => s.status === "pending" || s.status === "processing",
    );
    if (!hasProcessing) return;
    const interval = setInterval(fetchSubmissions, 5000);
    return () => clearInterval(interval);
  }, [submissions, fetchSubmissions]);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  async function handleDelete(id: string) {
    await supabase.from("submissions").delete().eq("id", id);
    setSubmissions((prev) => prev.filter((s) => s.id !== id));
  }

  return (
    <div>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 32,
        }}
      >
        <div>
          <h1
            style={{
              color: "#fff",
              fontSize: 24,
              fontWeight: 700,
              margin: "0 0 4px",
              letterSpacing: "-0.5px",
            }}
          >
            Documents
          </h1>
          <p style={{ color: "#6b7280", fontSize: 14, margin: 0 }}>
            {submissions.length} document{submissions.length !== 1 ? "s" : ""}{" "}
            uploaded
          </p>
        </div>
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
          Upload Document
        </button>
      </div>

      {/* Stats row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 16,
          marginBottom: 32,
        }}
      >
        {[
          {
            label: "Total Documents",
            value: submissions.length,
          },
          {
            label: "Completed",
            value: submissions.filter((s) => s.status === "complete").length,
          },
          {
            label: "Avg AI Score",
            value:
              submissions.filter((s) => s.ai_score !== null).length > 0
                ? Math.round(
                    submissions
                      .filter((s) => s.ai_score !== null)
                      .reduce((a, s) => a + (s.ai_score ?? 0), 0) /
                      submissions.filter((s) => s.ai_score !== null).length,
                  ) + "%"
                : "—",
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
          onSuccess={fetchSubmissions}
        />
      )}
    </div>
  );
}
