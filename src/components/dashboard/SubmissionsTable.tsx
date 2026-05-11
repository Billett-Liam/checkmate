"use client";

import { Submission } from "@/types";
import { useRouter } from "next/navigation";

interface Props {
  submissions: Submission[];
  onDelete: (id: string) => void;
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, { bg: string; color: string; label: string }> = {
    pending: { bg: "rgba(251,191,36,0.1)", color: "#fbbf24", label: "Pending" },
    processing: {
      bg: "rgba(99,102,241,0.1)",
      color: "#818cf8",
      label: "Processing",
    },
    complete: {
      bg: "rgba(34,197,94,0.1)",
      color: "#4ade80",
      label: "Complete",
    },
    error: { bg: "rgba(239,68,68,0.1)", color: "#f87171", label: "Error" },
  };
  const s = styles[status] ?? styles.pending;
  return (
    <span
      style={{
        background: s.bg,
        color: s.color,
        fontSize: 12,
        fontWeight: 500,
        padding: "3px 10px",
        borderRadius: 20,
      }}
    >
      {s.label}
    </span>
  );
}

function ScoreBadge({
  score,
  type,
}: {
  score: number | null;
  type: "ai" | "similarity";
}) {
  if (score === null)
    return <span style={{ color: "#4b5563", fontSize: 13 }}>—</span>;
  const color = score > 50 ? "#f87171" : score > 20 ? "#fbbf24" : "#4ade80";
  return (
    <span style={{ color, fontWeight: 600, fontSize: 14 }}>
      {Math.round(score)}%
    </span>
  );
}

export default function SubmissionsTable({ submissions, onDelete }: Props) {
  const router = useRouter();

  if (submissions.length === 0) {
    return (
      <div
        style={{
          textAlign: "center",
          padding: "60px 20px",
          border: "1px dashed #1f1f2e",
          borderRadius: 16,
          color: "#4b5563",
        }}
      >
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#374151"
          strokeWidth="1.5"
          style={{ margin: "0 auto 12px", display: "block" }}
        >
          <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <p style={{ margin: 0, fontSize: 14 }}>No documents uploaded yet</p>
        <p style={{ margin: "4px 0 0", fontSize: 13, color: "#374151" }}>
          Upload a file to get started
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        border: "1px solid #1f1f2e",
        borderRadius: 16,
        overflow: "hidden",
      }}
    >
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ borderBottom: "1px solid #1f1f2e" }}>
            {[
              "File name",
              "Uploaded",
              "AI Score",
              "Similarity",
              "Status",
              "Actions",
            ].map((h) => (
              <th
                key={h}
                style={{
                  padding: "12px 20px",
                  textAlign: "left",
                  color: "#6b7280",
                  fontSize: 12,
                  fontWeight: 500,
                  background: "#0d0d14",
                  letterSpacing: "0.05em",
                }}
              >
                {h.toUpperCase()}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {submissions.map((sub, i) => (
            <tr
              key={sub.id}
              style={{
                borderBottom:
                  i < submissions.length - 1 ? "1px solid #1a1a2e" : "none",
                background: "#0a0a0f",
                transition: "background 0.15s",
              }}
              onMouseEnter={(e) =>
                ((e.currentTarget as HTMLTableRowElement).style.background =
                  "#0d0d14")
              }
              onMouseLeave={(e) =>
                ((e.currentTarget as HTMLTableRowElement).style.background =
                  "#0a0a0f")
              }
            >
              <td style={{ padding: "14px 20px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 8,
                      background: "rgba(99,102,241,0.1)",
                      border: "1px solid rgba(99,102,241,0.2)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#818cf8"
                      strokeWidth="2"
                    >
                      <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <span
                    style={{ color: "#e5e7eb", fontSize: 14, fontWeight: 500 }}
                  >
                    {sub.file_name.length > 40
                      ? sub.file_name.slice(0, 40) + "..."
                      : sub.file_name}
                  </span>
                </div>
              </td>
              <td
                style={{ padding: "14px 20px", color: "#6b7280", fontSize: 13 }}
              >
                {new Date(sub.created_at).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </td>
              <td style={{ padding: "14px 20px" }}>
                <ScoreBadge score={sub.ai_score} type="ai" />
              </td>
              <td style={{ padding: "14px 20px" }}>
                <ScoreBadge score={sub.similarity_score} type="similarity" />
              </td>
              <td style={{ padding: "14px 20px" }}>
                <StatusBadge status={sub.status} />
              </td>
              <td style={{ padding: "14px 20px" }}>
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    onClick={() => router.push(`/dashboard/report/${sub.id}`)}
                    disabled={sub.status !== "complete"}
                    style={{
                      padding: "6px 14px",
                      borderRadius: 8,
                      background: "transparent",
                      border: "1px solid #2a2a3d",
                      color: sub.status === "complete" ? "#818cf8" : "#374151",
                      fontSize: 13,
                      cursor:
                        sub.status === "complete" ? "pointer" : "not-allowed",
                      transition: "all 0.15s",
                    }}
                  >
                    View
                  </button>
                  <button
                    onClick={() => onDelete(sub.id)}
                    style={{
                      padding: "6px 14px",
                      borderRadius: 8,
                      background: "transparent",
                      border: "1px solid #2a2a3d",
                      color: "#f87171",
                      fontSize: 13,
                      cursor: "pointer",
                      transition: "all 0.15s",
                    }}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
