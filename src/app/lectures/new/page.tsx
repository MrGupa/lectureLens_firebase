import LectureRecorder from '@/components/lecture-recorder';

export default function NewLecturePage() {
  return (
    <div className="container mx-auto max-w-3xl py-8 px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold tracking-tight text-foreground">Record a New Lecture</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Click the microphone to start recording. Click again to stop.
        </p>
      </div>
      <LectureRecorder />
    </div>
  );
}
