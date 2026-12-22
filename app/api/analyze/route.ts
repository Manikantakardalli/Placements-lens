import { NextResponse } from "next/server";
import { z } from "zod";
import { analyzeWithAi } from "@/lib/ai";
import { extractPdfText } from "@/lib/pdf";

export const runtime = "nodejs";
export const maxDuration = 60;

const InputSchema = z.object({
  resumeText: z.string().min(40).max(25_000),
  jobDescription: z.string().min(40).max(15_000),
});

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong while analyzing your resume.";
}

export async function POST(request: Request) {
  let resumeText = "";
  let jobDescription = "";

  try {
    if (request.headers.get("content-type")?.includes("multipart/form-data")) {
      const form = await request.formData();
      const pdf = form.get("resumePdf");
      jobDescription = String(form.get("jobDescription") ?? "");
      resumeText = String(form.get("resumeText") ?? "");
      if (pdf instanceof File && pdf.size > 0) resumeText = await extractPdfText(pdf);
    } else {
      const body: unknown = await request.json();
      const parsed = InputSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: "Add a resume (at least 40 characters) and job description (at least 40 characters)." },
          { status: 400 },
        );
      }
      ({ resumeText, jobDescription } = parsed.data);
    }
  } catch (error) {
    return NextResponse.json({ error: messageOf(error) }, { status: 400 });
  }

  const input = InputSchema.safeParse({ resumeText, jobDescription });
  if (!input.success) {
    return NextResponse.json(
      { error: "Add a resume (at least 40 characters) and job description (at least 40 characters)." },
      { status: 400 },
    );
  }

  try {
    const analysis = await analyzeWithAi(input.data.resumeText, input.data.jobDescription);
    return NextResponse.json({ analysis });
  } catch (error) {
    const message = messageOf(error);
    const status = message.includes("not configured")
      ? 503
      : error instanceof z.ZodError || error instanceof SyntaxError
        ? 502
        : message.includes("timed out") || (error instanceof Error && error.name === "TimeoutError")
          ? 504
          : 502;
    return NextResponse.json(
      {
        error:
          status === 502 && (error instanceof z.ZodError || error instanceof SyntaxError)
            ? "The AI provider returned an invalid response. Please retry."
            : message,
      },
      { status },
    );
  }
}
