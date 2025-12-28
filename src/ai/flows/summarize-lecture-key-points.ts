'use server';

/**
 * @fileOverview Summarizes the transcribed text of a lecture, highlighting key points.
 *
 * - summarizeLectureKeyPoints - A function that summarizes the lecture transcript.
 * - SummarizeLectureKeyPointsInput - The input type for the summarizeLectureKeyPoints function.
 * - SummarizeLectureKeyPointsOutput - The return type for the summarizeLectureKeyPoints function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeLectureKeyPointsInputSchema = z.object({
  transcript: z
    .string()
    .describe('The transcribed text of the lecture.'),
});
export type SummarizeLectureKeyPointsInput = z.infer<typeof SummarizeLectureKeyPointsInputSchema>;

const SummarizeLectureKeyPointsOutputSchema = z.object({
  summary: z.string().describe('The summarized key points of the lecture.'),
});
export type SummarizeLectureKeyPointsOutput = z.infer<typeof SummarizeLectureKeyPointsOutputSchema>;

export async function summarizeLectureKeyPoints(
  input: SummarizeLectureKeyPointsInput
): Promise<SummarizeLectureKeyPointsOutput> {
  return summarizeLectureKeyPointsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeLectureKeyPointsPrompt',
  input: {schema: SummarizeLectureKeyPointsInputSchema},
  output: {schema: SummarizeLectureKeyPointsOutputSchema},
  prompt: `You are a helpful assistant that summarizes lecture transcripts into key points.

  Please summarize the following transcript, extracting the most important information and concepts.

  Transcript: {{{transcript}}}`,
});

const summarizeLectureKeyPointsFlow = ai.defineFlow(
  {
    name: 'summarizeLectureKeyPointsFlow',
    inputSchema: SummarizeLectureKeyPointsInputSchema,
    outputSchema: SummarizeLectureKeyPointsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
