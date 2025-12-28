'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-lecture-key-points.ts';
import '@/ai/flows/generate-quiz-questions.ts';
import '@/ai/flows/transcribe-lecture-audio.ts';
import '@/ai/flows/evaluate-quiz-answer.ts';
