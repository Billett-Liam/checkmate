"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { Submission, ReportData, SentenceResult } from "@/types";

function DonutChart({
  percentage,
  label,
  color,
}: {
  percentage: number;
  label: string;
  color: string;
}) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div
      style={{
        position: "relative",
        width: 160,
        height: 160,
        margin: "0 auto",
      }}
    >
      <svg width="160" height="160" viewBox="0 0 160 160">
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke="#1f1f2e"
          strokeWidth="16"
        />
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="16"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 80 80)"
          style={{ transition: "stroke-dashoffset 1s ease" }}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span style={{ color, fontSize: 28, fontWeight: 700, lineHeight: 1 }}>
          {percentage}%
        </span>
        <span style={{ color: "#6b7280", fontSize: 12, marginTop: 4 }}>
          {label}
        </span>
      </div>
    </div>
  );
}

function SentenceCard({ sentence }: { sentence: SentenceResult }) {
  const colors = {
    ai: {
      bg: "rgba(239,68,68,0.08)",
      border: "rgba(239,68,68,0.2)",
      badge: "#f87171",
      badgeBg: "rgba(239,68,68,0.1)",
    },
    possible_ai: {
      bg: "rgba(251,191,36,0.06)",
      border: "rgba(251,191,36,0.2)",
      badge: "#fbbf24",
      badgeBg: "rgba(251,191,36,0.1)",
    },
    human: {
      bg: "transparent",
      border: "#1f1f2e",
      badge: "#4ade80",
      badgeBg: "rgba(74,222,128,0.1)",
    },
  };
  const c = colors[sentence.classification];

  return (
    <div
      style={{
        background: c.bg,
        border: `1px solid ${c.border}`,
        borderRadius: 10,
        padding: "12px 16px",
        display: "flex",
        gap: 12,
        alignItems: "flex-start",
      }}
    >
      <span
        style={{
          background: c.badgeBg,
          color: c.badge,
          fontSize: 12,
          fontWeight: 600,
          padding: "2px 8px",
          borderRadius: 20,
          whiteSpace: "nowrap",
          flexShrink: 0,
          marginTop: 2,
        }}
      >
        {sentence.ai_probability}%
      </span>
      <p style={{ color: "#d1d5db", fontSize: 14, lineHeight: 1.6, margin: 0 }}>
        {sentence.text}
      </p>
    </div>
  );
}

export default function ReportPage() {
  const { id } = useParams();
  const router = useRouter();
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "sentences">(
    "overview",
  );
  const [activeView, setActiveView] = useState<"ai" | "similarity">("ai");
  const supabase = createClient();

  useEffect(() => {
    async function fetchReport() {
      const { data } = await supabase
        .from("submissions")
        .select("*")
        .eq("id", id)
        .single();
      setSubmission(data as Submission);
      setLoading(false);
    }
    fetchReport();
  }, [id]);

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "60vh",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              width: 40,
              height: 40,
              border: "3px solid #1f1f2e",
              borderTop: "3px solid #6366f1",
              borderRadius: "50%",
              animation: "spin 0.8s linear infinite",
              margin: "0 auto 16px",
            }}
          />
          <p style={{ color: "#6b7280", fontSize: 14 }}>Loading report...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
        </div>
      </div>
    );
  }

  if (!submission || !submission.report_data) {
    return (
      <div style={{ textAlign: "center", padding: 60 }}>
        <p style={{ color: "#6b7280" }}>
          Report not found or still processing.
        </p>
        <button
          onClick={() => router.push("/dashboard")}
          style={{
            marginTop: 16,
            padding: "8px 20px",
            borderRadius: 8,
            background: "#6366f1",
            border: "none",
            color: "#fff",
            fontSize: 14,
            cursor: "pointer",
          }}
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const report = submission.report_data as ReportData;

  const aiColor =
    report.ai_percentage > 50
      ? "#f87171"
      : report.ai_percentage > 20
        ? "#fbbf24"
        : "#4ade80";

  return (
    <div>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg) } }
        @media (max-width: 768px) {
          .report-grid { grid-template-columns: 1fr !important; }
          .report-topbar { flex-direction: column !important; align-items: flex-start !important; gap: 12px !important; }
          .report-toggle { width: 100% !important; }
          .report-toggle button { flex: 1 !important; }
        }
      `}</style>

      {/* Top bar */}
      <div
        className="report-topbar"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 32,
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button
            onClick={() => router.push("/dashboard")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              background: "transparent",
              border: "1px solid #2a2a3d",
              borderRadius: 8,
              padding: "7px 14px",
              color: "#9ca3af",
              fontSize: 13,
              cursor: "pointer",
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
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
            Dashboard
          </button>
          <div>
            <h1
              style={{
                color: "#fff",
                fontSize: 18,
                fontWeight: 700,
                margin: "0 0 2px",
                letterSpacing: "-0.3px",
              }}
            >
              {submission.file_name.length > 40
                ? submission.file_name.slice(0, 40) + "..."
                : submission.file_name}
            </h1>
            <p style={{ color: "#6b7280", fontSize: 13, margin: 0 }}>
              {new Date(submission.created_at).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
        </div>

        {/* View toggle */}
        <div
          className="report-toggle"
          style={{
            display: "flex",
            background: "#0d0d14",
            border: "1px solid #1f1f2e",
            borderRadius: 10,
            padding: 4,
            gap: 4,
          }}
        >
          {(["ai", "similarity"] as const).map((view) => (
            <button
              key={view}
              onClick={() => setActiveView(view)}
              style={{
                padding: "7px 18px",
                borderRadius: 8,
                border: "none",
                background: activeView === view ? "#1a1a2e" : "transparent",
                color: activeView === view ? "#fff" : "#6b7280",
                fontSize: 13,
                fontWeight: activeView === view ? 500 : 400,
                cursor: "pointer",
                transition: "all 0.15s",
              }}
            >
              {view === "ai" ? "AI Detection" : "Similarity"}
            </button>
          ))}
        </div>
      </div>

      {activeView === "ai" ? (
        <div
          className="report-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 340px",
            gap: 24,
            alignItems: "start",
          }}
        >
          {/* Left — sentences */}
          <div
            style={{
              background: "#0d0d14",
              border: "1px solid #1f1f2e",
              borderRadius: 16,
              overflow: "hidden",
            }}
          >
            {/* Tabs */}
            <div style={{ display: "flex", borderBottom: "1px solid #1f1f2e" }}>
              {(["overview", "sentences"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  style={{
                    padding: "14px 24px",
                    border: "none",
                    background: "transparent",
                    color: activeTab === tab ? "#fff" : "#6b7280",
                    fontSize: 14,
                    fontWeight: activeTab === tab ? 500 : 400,
                    cursor: "pointer",
                    borderBottom:
                      activeTab === tab
                        ? "2px solid #6366f1"
                        : "2px solid transparent",
                    transition: "all 0.15s",
                  }}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            <div style={{ padding: 24 }}>
              {activeTab === "overview" ? (
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 16 }}
                >
                  {report.executive_summary && (
                    <div
                      style={{
                        background: "#0a0a0f",
                        border: "1px solid #1f1f2e",
                        borderRadius: 10,
                        padding: "14px 16px",
                      }}
                    >
                      <p
                        style={{
                          color: "#6b7280",
                          fontSize: 11,
                          fontWeight: 500,
                          margin: "0 0 8px",
                          letterSpacing: "0.05em",
                        }}
                      >
                        EXECUTIVE SUMMARY
                      </p>
                      <p
                        style={{
                          color: "#9ca3af",
                          fontSize: 14,
                          margin: 0,
                          lineHeight: 1.6,
                        }}
                      >
                        {report.executive_summary}
                      </p>
                    </div>
                  )}

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 12,
                    }}
                  >
                    {[
                      {
                        label: "Total Words",
                        value: report.total_words.toLocaleString(),
                      },
                      {
                        label: "Total Sentences",
                        value: report.total_sentences,
                      },
                      { label: "Analysed", value: report.analyzed_sentences },
                      { label: "Excluded", value: report.excluded_sentences },
                    ].map(({ label, value }) => (
                      <div
                        key={label}
                        style={{
                          background: "#0a0a0f",
                          border: "1px solid #1f1f2e",
                          borderRadius: 10,
                          padding: "12px 16px",
                        }}
                      >
                        <p
                          style={{
                            color: "#6b7280",
                            fontSize: 11,
                            fontWeight: 500,
                            margin: "0 0 4px",
                            letterSpacing: "0.05em",
                          }}
                        >
                          {label.toUpperCase()}
                        </p>
                        <p
                          style={{
                            color: "#fff",
                            fontSize: 20,
                            fontWeight: 700,
                            margin: 0,
                          }}
                        >
                          {value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div
                    style={{
                      background: "#0a0a0f",
                      border: "1px solid #1f1f2e",
                      borderRadius: 10,
                      padding: "14px 16px",
                    }}
                  >
                    <p
                      style={{
                        color: "#6b7280",
                        fontSize: 11,
                        fontWeight: 500,
                        margin: "0 0 10px",
                        letterSpacing: "0.05em",
                      }}
                    >
                      HIGHLIGHT LEGEND
                    </p>
                    {[
                      {
                        color: "#f87171",
                        label: "High likelihood of AI (70%+)",
                      },
                      {
                        color: "#fbbf24",
                        label: "Moderate likelihood of AI (40–69%)",
                      },
                      { color: "#4ade80", label: "Human written (0–39%)" },
                    ].map(({ color, label }) => (
                      <div
                        key={label}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          marginBottom: 6,
                        }}
                      >
                        <div
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: "50%",
                            background: color,
                            flexShrink: 0,
                          }}
                        />
                        <span style={{ color: "#9ca3af", fontSize: 13 }}>
                          {label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                    maxHeight: 600,
                    overflowY: "auto",
                  }}
                >
                  {report.sentences.filter((s) => s.classification !== "human")
                    .length === 0 ? (
                    <p
                      style={{
                        color: "#6b7280",
                        fontSize: 14,
                        textAlign: "center",
                        padding: 40,
                      }}
                    >
                      No AI-flagged sentences found.
                    </p>
                  ) : (
                    report.sentences
                      .filter((s) => s.classification !== "human")
                      .sort((a, b) => b.ai_probability - a.ai_probability)
                      .map((s, i) => <SentenceCard key={i} sentence={s} />)
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right panel */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div
              style={{
                background: "#0d0d14",
                border: "1px solid #1f1f2e",
                borderRadius: 16,
                padding: 24,
                textAlign: "center",
              }}
            >
              <DonutChart
                percentage={report.ai_percentage}
                label="AI Content"
                color={aiColor}
              />
              <p
                style={{
                  color: "#6b7280",
                  fontSize: 12,
                  margin: "16px 0 0",
                  lineHeight: 1.5,
                }}
              >
                Overall percentage of AI-detected content (high-confidence
                only).
              </p>
            </div>

            <div
              style={{
                background: "#0d0d14",
                border: "1px solid #1f1f2e",
                borderRadius: 16,
                padding: 24,
              }}
            >
              <p
                style={{
                  color: "#6b7280",
                  fontSize: 11,
                  fontWeight: 500,
                  margin: "0 0 14px",
                  letterSpacing: "0.05em",
                }}
              >
                BREAKDOWN
              </p>
              {[
                {
                  label: "AI Generated",
                  value: report.ai_percentage,
                  color: "#f87171",
                },
                {
                  label: "Possible AI",
                  value: report.possible_ai_percentage,
                  color: "#fbbf24",
                },
                {
                  label: "Human Written",
                  value: report.human_percentage,
                  color: "#4ade80",
                },
              ].map(({ label, value, color }) => (
                <div key={label} style={{ marginBottom: 12 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: 4,
                    }}
                  >
                    <span style={{ color: "#9ca3af", fontSize: 13 }}>
                      {label}
                    </span>
                    <span style={{ color, fontSize: 13, fontWeight: 600 }}>
                      {value}%
                    </span>
                  </div>
                  <div
                    style={{
                      background: "#1f1f2e",
                      borderRadius: 4,
                      height: 6,
                    }}
                  >
                    <div
                      style={{
                        background: color,
                        borderRadius: 4,
                        height: 6,
                        width: `${value}%`,
                        transition: "width 1s ease",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                background: "#0d0d14",
                border: "1px solid #1f1f2e",
                borderRadius: 16,
                padding: 24,
              }}
            >
              <p
                style={{
                  color: "#6b7280",
                  fontSize: 11,
                  fontWeight: 500,
                  margin: "0 0 14px",
                  letterSpacing: "0.05em",
                }}
              >
                ASSESSMENT
              </p>
              <p
                style={{
                  color: "#fff",
                  fontSize: 14,
                  fontWeight: 600,
                  margin: "0 0 12px",
                }}
              >
                {report.classification_label ?? "—"}
              </p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <span
                  style={{
                    background: "rgba(99,102,241,0.1)",
                    color: "#818cf8",
                    fontSize: 12,
                    padding: "3px 10px",
                    borderRadius: 20,
                  }}
                >
                  {report.confidence_level ?? "—"} confidence
                </span>
                <span
                  style={{
                    background: "rgba(74,222,128,0.1)",
                    color: "#4ade80",
                    fontSize: 12,
                    padding: "3px 10px",
                    borderRadius: 20,
                  }}
                >
                  {report.false_positive_risk ?? "—"} false positive risk
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Similarity view */
        <div
          className="report-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 340px",
            gap: 24,
            alignItems: "start",
          }}
        >
          {/* Left — matches */}
          <div
            style={{
              background: "#0d0d14",
              border: "1px solid #1f1f2e",
              borderRadius: 16,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                padding: "16px 24px",
                borderBottom: "1px solid #1f1f2e",
              }}
            >
              <h2
                style={{
                  color: "#fff",
                  fontSize: 16,
                  fontWeight: 700,
                  margin: 0,
                }}
              >
                Matched Passages
              </h2>
            </div>
            <div style={{ padding: 24 }}>
              {!submission.similarity_data ? (
                <div style={{ textAlign: "center", padding: 40 }}>
                  <p style={{ color: "#6b7280", fontSize: 14, margin: 0 }}>
                    Similarity data not available. Re-upload your document to
                    generate a similarity report.
                  </p>
                </div>
              ) : submission.similarity_data.matches.length === 0 ? (
                <div style={{ textAlign: "center", padding: 40 }}>
                  <svg
                    width="40"
                    height="40"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#374151"
                    strokeWidth="1.5"
                    style={{ margin: "0 auto 12px", display: "block" }}
                  >
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p
                    style={{
                      color: "#4ade80",
                      fontSize: 14,
                      fontWeight: 600,
                      margin: "0 0 4px",
                    }}
                  >
                    No matches found
                  </p>
                  <p style={{ color: "#6b7280", fontSize: 13, margin: 0 }}>
                    No suspicious passages were detected in this document.
                  </p>
                </div>
              ) : (
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 12 }}
                >
                  {submission.similarity_data.matches.map((match, i) => {
                    const typeColors = {
                      exact: {
                        bg: "rgba(239,68,68,0.08)",
                        border: "rgba(239,68,68,0.2)",
                        badge: "#f87171",
                        badgeBg: "rgba(239,68,68,0.1)",
                      },
                      paraphrased: {
                        bg: "rgba(251,191,36,0.06)",
                        border: "rgba(251,191,36,0.2)",
                        badge: "#fbbf24",
                        badgeBg: "rgba(251,191,36,0.1)",
                      },
                      common_knowledge: {
                        bg: "rgba(107,114,128,0.06)",
                        border: "rgba(107,114,128,0.2)",
                        badge: "#9ca3af",
                        badgeBg: "rgba(107,114,128,0.1)",
                      },
                    };
                    const c = typeColors[match.similarity_type];
                    return (
                      <div
                        key={i}
                        style={{
                          background: c.bg,
                          border: `1px solid ${c.border}`,
                          borderRadius: 10,
                          padding: "14px 16px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: 8,
                            gap: 8,
                          }}
                        >
                          <span
                            style={{
                              background: c.badgeBg,
                              color: c.badge,
                              fontSize: 11,
                              fontWeight: 600,
                              padding: "2px 8px",
                              borderRadius: 20,
                              whiteSpace: "nowrap",
                              flexShrink: 0,
                              letterSpacing: "0.05em",
                            }}
                          >
                            {match.similarity_type
                              .replace("_", " ")
                              .toUpperCase()}
                          </span>
                          <span
                            style={{
                              color: c.badge,
                              fontSize: 12,
                              fontWeight: 600,
                            }}
                          >
                            {match.confidence}% confidence
                          </span>
                        </div>
                        <p
                          style={{
                            color: "#d1d5db",
                            fontSize: 14,
                            lineHeight: 1.6,
                            margin: "0 0 8px",
                          }}
                        >
                          "{match.text}"
                        </p>
                        <p
                          style={{ color: "#6b7280", fontSize: 12, margin: 0 }}
                        >
                          <span style={{ color: "#9ca3af" }}>
                            Likely source:
                          </span>{" "}
                          {match.likely_source}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right panel */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div
              style={{
                background: "#0d0d14",
                border: "1px solid #1f1f2e",
                borderRadius: 16,
                padding: 24,
                textAlign: "center",
              }}
            >
              <DonutChart
                percentage={
                  submission.similarity_data?.similarity_percentage ?? 0
                }
                label="Similarity"
                color={
                  (submission.similarity_data?.similarity_percentage ?? 0) > 30
                    ? "#f87171"
                    : (submission.similarity_data?.similarity_percentage ?? 0) >
                        15
                      ? "#fbbf24"
                      : "#4ade80"
                }
              />
              <p
                style={{
                  color: "#6b7280",
                  fontSize: 12,
                  margin: "16px 0 0",
                  lineHeight: 1.5,
                }}
              >
                Estimated percentage of content matching external sources.
              </p>
            </div>

            <div
              style={{
                background: "#0d0d14",
                border: "1px solid #1f1f2e",
                borderRadius: 16,
                padding: 24,
              }}
            >
              <p
                style={{
                  color: "#6b7280",
                  fontSize: 11,
                  fontWeight: 500,
                  margin: "0 0 14px",
                  letterSpacing: "0.05em",
                }}
              >
                BREAKDOWN
              </p>
              {[
                {
                  label: "Similar Content",
                  value: submission.similarity_data?.similarity_percentage ?? 0,
                  color: "#f87171",
                },
                {
                  label: "Unique Content",
                  value: submission.similarity_data?.unique_percentage ?? 100,
                  color: "#4ade80",
                },
              ].map(({ label, value, color }) => (
                <div key={label} style={{ marginBottom: 12 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: 4,
                    }}
                  >
                    <span style={{ color: "#9ca3af", fontSize: 13 }}>
                      {label}
                    </span>
                    <span style={{ color, fontSize: 13, fontWeight: 600 }}>
                      {value}%
                    </span>
                  </div>
                  <div
                    style={{
                      background: "#1f1f2e",
                      borderRadius: 4,
                      height: 6,
                    }}
                  >
                    <div
                      style={{
                        background: color,
                        borderRadius: 4,
                        height: 6,
                        width: `${value}%`,
                        transition: "width 1s ease",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {submission.similarity_data?.summary && (
              <div
                style={{
                  background: "#0d0d14",
                  border: "1px solid #1f1f2e",
                  borderRadius: 16,
                  padding: 24,
                }}
              >
                <p
                  style={{
                    color: "#6b7280",
                    fontSize: 11,
                    fontWeight: 500,
                    margin: "0 0 10px",
                    letterSpacing: "0.05em",
                  }}
                >
                  SUMMARY
                </p>
                <p
                  style={{
                    color: "#9ca3af",
                    fontSize: 13,
                    lineHeight: 1.6,
                    margin: 0,
                  }}
                >
                  {submission.similarity_data.summary}
                </p>
              </div>
            )}

            <div
              style={{
                background: "rgba(99,102,241,0.05)",
                border: "1px solid rgba(99,102,241,0.15)",
                borderRadius: 12,
                padding: 16,
              }}
            >
              <p
                style={{
                  color: "#818cf8",
                  fontSize: 12,
                  lineHeight: 1.6,
                  margin: 0,
                }}
              >
                <strong>Note:</strong> Similarity detection is powered by Claude
                AI and is not connected to Turnitin's database. Results should
                be used as a guide only.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
