export interface QuizAttempt {
  question: string;
  answer: string;
}

export interface Lecture {
  id: string;
  title: string;
  date: string;
  audioUrl?: string; // Data URI
  transcript?: string;
  summary?: string;
  quizQuestions?: string[];
}
