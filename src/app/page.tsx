"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { PlusCircle, Mic, BookOpen, FileText, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { type Lecture } from '@/lib/types';
import useLocalStorage from '@/hooks/use-local-storage';

export default function Home() {
  const [lectures, setLectures] = useLocalStorage<Lecture[]>('lectures', []);
  const [isClient, setIsClient] = useState(false);
  const [lectureToDelete, setLectureToDelete] = useState<string | null>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleDelete = () => {
    if (lectureToDelete) {
      setLectures(lectures.filter((lecture) => lecture.id !== lectureToDelete));
      setLectureToDelete(null);
    }
  };

  if (!isClient) {
    return (
      <div className="container mx-auto max-w-5xl py-8 px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">My Lectures</h1>
          <Button asChild>
            <Link href="/lectures/new">
              <PlusCircle className="mr-2 h-4 w-4" />
              New Lecture
            </Link>
          </Button>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 w-3/4 bg-muted rounded-md" />
                <div className="h-4 w-1/2 bg-muted rounded-md" />
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="h-4 w-full bg-muted rounded-md" />
                <div className="h-4 w-full bg-muted rounded-md" />
              </CardContent>
              <CardFooter>
                <div className="h-10 w-full bg-muted rounded-md" />
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const sortedLectures = [...lectures].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <>
      <div className="container mx-auto max-w-5xl py-8 px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">My Lectures</h1>
          <Button asChild>
            <Link href="/lectures/new">
              <PlusCircle className="mr-2 h-4 w-4" />
              New Lecture
            </Link>
          </Button>
        </div>

        {sortedLectures.length === 0 ? (
          <div className="text-center py-16 border-2 border-dashed rounded-lg">
            <Mic className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium text-foreground">No lectures recorded yet</h3>
            <p className="mt-2 text-sm text-muted-foreground">Click "New Lecture" to get started.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {sortedLectures.map((lecture) => (
              <Card key={lecture.id} className="flex flex-col hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="truncate pr-2">{lecture.title}</CardTitle>
                      <CardDescription>{new Date(lecture.date).toLocaleDateString()}</CardDescription>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 flex-shrink-0"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setLectureToDelete(lecture.id)
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                      <span className="sr-only">Delete lecture</span>
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="flex-grow">
                  <div className="flex flex-col space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center">
                      <BookOpen className="h-4 w-4 mr-2 flex-shrink-0" />
                      <span className="truncate">{lecture.summary ? 'Summary available' : 'No summary'}</span>
                    </div>
                    <div className="flex items-center">
                      <FileText className="h-4 w-4 mr-2 flex-shrink-0" />
                      <span className="truncate">{lecture.transcript ? 'Transcript available' : 'No transcript'}</span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button asChild className="w-full">
                    <Link href={`/lectures/${lecture.id}`}>View Details</Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
      <AlertDialog open={!!lectureToDelete} onOpenChange={(open) => !open && setLectureToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the lecture
              and all of its associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
