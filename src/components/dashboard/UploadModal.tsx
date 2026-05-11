"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { createClient } from "@/lib/supabase";

interface Props {
  onClose: () => void;
  onSuccess: () => void;
}

export default function UploadModal({ onClose, onSuccess }: Props) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const supabase = createClient();

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;

      setUploading(true);
      setError("");

      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) throw new Error("Not authenticated");

        const fileName = `${user.id}/${Date.now()}-${file.name}`;
        const { error: uploadError } = await supabase.storage
          .from("submissions")
          .upload(fileName, file);

        if (uploadError) throw uploadError;

        const {
          data: { publicUrl },
        } = supabase.storage.from("submissions").getPublicUrl(fileName);

        const { error: dbError } = await supabase.from("submissions").insert({
          user_id: user.id,
          file_name: file.name,
          file_url: publicUrl,
          status: "pending",
        });

        if (dbError) throw dbError;

        // Trigger AI processing
        const { data: newSubmission } = await supabase
          .from("submissions")
          .select("id")
          .eq("user_id", user.id)
          .eq("file_name", file.name)
          .order("created_at", { ascending: false })
          .limit(1)
          .single();

        if (newSubmission) {
          const res = await fetch("/api/process", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ submissionId: newSubmission.id }),
          });

          const json = await res.json();

          if (!res.ok && json.code === "LIMIT_REACHED") {
            setError(
              "You've reached your daily limit. Upgrade to Pro or purchase credits to continue.",
            );
            setUploading(false);
            return;
          }
        }

        onSuccess();
        onClose();
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Upload failed");
      } finally {
        setUploading(false);
      }
    },
    [supabase, onClose, onSuccess],
  );

  const { getRootProps, getInputProps, isDragActive, acceptedFiles } =
    useDropzone({
      onDrop,
      accept: { "application/pdf": [".pdf"] },
      maxFiles: 1,
      disabled: uploading,
    });

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        background: "rgba(0,0,0,0.7)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      <div
        style={{
          background: "#111118",
          border: "1px solid #1f1f2e",
          borderRadius: 16,
          padding: 28,
          width: "100%",
          maxWidth: 480,
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 24,
          }}
        >
          <div>
            <h2
              style={{
                color: "#fff",
                fontSize: 18,
                fontWeight: 700,
                margin: "0 0 4px",
              }}
            >
              Upload Document
            </h2>
            <p style={{ color: "#6b7280", fontSize: 13, margin: 0 }}>
              PDF files only, max 10MB
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: "transparent",
              border: "1px solid #2a2a3d",
              color: "#6b7280",
              cursor: "pointer",
              fontSize: 18,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            ×
          </button>
        </div>

        {/* Dropzone */}
        <div
          {...getRootProps()}
          style={{
            border: `2px dashed ${isDragActive ? "#6366f1" : "#2a2a3d"}`,
            borderRadius: 12,
            padding: "40px 20px",
            textAlign: "center",
            cursor: uploading ? "not-allowed" : "pointer",
            background: isDragActive ? "rgba(99,102,241,0.05)" : "#0d0d14",
            transition: "all 0.15s",
          }}
        >
          <input {...getInputProps()} />
          <svg
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="none"
            stroke={isDragActive ? "#6366f1" : "#374151"}
            strokeWidth="1.5"
            style={{ margin: "0 auto 12px", display: "block" }}
          >
            <path d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          {uploading ? (
            <p style={{ color: "#818cf8", fontSize: 14, margin: 0 }}>
              Uploading...
            </p>
          ) : acceptedFiles.length > 0 ? (
            <p style={{ color: "#4ade80", fontSize: 14, margin: 0 }}>
              ✓ {acceptedFiles[0].name}
            </p>
          ) : (
            <>
              <p
                style={{
                  color: "#e5e7eb",
                  fontSize: 14,
                  margin: "0 0 4px",
                  fontWeight: 500,
                }}
              >
                {isDragActive
                  ? "Drop your PDF here"
                  : "Drag & drop your PDF here"}
              </p>
              <p style={{ color: "#6b7280", fontSize: 13, margin: 0 }}>
                or click to browse
              </p>
            </>
          )}
        </div>

        {error && (
          <div
            style={{
              marginTop: 16,
              background: "rgba(239,68,68,0.08)",
              border: "1px solid rgba(239,68,68,0.2)",
              borderRadius: 8,
              padding: "10px 14px",
              color: "#f87171",
              fontSize: 13,
            }}
          >
            {error}
            {error.includes("daily limit") && (
              <a
                href="/dashboard/plans"
                style={{
                  color: "#818cf8",
                  marginLeft: 6,
                  textDecoration: "underline",
                }}
              >
                View plans →
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
