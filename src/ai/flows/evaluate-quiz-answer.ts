'use server';

/**
 * @fileOverview This file defines a Genkit flow for evaluating a user's quiz answer.
 *
 * - evaluateQuizAnswer - A function to evaluate a quiz answer against the lecture transcript.
 * - EvaluateQuizAnswerInput - The input type for the function.
 * - EvaluateQuizAnswerOutput - The output type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const EvaluateQuizAnswerInputSchema = z.object({
  transcript: z.string().describe('The full transcript of the lecture.'),
  question: z.string().describe('The quiz question that was asked.'),
  userAnswer: z.string().describe("The user's answer to the question."),
});
export type EvaluateQuizAnswerInput = z.infer<
  typeof EvaluateQuizAnswerInputSchema
>;

const EvaluateQuizAnswerOutputSchema = z.object({
  isCorrect: z
    .boolean()
    .describe(
      'Whether the user answer is correct based on the provided transcript.'
    ),
  feedback: z
    .string()
    .describe(
      'Feedback for the user, explaining why the answer is correct or incorrect.'
    ),
});
export type EvaluateQuizAnswerOutput = z.infer<
  typeof EvaluateQuizAnswerOutputSchema
>;

export async function evaluateQuizAnswer(
  input: EvaluateQuizAnswerInput
): Promise<EvaluateQuizAnswerOutput> {
  return evaluateQuizAnswerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'evaluateQuizAnswerPrompt',
  input: { schema: EvaluateQuizAnswerInputSchema },
  output: { schema: EvaluateQuizAnswerOutputSchema },
  prompt: `You are a teacher evaluating a quiz answer.
    Based on the provided lecture transcript, determine if the user's answer to the question is correct.
    Provide brief feedback explaining your reasoning.

    Lecture Transcript:
    {{{transcript}}}

    Question:
    "{{{question}}}"

    User's Answer:
    "{{{userAnswer}}}"
    `,
});

const evaluateQuizAnswerFlow = ai.defineFlow(
  {
    name: 'evaluateQuizAnswerFlow',
    inputSchema: EvaluateQuizAnswerInputSchema,
    outputSchema: EvaluateQuizAnswerOutputSchema,
  },
  async input => {
    const { output } = await prompt(input);
    return output!;
  }
);
