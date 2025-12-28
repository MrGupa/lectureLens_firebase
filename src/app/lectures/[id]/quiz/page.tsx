'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import useLocalStorage from '@/hooks/use-local-storage';
import { type Lecture } from '@/lib/types';
import QuizView from '@/components/quiz-view';

export default function QuizPage() {
  const params = useParams<{ id: string }>();
  const [lectures] = useLocalStorage<Lecture[]>('lectures', []);
  const [lecture, setLecture] = useState<Lecture | undefined | null>(null);

  useEffect(() => {
    const foundLecture = lectures.find((l) => l.id === params.id);
    setLecture(foundLecture);
  }, [lectures, params.id]);

  if (lecture === null) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-theme(spacing.14))]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (lecture === undefined) {
    notFound();
  }

  return (
    <div className="container mx-auto max-w-3xl py-8 px-4 sm:px-6 lg:px-8">
      <Link href={`/lectures/${params.id}`} className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Lecture
      </Link>
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold tracking-tight text-foreground">Quiz Time!</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Based on "{lecture.title}"
        </p>
      </div>
      <QuizView lecture={lecture} />
    </div>
  );
}
