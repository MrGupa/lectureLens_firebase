"use client";

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Mic, Loader2, ServerCrash } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { processLectureAudio } from '@/app/actions';
import useLocalStorage from '@/hooks/use-local-storage';
import { type Lecture } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';

type RecordingStatus = 'idle' | 'permission' | 'recording' | 'processing' | 'error';

export default function LectureRecorder() {
  const router = useRouter();
  const { toast } = useToast();
  const [lectures, setLectures] = useLocalStorage<Lecture[]>('lectures', []);
  const [status, setStatus] = useState<RecordingStatus>('idle');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      // Cleanup timer on unmount
      if (timerRef.current) clearInterval(timerRef.current);
      // Cleanup media stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startRecording = async () => {
    setStatus('permission');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast({ variant: 'destructive', title: 'Error', description: 'Media devices API not supported by your browser.' });
      setStatus('error');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setStatus('recording');
      
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      
      recorder.start();
      
      const audioChunks: Blob[] = [];
      recorder.addEventListener('dataavailable', (event) => {
        audioChunks.push(event.data);
      });

      recorder.addEventListener('stop', () => {
        handleRecordingStop(audioChunks);
        // Stop media stream tracks
        stream.getTracks().forEach(track => track.stop());
      });
      
      // Start timer
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime(prevTime => prevTime + 1);
      }, 1000);

    } catch (err) {
      console.error('Error accessing microphone:', err);
      toast({ variant: 'destructive', title: 'Microphone Access Denied', description: 'Please allow microphone access in your browser settings.' });
      setStatus('error');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };
  
  const handleRecordingStop = async (audioChunks: Blob[]) => {
    setStatus('processing');
    const audioBlob = new Blob(audioChunks, { type: 'audio/webm;codecs=opus' });

    const reader = new FileReader();
    reader.readAsDataURL(audioBlob);
    reader.onloadend = async () => {
      const base64Audio = reader.result as string;
      
      const { data, error } = await processLectureAudio(base64Audio);

      if (error || !data) {
        toast({ variant: 'destructive', title: 'Processing Failed', description: error || 'Could not process audio.' });
        setStatus('error');
        return;
      }
      
      const newId = Date.now().toString();
      const newLecture: Lecture = {
        id: newId,
        title: `Lecture - ${new Date(parseInt(newId)).toLocaleString()}`,
        date: new Date(parseInt(newId)).toISOString(),
        audioUrl: base64Audio,
        transcript: data.transcript,
        summary: data.summary,
        quizQuestions: data.quizQuestions,
      };

      setLectures(prev => [...prev, newLecture]);
      toast({ title: 'Success!', description: 'Your lecture has been processed.' });
      router.push(`/lectures/${newLecture.id}`);
    };
  };

  const toggleRecording = () => {
    if (status === 'recording') {
      stopRecording();
    } else {
      startRecording();
    }
  };
  
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  }

  const getButtonContent = () => {
    switch (status) {
      case 'recording': return 'Stop Recording';
      case 'processing': return 'Processing...';
      case 'error': return 'Try Again';
      default: return 'Start Recording';
    }
  };

  const getIcon = () => {
    switch (status) {
      case 'processing': return <Loader2 className="h-16 w-16 animate-spin text-primary" />;
      case 'error': return <ServerCrash className="h-16 w-16 text-destructive" />;
      case 'recording': return <Mic className="h-16 w-16 text-red-500 animate-pulse" />;
      default: return <Mic className="h-16 w-16 text-primary" />;
    }
  };

  return (
    <Card className="shadow-lg">
      <CardContent className="flex flex-col items-center justify-center p-10 space-y-6 min-h-[300px]">
        <button
          onClick={toggleRecording}
          disabled={status === 'processing' || status === 'permission'}
          className="relative rounded-full h-40 w-40 flex items-center justify-center bg-primary/10 hover:bg-primary/20 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
          aria-label={getButtonContent()}
        >
          {getIcon()}
          {status === 'recording' && (
            <div className="absolute bottom-4 text-lg font-mono bg-background/80 px-2 py-1 rounded-md shadow-sm">
              {formatTime(recordingTime)}
            </div>
          )}
        </button>
        <div className="text-center">
          <p className="text-xl font-medium">
            {status === 'recording' ? 'Recording in progress...' :
             status === 'processing' ? 'Analyzing your lecture...' :
             status === 'error' ? 'Something went wrong.' :
             'Ready to record'
            }
          </p>
          <p className="text-muted-foreground text-sm mt-1">
            {status === 'processing' ? 'This may take a few moments. Please wait.' :
             status === 'error' ? 'Please check permissions and try again.' :
             'Your recording will be transcribed and summarized by AI.'
            }
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
