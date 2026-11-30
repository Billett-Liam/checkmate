"use client";

import { useState } from "react";
import Link from "next/link";
import type { Submission } from "@/types";

const STATUS: Record<string, string> = {
  pending: "Waiting to start",
  processing: "Reading your draft…",
  complete: "Ready",
  error: "Scan failed",
};

interface Props {
  submissions: Submission[];
  onDelete: (submission: Submission) => Promise<void>;
}

export default function SubmissionsTable({ submissions, onDelete }: Props) {
  const [confirming, setConfirming] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const score = (n: number | null) => (n === null ? "–" : `${Math.round(n)}%`);

  return (
    <table className="table">
      <thead>
        <tr><th scope="col">Document</th><th scope="col">Uploaded</th><th scope="col">AI score</th><th scope="col">Similarity</th><th scope="col">Status</th><th scope="col">Actions</th></tr>
      </thead>
      <tbody>
        {submissions.map((s) => (
          <tr key={s.id}>
            <td><strong>{s.file_name}</strong></td>
            <td data-label="Uploaded">{new Date(s.created_at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
            <td data-label="AI score" className="num">{score(s.ai_score)}</td>
            <td data-label="Similarity" className="num">{score(s.similarity_score)}</td>
            <td data-label="Status">{STATUS[s.status] ?? s.status}</td>
            <td>
              <div className="row-actions">
                {confirming === s.id ? (
                  <>
                    <button
                      className="btn btn-danger"
                      disabled={deleting}
                      onClick={async () => {
                        setDeleting(true);
                        await onDelete(s);
                        setDeleting(false);
                        setConfirming(null);
                      }}
                    >
                      {deleting ? "Deleting…" : "Delete permanently"}
                    </button>
                    <button className="btn btn-secondary" disabled={deleting} onClick={() => setConfirming(null)}>Keep</button>
                  </>
                ) : (
                  <>
                    {s.status === "complete" && <Link className="btn btn-primary" href={`/dashboard/report/${s.id}`} aria-label={`View report for ${s.file_name}`}>View report</Link>}
                    {s.status !== "processing" && <button className="btn btn-secondary" aria-label={`Delete ${s.file_name}`} onClick={() => setConfirming(s.id)}>Delete</button>}
                  </>
                )}
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
