'use client';

import { useState } from 'react';
import { type Lecture, type QuizAttempt } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface QuizViewProps {
  lecture: Lecture;
}

export default function QuizView({ lecture }: QuizViewProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<QuizAttempt[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [isFinished, setIsFinished] = useState(false);

  const questions = lecture.quizQuestions || [];
  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex) / questions.length) * 100;

  const handleNext = () => {
    const newAnswer: QuizAttempt = { question: currentQuestion, answer: currentAnswer };
    const updatedAnswers = [...answers, newAnswer];
    
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setAnswers(updatedAnswers);
      setCurrentAnswer('');
    } else {
      setAnswers(updatedAnswers);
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
  
  if (isFinished) {
    return (
      <Card>
        <CardHeader className="items-center">
            <CheckCircle2 className="w-16 h-16 text-green-500 mb-4"/>
            <CardTitle className="text-2xl">Quiz Complete!</CardTitle>
            <CardDescription>Great job reviewing the material.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <h3 className="font-semibold text-lg">Your Answers:</h3>
            <ScrollArea className="h-96 pr-4">
              <div className="space-y-4">
              {answers.map((attempt, index) => (
                  <div key={index} className="p-4 border rounded-lg bg-background">
                      <p className="font-medium text-foreground mb-2">{index + 1}. {attempt.question}</p>
                      <p className="text-muted-foreground pl-4 border-l-2">{attempt.answer || "No answer provided."}</p>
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
          {currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
        </Button>
      </CardFooter>
    </Card>
  );
}
