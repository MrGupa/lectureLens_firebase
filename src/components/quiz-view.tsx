'use client';

import { useState } from 'react';
import { type Lecture, type QuizAttempt } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, RotateCcw, Loader2, XCircle } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { evaluateQuizAnswer } from '@/app/actions';

interface QuizViewProps {
  lecture: Lecture;
}

export default function QuizView({ lecture }: QuizViewProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<QuizAttempt[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [isFinished, setIsFinished] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);

  const questions = lecture.quizQuestions || [];
  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex) / questions.length) * 100;

  const handleNext = async () => {
    const newAnswer: QuizAttempt = { question: currentQuestion, answer: currentAnswer };
    const updatedAnswers = [...answers, newAnswer];
    setAnswers(updatedAnswers);
    
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setCurrentAnswer('');
    } else {
      setIsEvaluating(true);
      const evaluatedAnswers = await Promise.all(
        updatedAnswers.map(async (attempt) => {
          const { data, error } = await evaluateQuizAnswer({
            transcript: lecture.transcript || '',
            question: attempt.question,
            userAnswer: attempt.answer
          });
          if (error || !data) {
            return { ...attempt, feedback: 'Could not evaluate answer.', isCorrect: false };
          }
          return { ...attempt, ...data };
        })
      );
      setAnswers(evaluatedAnswers);
      setIsEvaluating(false);
      setIsFinished(true);
    }
  };
  
  const handleRestart = () => {
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setCurrentAnswer('');
    setIsFinished(false);
  }

  if (questions.length === 0) {
    return (
      <Card className="text-center p-8">
        <CardTitle>No Quiz Available</CardTitle>
        <CardDescription>There are no quiz questions for this lecture.</CardDescription>
      </Card>
    );
  }
  
  if (isEvaluating) {
    return (
        <Card className="flex flex-col items-center justify-center p-8 min-h-[400px]">
            <Loader2 className="w-16 h-16 text-primary animate-spin mb-4"/>
            <CardTitle className="text-2xl">Evaluating your answers...</CardTitle>
            <CardDescription>The AI is checking your work. Please wait a moment.</CardDescription>
        </Card>
    );
  }

  if (isFinished) {
    const correctCount = answers.filter(a => a.isCorrect).length;
    const totalCount = answers.length;

    return (
      <Card>
        <CardHeader className="items-center">
            <CheckCircle2 className="w-16 h-16 text-green-500 mb-4"/>
            <CardTitle className="text-2xl">Quiz Complete!</CardTitle>
            <CardDescription>You got {correctCount} out of {totalCount} correct.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <h3 className="font-semibold text-lg">Your Results:</h3>
            <ScrollArea className="h-96 pr-4">
              <div className="space-y-4">
              {answers.map((attempt, index) => (
                  <div key={index} className="p-4 border rounded-lg bg-background">
                      <p className="font-medium text-foreground mb-2">{index + 1}. {attempt.question}</p>
                      <p className="text-muted-foreground pl-4 border-l-2 mb-2">{attempt.answer || "No answer provided."}</p>
                      <div className={`flex items-start gap-2 p-2 rounded-md text-sm ${attempt.isCorrect ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
                        {attempt.isCorrect ? <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0"/> : <XCircle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0"/>}
                        <div>
                          <p className={`font-semibold ${attempt.isCorrect ? 'text-green-800 dark:text-green-300' : 'text-red-800 dark:text-red-300'}`}>
                            {attempt.isCorrect ? 'Correct' : 'Incorrect'}
                          </p>
                          <p className={`${attempt.isCorrect ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                            {attempt.feedback}
                          </p>
                        </div>
                      </div>
                  </div>
              ))}
              </div>
            </ScrollArea>
        </CardContent>
        <CardFooter>
            <Button onClick={handleRestart} className="w-full">
                <RotateCcw className="mr-2 h-4 w-4"/>
                Take Again
            </Button>
        </CardFooter>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <Progress value={progress} className="mb-4" />
        <CardTitle>Question {currentQuestionIndex + 1} of {questions.length}</CardTitle>
        <CardDescription className="text-lg pt-2">{currentQuestion}</CardDescription>
      </CardHeader>
      <CardContent>
        <Textarea
          placeholder="Type your answer here..."
          value={currentAnswer}
          onChange={(e) => setCurrentAnswer(e.target.value)}
          rows={5}
          className="resize-none"
        />
      </CardContent>
      <CardFooter>
        <Button onClick={handleNext} className="w-full" disabled={!currentAnswer.trim()}>
          {currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'Finish & Evaluate'}
        </Button>
      </CardFooter>
    </Card>
  );
}
