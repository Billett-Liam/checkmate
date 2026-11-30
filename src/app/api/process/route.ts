import { NextRequest, NextResponse } from "next/server";
import {
  createServerSideClient,
  createServiceClient,
} from "@/lib/supabase-server";
import { extractTextFromPDF } from "@/lib/extract-text";
import { analyzeTextForAI } from "@/lib/analyze";
import { analyzeTextForSimilarity } from "@/lib/similarity";

export const maxDuration = 300;

const MAX_BYTES = 10 * 1024 * 1024;

const fail = (error: string, code: string, status: number) =>
  NextResponse.json({ error, code }, { status });

// Older rows hold a public URL, newer ones a storage path. Only a path inside
// the owner's own folder is ever read, whatever the client stored.
function storagePath(stored: string, userId: string): string | null {
  const marker = "/storage/v1/object/public/submissions/";
  const at = stored.indexOf(marker);
  let path = stored;
  if (at !== -1) {
    try {
      path = decodeURIComponent(stored.slice(at + marker.length));
    } catch {
      return null;
    }
  }
  if (!path.startsWith(`${userId}/`) || path.split("/").includes("..")) {
    return null;
  }
  return path;
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const submissionId = body?.submissionId;
  if (typeof submissionId !== "string") {
    return fail("Missing submissionId", "BAD_REQUEST", 400);
  }

  const auth = await createServerSideClient();
  const {
    data: { user },
  } = await auth.auth.getUser();
  if (!user) return fail("Sign in to scan a document.", "SIGNED_OUT", 401);

  const db = createServiceClient();

  // One transaction claims the document, spends the scan and records it, so
  // parallel requests or a crash can't double-spend or lose a charge.
  const { data: charge, error: reserveError } = await db.rpc("reserve_scan", {
    p_submission_id: submissionId,
    p_user_id: user.id,
  });
  if (reserveError) {
    console.error("Reserve error:", reserveError.message);
    return fail("The scan couldn't start. Try again.", "UNAVAILABLE", 503);
  }
  if (!charge) return fail("Document not found.", "NOT_FOUND", 404);
  if (charge === "limit") {
    return fail(
      "You've used today's free scan. Buy a credit or upgrade to Pro to scan now.",
      "LIMIT_REACHED",
      403,
    );
  }

  try {
    const { data: submission, error: readError } = await db
      .from("submissions")
      .select("file_url")
      .eq("id", submissionId)
      .single();
    if (readError || !submission) throw new Error("Document unreadable");

    const path = storagePath(submission.file_url, user.id);
    const file = path
      ? (await db.storage.from("submissions").download(path)).data
      : null;
    if (!file) throw new ScanError("The uploaded file couldn't be read.");
    if (file.size > MAX_BYTES) {
      throw new ScanError("That PDF is over the 10MB limit.");
    }

    let text: string;
    try {
      text = await extractTextFromPDF(file);
    } catch {
      throw new ScanError(
        "That PDF couldn't be read. It may be damaged or password protected.",
      );
    }
    if (text.trim().length < 100) {
      throw new ScanError(
        "There isn't enough selectable text in that PDF. Scanned pages can't be read.",
      );
    }

    const [analysis, similarity] = await Promise.all([
      analyzeTextForAI(text),
      analyzeTextForSimilarity(text),
    ]);

    const { data: saved, error: saveError } = await db
      .from("submissions")
      .update({
        status: "complete",
        ai_score: analysis.ai_percentage,
        similarity_score: similarity.similarity_percentage,
        report_data: analysis,
        similarity_data: similarity,
      })
      .eq("id", submissionId)
      .eq("status", "processing")
      .select("id");
    if (saveError || !saved?.length) {
      throw new Error(saveError?.message ?? "Report not saved");
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    // Never log document text: log only the failure itself.
    console.error("Scan failed:", error instanceof Error ? error.message : "");
    const { error: failError } = await db.rpc("fail_scan", {
      p_submission_id: submissionId,
    });
    // Still processing, so expire_stale_scans refunds it later.
    if (failError) console.error("Refund deferred:", failError.message);
    return error instanceof ScanError
      ? fail(`${error.message} This scan wasn't charged.`, "UNREADABLE", 422)
      : fail(
          "The scan failed and wasn't charged. Try uploading again.",
          "FAILED",
          500,
        );
  }
}

class ScanError extends Error {}
