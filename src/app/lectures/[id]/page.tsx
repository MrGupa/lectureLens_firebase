'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
import { ArrowLeft, BookOpen, FileText, HelpCircle, Loader2, Pause, Play, Trash2 } from 'lucide-react';
import useLocalStorage from '@/hooks/use-local-storage';
import { type Lecture } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function LecturePage() {
  const params = useParams();
  const id = params.id as string;
  const [lectures] = useLocalStorage<Lecture[]>('lectures', []);
  const [lecture, setLecture] = useState<Lecture | undefined | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const foundLecture = lectures.find((l) => l.id === id);
    setLecture(foundLecture);
  }, [lectures, id]);

  useEffect(() => {
    if (lecture?.audioUrl) {
      const audioElement = new Audio(lecture.audioUrl);
      audioRef.current = audioElement;

      const onPlay = () => setIsPlaying(true);
      const onPause = () => setIsPlaying(false);

      audioElement.addEventListener('play', onPlay);
      audioElement.addEventListener('pause', onPause);
      audioElement.addEventListener('ended', onPause);

      return () => {
        audioElement.pause();
        audioElement.removeEventListener('play', onPlay);
        audioElement.removeEventListener('pause', onPause);
        audioElement.removeEventListener('ended', onPause);
        audioRef.current = null;
      };
    }
  }, [lecture?.audioUrl]);

  const toggleAudio = () => {
    if (audioRef.current) {
      if (audioRef.current.paused) {
        audioRef.current.play();
      } else {
        audioRef.current.pause();
      }
    }
  };
  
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
    <div className="container mx-auto max-w-5xl py-8 px-4 sm:px-6 lg:px-8">
      <Link href="/" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to all lectures
      </Link>
      
      <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl truncate">{lecture.title}</h1>
          <p className="mt-1 text-muted-foreground">{new Date(lecture.date).toLocaleString()}</p>
        </div>
        {lecture.audioUrl && (
          <Button onClick={toggleAudio} variant="outline">
            {isPlaying ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
            {isPlaying ? 'Pause Recording' : 'Play Recording'}
          </Button>
        )}
      </div>

      <Tabs defaultValue="summary" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="summary"><BookOpen className="mr-2 h-4 w-4"/>Summary</TabsTrigger>
          <TabsTrigger value="transcript"><FileText className="mr-2 h-4 w-4"/>Transcript</TabsTrigger>
          <TabsTrigger value="quiz"><HelpCircle className="mr-2 h-4 w-4"/>Quiz</TabsTrigger>
        </TabsList>
        <TabsContent value="summary">
          <Card>
            <CardHeader>
              <CardTitle>AI-Generated Summary</CardTitle>
              <CardDescription>Key points extracted from the lecture.</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96 pr-4">
                <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap leading-relaxed">{lecture.summary || 'No summary generated.'}</div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="transcript">
          <Card>
            <CardHeader>
              <CardTitle>Full Transcript</CardTitle>
              <CardDescription>The complete text from the lecture recording.</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96 pr-4">
                <p className="whitespace-pre-wrap leading-relaxed">{lecture.transcript || 'No transcript available.'}</p>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="quiz">
          <Card>
            <CardHeader>
              <CardTitle>Test Your Knowledge</CardTitle>
              <CardDescription>Take a short quiz based on the lecture content.</CardDescription>
            </CardHeader>
            <CardContent className="text-center flex flex-col items-center justify-center h-96">
              <HelpCircle className="h-16 w-16 text-muted-foreground mb-4"/>
              <p className="text-lg mb-4">Ready to check your understanding?</p>
              <Button asChild size="lg">
                <Link href={`/lectures/${lecture.id}/quiz`}>Start Quiz</Link>
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
