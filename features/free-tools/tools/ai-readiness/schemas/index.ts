import { z } from "zod";

export const AssessmentAnswersSchema = z.record(z.string(), z.number().int().min(1).max(4));
export type AssessmentAnswers = z.infer<typeof AssessmentAnswersSchema>;
