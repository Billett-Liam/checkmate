import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase-server";
import { extractTextFromPDF } from "@/lib/extract-text";
import { analyzeTextForAI } from "@/lib/analyze";
import { analyzeTextForSimilarity } from "@/lib/similarity";

export async function POST(request: NextRequest) {
  try {
    const { submissionId } = await request.json();
    if (!submissionId) {
      return NextResponse.json(
        { error: "Missing submissionId" },
        { status: 400 },
      );
    }

    const supabase = createServiceClient();

    // Get submission
    const { data: submission, error: fetchError } = await supabase
      .from("submissions")
      .select("*")
      .eq("id", submissionId)
      .single();

    if (fetchError || !submission) {
      return NextResponse.json(
        {
          error: "Submission not found",
          details: fetchError?.message,
        },
        { status: 404 },
      );
    }

    // Check user's plan and credits
    const { data: profile } = await supabase
      .from("profiles")
      .select("plan, credits, daily_scans_used, last_scan_date")
      .eq("id", submission.user_id)
      .single();

    const today = new Date().toISOString().split("T")[0];
    const isNewDay = profile?.last_scan_date !== today;

    // Reset daily scans if new day
    if (isNewDay) {
      await supabase
        .from("profiles")
        .update({ daily_scans_used: 0, last_scan_date: today })
        .eq("id", submission.user_id);
    }

    const dailyScansUsed = isNewDay ? 0 : (profile?.daily_scans_used ?? 0);

    // Gate check
    if (profile?.plan !== "pro") {
      if ((profile?.credits ?? 0) > 0) {
        // Deduct a credit
        await supabase
          .from("profiles")
          .update({ credits: (profile?.credits ?? 1) - 1 })
          .eq("id", submission.user_id);
      } else if (dailyScansUsed >= 1) {
        await supabase
          .from("submissions")
          .update({ status: "error" })
          .eq("id", submissionId);
        return NextResponse.json(
          {
            error:
              "Daily limit reached. Upgrade to Pro or purchase credits to continue.",
            code: "LIMIT_REACHED",
          },
          { status: 403 },
        );
      } else {
        // Free scan — increment daily count
        await supabase
          .from("profiles")
          .update({ daily_scans_used: dailyScansUsed + 1 })
          .eq("id", submission.user_id);
      }
    }

    // Mark as processing
    await supabase
      .from("submissions")
      .update({ status: "processing" })
      .eq("id", submissionId);

    // Extract text from PDF
    let text: string;
    try {
      text = await extractTextFromPDF(submission.file_url);
      console.log("Extracted text length:", text?.length);
      console.log("Extracted text preview:", text?.slice(0, 200));
    } catch (extractError) {
      console.error("PDF extraction error:", extractError);
      await supabase
        .from("submissions")
        .update({ status: "error" })
        .eq("id", submissionId);
      return NextResponse.json(
        {
          error: "Failed to extract text from PDF",
          details:
            extractError instanceof Error
              ? extractError.message
              : String(extractError),
        },
        { status: 422 },
      );
    }

    if (!text || text.trim().length < 100) {
      console.log("Text too short or empty, length:", text?.length);
      await supabase
        .from("submissions")
        .update({ status: "error" })
        .eq("id", submissionId);
      return NextResponse.json(
        {
          error: "PDF has insufficient text content",
          details: `Extracted ${text?.length ?? 0} characters`,
        },
        { status: 422 },
      );
    }

    // Run AI analysis and similarity analysis in parallel
    let analysis, similarityAnalysis;
    try {
      [analysis, similarityAnalysis] = await Promise.all([
        analyzeTextForAI(text),
        analyzeTextForSimilarity(text),
      ]);
    } catch (analysisError) {
      console.error("Analysis error:", analysisError);
      await supabase
        .from("submissions")
        .update({ status: "error" })
        .eq("id", submissionId);
      return NextResponse.json(
        {
          error: "Failed to analyse text",
          details:
            analysisError instanceof Error
              ? analysisError.message
              : String(analysisError),
        },
        { status: 500 },
      );
    }

    // Save results
    const { error: updateError } = await supabase
      .from("submissions")
      .update({
        status: "complete",
        ai_score: analysis.ai_percentage,
        similarity_score: similarityAnalysis.similarity_percentage,
        report_data: analysis,
        similarity_data: similarityAnalysis,
      })
      .eq("id", submissionId);

    if (updateError) {
      console.error("Update error:", updateError);
      return NextResponse.json(
        {
          error: "Failed to save results",
          details: updateError.message,
        },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true, analysis, similarityAnalysis });
  } catch (error) {
    console.error("Processing error:", error);
    return NextResponse.json(
      {
        error: "Processing failed",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
