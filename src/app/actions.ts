'use server';

import { transcribeLectureAudio } from '@/ai/flows/transcribe-lecture-audio';
import { summarizeLectureKeyPoints } from '@/ai/flows/summarize-lecture-key-points';
import { generateQuizQuestions } from '@/ai/flows/generate-quiz-questions';

interface ProcessedLectureData {
  transcript: string;
  summary: string;
  quizQuestions: string[];
}

export async function processLectureAudio(audioDataUri: string): Promise<{ data: ProcessedLectureData | null; error: string | null; }> {
  try {
    // Step 1: Transcribe Audio
    const { transcription } = await transcribeLectureAudio({ audioDataUri });
    if (!transcription) {
      throw new Error('Transcription failed. The audio might be silent or unclear.');
    }

    // Step 2: Summarize and Generate Quiz in parallel
    const [summaryResult, quizResult] = await Promise.all([
      summarizeLectureKeyPoints({ transcript: transcription }),
      generateQuizQuestions({ transcript: transcription }),
    ]);

    const { summary } = summaryResult;
    if (!summary) {
      throw new Error('Summarization failed.');
    }
    
    const { questions: quizQuestions } = quizResult;
    if (!quizQuestions || quizQuestions.length === 0) {
      throw new Error('Quiz generation failed.');
    }

    return {
      data: {
        transcript: transcription,
        summary: summary,
        quizQuestions: quizQuestions,
      },
      error: null,
    };
  } catch (error) {
    console.error('Error processing lecture audio:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred during processing.';
    return { data: null, error: errorMessage };
  }
}
