"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase";
import type { Submission } from "@/types";

const MATCH_LABEL: Record<string, string> = {
  exact: "Possible direct copy",
  paraphrased: "Possible paraphrase",
  common_knowledge: "Common phrasing",
};

export default function ReportPage() {
  const { id } = useParams<{ id: string }>();
  const [doc, setDoc] = useState<Submission | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [view, setView] = useState<"ai" | "similarity">("ai");

  const load = useCallback(async () => {
    try {
      const { data, error } = await createClient().from("submissions").select("*").eq("id", id).maybeSingle();
      if (error) return setState("error");
      setDoc(data as Submission | null);
      setState(data?.report_data ? "ready" : "missing");
    } catch {
      setState("error");
    }
  }, [id]);

  useEffect(() => {
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);

  if (state === "loading") return <div role="status" aria-label="Loading report" className="skeleton"><i /><i /><i /></div>;
  const report = doc?.report_data;
  if (state !== "ready" || !doc || !report) {
    return (
      <div className="empty">
        <h1 style={{ fontSize: 24 }}>{state === "error" ? "The report couldn't be loaded" : "No report here yet"}</h1>
        <p>{state === "error" ? "Check your connection and try again." : "The scan may still be running, or the document was deleted."}</p>
        <div className="actions">
          <button className="btn btn-primary" onClick={() => { setState("loading"); load(); }}>Try again</button>
          <Link className="btn btn-secondary" href="/dashboard">Back to documents</Link>
        </div>
      </div>
    );
  }

  // Document order isn't stored, so the most likely to be flagged come first.
  const flagged = report.sentences
    .filter((s) => s.classification !== "human")
    .sort((a, b) => b.ai_probability - a.ai_probability);
  const similarity = doc.similarity_data;

  function onTabKey(e: React.KeyboardEvent) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const next = view === "ai" ? "similarity" : "ai";
    setView(next);
    document.getElementById(`tab-${next}`)?.focus();
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{doc.file_name}</h1>
          <p>{new Date(doc.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
        </div>
        <Link className="btn btn-secondary" href="/dashboard">Back to documents</Link>
      </div>

      <div className="tabs" role="tablist" aria-label="Report" onKeyDown={onTabKey}>
        {(["ai", "similarity"] as const).map((v) => (
          <button key={v} id={`tab-${v}`} role="tab" aria-selected={view === v} aria-controls="report-panel" tabIndex={view === v ? 0 : -1} onClick={() => setView(v)}>
            {v === "ai" ? "AI report" : "Similarity report"}
          </button>
        ))}
      </div>

      <div className="report" id="report-panel" role="tabpanel" aria-labelledby={`tab-${view}`}>
        {view === "ai" ? (
          <>
            <div className="side">
              <div>
                <p className="score">{report.ai_percentage}%</p>
                <p>estimated AI-written</p>
              </div>
              <dl>
                <dt>Possibly AI</dt><dd>{report.possible_ai_percentage}%</dd>
                <dt>Human</dt><dd>{report.human_percentage}%</dd>
                <dt>Confidence</dt><dd>{report.confidence_level}</dd>
                <dt>False positive risk</dt><dd>{report.false_positive_risk}</dd>
                <dt>Words</dt><dd>{report.total_words.toLocaleString("en-GB")}</dd>
                <dt>Sentences analysed</dt><dd>{report.analyzed_sentences}</dd>
                <dt>Sentences excluded</dt><dd>{report.excluded_sentences}</dd>
              </dl>
              {report.total_words > 6000 && <p className="notice">Only about the first 6,000 words were analysed.</p>}
              <p className="hint">An independent estimate, not a Turnitin result. Use it as a guide only.</p>
            </div>
            <div>
              <h2>{report.classification_label}</h2>
              {report.executive_summary && <p style={{ maxWidth: "65ch", marginBottom: 32 }}>{report.executive_summary}</p>}
              <h2>Sentences most likely to be flagged</h2>
              {flagged.length === 0 ? (
                <p>No sentences were flagged.</p>
              ) : (
                <>
                  <ol className="sentences">
                    {flagged.map((s, i) => (
                      <li key={i}>
                        <span className="pct">{s.ai_probability}%</span>
                        <span><span className={`mark mark-${s.classification}`}>{s.text}</span></span>
                      </li>
                    ))}
                  </ol>
                  <div className="key">
                    <span><span className="mark mark-ai">Pink</span> 70% or more</span>
                    <span><span className="mark mark-possible_ai">Yellow</span> 40–69%</span>
                  </div>
                </>
              )}
            </div>
          </>
        ) : !similarity ? (
          <p>There&apos;s no similarity report for this document. Upload it again to create one.</p>
        ) : (
          <>
            <div className="side">
              <div>
                <p className="score">{similarity.similarity_percentage}%</p>
                <p>estimated similar content</p>
              </div>
              <p className="hint">Similarity detection is powered by Claude AI and is not connected to Turnitin&apos;s database. Results should be used as a guide only.</p>
            </div>
            <div>
              {similarity.summary && <p style={{ maxWidth: "65ch", marginBottom: 32 }}>{similarity.summary}</p>}
              <h2>Passages that may come from other sources</h2>
              {similarity.matches.length === 0 ? (
                <p>No passages were identified.</p>
              ) : (
                <ol className="sentences">
                  {similarity.matches.map((m, i) => (
                    <li key={i}>
                      <span className="pct">{m.confidence}%</span>
                      <span><span className={`mark ${m.similarity_type === "exact" ? "mark-ai" : m.similarity_type === "paraphrased" ? "mark-possible_ai" : ""}`}>{m.text}</span></span>
                      <span className="source">{MATCH_LABEL[m.similarity_type] ?? "Possible match"}. Likely source: {m.likely_source}</span>
                    </li>
                  ))}
                </ol>
              )}
              {similarity.matches.length > 0 && (
                <div className="key">
                  <span><span className="mark mark-ai">Pink</span> possible direct copy</span>
                  <span><span className="mark mark-possible_ai">Yellow</span> possible paraphrase</span>
                  <span>Percentages are confidence in the match</span>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}
