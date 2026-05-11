import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase-server";
import { extractTextFromPDF } from "@/lib/extract-text";
import { analyzeTextForAI } from "@/lib/analyze";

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

    // Analyse with Claude
    let analysis;
    try {
      analysis = await analyzeTextForAI(text);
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
        report_data: analysis,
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

    return NextResponse.json({ success: true, analysis });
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
