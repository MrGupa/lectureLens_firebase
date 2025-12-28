'use server';

/**
 * @fileOverview A flow to transcribe lecture audio into text.
 *
 * - transcribeLectureAudio - A function that handles the lecture audio transcription process.
 * - TranscribeLectureAudioInput - The input type for the transcribeLectureAudio function.
 * - TranscribeLectureAudioOutput - The return type for the transcribeLectureAudio function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

const TranscribeLectureAudioInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      'The audio data URI of the lecture recording.  It must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'      
    ),
});
export type TranscribeLectureAudioInput = z.infer<typeof TranscribeLectureAudioInputSchema>;

const TranscribeLectureAudioOutputSchema = z.object({
  transcription: z.string().describe('The transcribed text of the lecture audio.'),
});
export type TranscribeLectureAudioOutput = z.infer<typeof TranscribeLectureAudioOutputSchema>;

export async function transcribeLectureAudio(input: TranscribeLectureAudioInput): Promise<TranscribeLectureAudioOutput> {
  return transcribeLectureAudioFlow(input);
}

const transcribeLectureAudioPrompt = ai.definePrompt({
  name: 'transcribeLectureAudioPrompt',
  input: {schema: TranscribeLectureAudioInputSchema},
  output: {schema: TranscribeLectureAudioOutputSchema},
  prompt: `Transcribe the following lecture audio into text:\n\n{{media url=audioDataUri}}`,
});

const transcribeLectureAudioFlow = ai.defineFlow(
  {
    name: 'transcribeLectureAudioFlow',
    inputSchema: TranscribeLectureAudioInputSchema,
    outputSchema: TranscribeLectureAudioOutputSchema,
  },
  async input => {
    const {output} = await transcribeLectureAudioPrompt(input);
    return output!;
  }
);
