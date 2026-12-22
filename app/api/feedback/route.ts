import { NextResponse } from "next/server";
import { z } from "zod";
import { reviewAnswer } from "@/lib/ai";

export const runtime = "nodejs";
export const maxDuration = 60;

const InputSchema = z.object({
  question: z.string().min(1).max(500),
  answer: z.string().min(10).max(8_000),
  jobDescription: z.string().min(40).max(15_000),
});

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const input = InputSchema.safeParse(body);
  if (!input.success) {
    return NextResponse.json({ error: "Enter an answer of at least 10 characters to get feedback." }, { status: 400 });
  }

  try {
    const feedback = await reviewAnswer(
      input.data.question,
      input.data.answer,
      input.data.jobDescription,
    );
    return NextResponse.json({ feedback });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not review this answer.";
    const status = message.includes("not configured")
      ? 503
      : error instanceof z.ZodError || error instanceof SyntaxError
        ? 502
        : error instanceof Error && error.name === "TimeoutError"
          ? 504
          : 502;
    return NextResponse.json(
      {
        error:
          status === 502 && (error instanceof z.ZodError || error instanceof SyntaxError)
            ? "The AI provider returned invalid feedback. Please retry."
            : message,
      },
      { status },
    );
  }
}
