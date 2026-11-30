"use client";

import { useEffect, useRef, useState } from "react";
import { useDropzone } from "react-dropzone";
import { createClient } from "@/lib/supabase";

interface Props {
  onClose: () => void;
  onChange: () => void;
}

const MAX_BYTES = 10 * 1024 * 1024;

export default function UploadModal({ onClose, onChange }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [stage, setStage] = useState<"idle" | "uploading" | "scanning">("idle");
  const [error, setError] = useState<{ text: string; limit?: boolean } | null>(null);

  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
  }, []);

  async function upload(file: File) {
    setStage("uploading");
    setError(null);
    const supabase = createClient();
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("You've been signed out. Sign in and try again.");

      // A generated name: the original can contain characters storage rejects.
      const path = `${user.id}/${crypto.randomUUID()}.pdf`;
      const { error: uploadError } = await supabase.storage
        .from("submissions")
        .upload(path, file, { contentType: "application/pdf" });
      if (uploadError) throw new Error("The file couldn't be uploaded. Try again.");

      const { data: row, error: rowError } = await supabase
        .from("submissions")
        .insert({ user_id: user.id, file_name: file.name, file_url: path, status: "pending" })
        .select("id")
        .single();
      if (rowError || !row) {
        await supabase.storage.from("submissions").remove([path]);
        throw new Error("The document couldn't be saved. Try again.");
      }

      setStage("scanning");
      onChange();
      const res = await fetch("/api/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId: row.id }),
      });
      const body = await res.json().catch(() => null);
      onChange();
      if (res.ok) return onClose();
      setError({
        text: body?.error ?? "The scan stopped unexpectedly. Check your documents before trying again.",
        limit: body?.code === "LIMIT_REACHED",
      });
    } catch (err) {
      onChange();
      setError({ text: err instanceof TypeError || !(err instanceof Error) ? "The connection was lost. Check your documents before trying again." : err.message });
    }
    setStage("idle");
  }

  const busy = stage !== "idle";
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "application/pdf": [".pdf"] },
    maxFiles: 1,
    maxSize: MAX_BYTES,
    disabled: busy,
    onDropAccepted: ([file]) => upload(file),
    onDropRejected: ([rejection]) => {
      const code = rejection?.errors[0]?.code;
      setError({
        text:
          code === "file-too-large"
            ? "That file is over 10MB. Export a smaller PDF and try again."
            : code === "too-many-files"
              ? "Upload one PDF at a time."
              : "Only PDF files can be checked.",
      });
    },
  });

  return (
    <dialog
      ref={dialog}
      className="sheet"
      aria-labelledby="upload-title"
      onCancel={(e) => busy && e.preventDefault()}
      onClose={onClose}
    >
      <div className="page-head">
        <div>
          <h2 id="upload-title" style={{ fontSize: 24 }}>Check a document</h2>
          <p>One PDF with selectable text, up to 10MB.</p>
        </div>
      </div>
      <div {...getRootProps({ role: "button", "aria-disabled": busy, className: `drop ${isDragActive ? "drop-active" : ""}` })}>
        <input {...getInputProps()} aria-label="Choose a PDF" />
        <strong role="status">
          {stage === "uploading" ? "Uploading your PDF…" : stage === "scanning" ? "Reading your draft…" : isDragActive ? "Drop your PDF" : "Choose a PDF"}
        </strong>
        <span className="hint">
          {stage === "scanning" ? "Usually 30–60 seconds, up to 2 minutes for long documents." : busy ? "Keep this page open." : "or drag it here"}
        </span>
      </div>
      <p className="hint" style={{ marginTop: 12 }}>
        Its text is sent to Anthropic for analysis. <a className="link" href="/privacy" target="_blank" rel="noopener">How your data is used</a>
      </p>
      {error && (
        <p role="alert" className="notice notice-error" style={{ marginTop: 16 }}>
          {error.text}{" "}
          {error.limit && <a className="link" href="/dashboard/plans">See plans</a>}
        </p>
      )}
      <div className="actions" style={{ marginTop: 20 }}>
        <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>Close</button>
      </div>
    </dialog>
  );
}
