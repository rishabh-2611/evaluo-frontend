'use client';

import { useQuery, useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { BookOpen, Clock, Award, PlayCircle } from 'lucide-react';
import { toast } from 'sonner';

import { getAvailableExams } from './exams.api';
import { startAttempt } from '@/features/attempts/attempts.api';
import { useExamTimerStore } from '@/store/exam-timer.store';
import { QUERY_KEYS, ROUTES } from '@/config/constants';
import { Exam } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

function ExamCard({ exam }: { exam: Exam }) {
  const router = useRouter();
  const startTimer = useExamTimerStore((s) => s.startTimer);

  const { mutate, isPending } = useMutation({
    mutationFn: () => startAttempt(exam.id),
    onSuccess: (attempt) => {
      startTimer(exam.id, attempt.id, exam.durationMinutes);
      router.push(ROUTES.examAttempt(exam.id));
    },
    onError: () => toast.error('Failed to start exam. Please try again.'),
  });

  return (
    <Card className="flex flex-col transition-shadow hover:shadow-md">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="line-clamp-2 text-lg">{exam.title}</CardTitle>
          <Badge variant="secondary">
            {exam.totalQuestions} Qs
          </Badge>
        </div>
        <CardDescription className="line-clamp-3">
          {exam.description}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            {exam.durationMinutes} minutes
          </div>
          <div className="flex items-center gap-1.5">
            <Award className="h-4 w-4" />
            Pass: {exam.passingScore}%
          </div>
          <div className="flex items-center gap-1.5">
            <BookOpen className="h-4 w-4" />
            {exam.totalPoints} pts total
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button
          onClick={() => mutate()}
          disabled={isPending}
          className="w-full"
        >
          <PlayCircle className="mr-2 h-4 w-4" />
          {isPending ? 'Starting…' : 'Start Exam'}
        </Button>
      </CardFooter>
    </Card>
  );
}

export function AvailableExams() {
  const { data: exams, isLoading } = useQuery({
    queryKey: [QUERY_KEYS.exams, 'available'],
    queryFn: getAvailableExams,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Available Exams</h1>
        <p className="text-muted-foreground">
          Choose an exam to begin your assessment
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-1/2" />
              </CardContent>
              <CardFooter>
                <Skeleton className="h-10 w-full" />
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : exams?.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <BookOpen className="mb-4 h-12 w-12 text-muted-foreground" />
            <p className="text-lg font-medium">No exams available</p>
            <p className="text-muted-foreground">
              Check back later for new exams
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {exams?.map((exam) => (
            <ExamCard key={exam.id} exam={exam} />
          ))}
        </div>
      )}
    </div>
  );
}
