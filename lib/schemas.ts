import { z } from "zod";

const InterviewQuestionSchema = z.object({
  type: z.enum(["Technical", "Behavioral"]),
  question: z.string().min(1).max(500),
  hint: z.string().min(1).max(300),
}).strict();

const InterviewQuestionsSchema = z
  .array(InterviewQuestionSchema)
  .length(5)
  .refine(
    (questions) =>
      questions.some((question) => question.type === "Technical") &&
      questions.some((question) => question.type === "Behavioral"),
  );

export const AnalysisSchema = z.object({
  fitScore: z.number().int().min(0).max(100),
  scoreExplanation: z.string().min(1).max(300).refine((text) => !/[\r\n]/.test(text)),
  matchedSkills: z.array(z.string().min(1).max(80)).max(30),
  missingKeywords: z.array(z.string().min(1).max(80)).max(30),
  rewrittenBullets: z.array(z.string().min(1).max(500)).length(3),
  interviewQuestions: InterviewQuestionsSchema,
}).strict();

export const FeedbackSchema = z.object({
  feedback: z.string().min(1).max(2000),
  strengths: z.array(z.string().min(1).max(200)).max(4),
  improvements: z.array(z.string().min(1).max(200)).max(4),
}).strict();

export const HistoryEntrySchema = z.object({
  id: z.string().min(1),
  createdAt: z.string().datetime(),
  analysis: AnalysisSchema,
  jobDescription: z.string().min(40).max(15_000),
}).strict();

export const HistorySchema = z.array(HistoryEntrySchema).max(5);

export type Analysis = z.infer<typeof AnalysisSchema>;
export type Feedback = z.infer<typeof FeedbackSchema>;
export type HistoryEntry = z.infer<typeof HistoryEntrySchema>;
