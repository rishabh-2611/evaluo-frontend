'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import {
  CheckCircle2,
  XCircle,
  MinusCircle,
  Trophy,
  ArrowLeft,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

import { getAttemptResult as getResult } from '@/api/attempts.api';
import { QUERY_KEYS, ROUTES } from '@/config/constants';
import type { QuestionResult } from '@/types';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

interface ResultViewProps {
  attemptId: string;
}

function formatSelected(qr: QuestionResult) {
  if (qr.questionType === 'NAT') {
    return qr.selectedText ? `NAT: ${qr.selectedText}` : 'Not answered';
  }

  if (qr.questionType === 'TRUE_FALSE') {
    if (qr.selectedBoolean === null || qr.selectedBoolean === undefined) {
      return 'Not answered';
    }
    return qr.selectedBoolean ? 'True' : 'False';
  }

  if (qr.questionType === 'MSQ') {
    return qr.selectedOptionIds?.length ? qr.selectedOptionIds.join(', ') : 'Not answered';
  }

  return qr.selectedOptionId ? `(${qr.selectedOptionId}) ${qr.selectedOptionText ?? ''}`.trim() : 'Not answered';
}

export function ResultView({ attemptId }: ResultViewProps) {
  const { data: result, isLoading } = useQuery({
    queryKey: [QUERY_KEYS.result, attemptId],
    queryFn: () => getResult(attemptId),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 md:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!result) return null;

  const pieData = [
    { name: 'Correct', value: result.correctCount, color: '#22c55e' },
    { name: 'Wrong', value: result.wrongCount, color: '#ef4444' },
    { name: 'Skipped', value: result.skippedCount, color: '#94a3b8' },
  ].filter((d) => d.value > 0);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href={ROUTES.availableExams}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">
            {result.examTitle}
          </h1>
          <p className="text-muted-foreground">Your result summary</p>
        </div>
        <Badge
          variant={result.passed ? 'default' : 'destructive'}
          className="flex items-center gap-1.5 px-4 py-2 text-sm"
        >
          {result.passed ? (
            <Trophy className="h-4 w-4" />
          ) : (
            <XCircle className="h-4 w-4" />
          )}
          {result.passed ? 'Passed' : 'Failed'}
        </Badge>
      </div>

      {/* Score overview */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-medium">Overall Score</span>
              <span className="text-2xl font-bold">
                {result.totalScore} / {result.totalPoints}
              </span>
            </div>
            <Progress
              value={result.accuracyPercentage}
              className={cn(
                'h-3',
                result.passed ? '[&>div]:bg-green-500' : '[&>div]:bg-red-500',
              )}
            />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Accuracy: {result.accuracyPercentage.toFixed(1)}%</span>
              <span>By: {result.userName}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats grid */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-green-600">
              <CheckCircle2 className="h-4 w-4" />
              Correct
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{result.correctCount}</p>
            <p className="text-sm text-muted-foreground">
              out of {result.correctCount + result.wrongCount + result.skippedCount} questions
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-red-600">
              <XCircle className="h-4 w-4" />
              Wrong
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{result.wrongCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <MinusCircle className="h-4 w-4" />
              Skipped
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{result.skippedCount}</p>
          </CardContent>
        </Card>
      </div>

      {/* Pie chart */}
      <Card>
        <CardHeader>
          <CardTitle>Answer Breakdown</CardTitle>
          <CardDescription>
            Visual breakdown of your responses
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={4}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => [`${v} questions`, '']} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Per-question review */}
      <Card>
        <CardHeader>
          <CardTitle>Question Review</CardTitle>
          <CardDescription>
            See how you answered each question
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {result.questionResults.map((qr, i) => (
              <div key={qr.questionId}>
                {i > 0 && <Separator className="mb-4" />}
                <div className="flex items-start gap-3">
                  {qr.isCorrect ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-500" />
                  ) : (
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
                  )}
                  <div className="flex-1 space-y-1">
                    <p className="font-medium">
                      {i + 1}. {qr.questionText}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Your answer: {formatSelected(qr)}
                    </p>
                    {!qr.isCorrect && (
                      <p className="text-sm text-red-600 dark:text-red-400">
                        Your answer was incorrect
                      </p>
                    )}
                    {qr.explanation && (
                      <p className="mt-1 text-sm text-muted-foreground border-l-2 border-muted pl-2 italic">
                        <span className="font-medium not-italic">Explanation:</span>{' '}
                        {qr.explanation}
                      </p>
                    )}
                  </div>
                  <Badge variant="outline" className="shrink-0 text-xs">
                    {qr.points} pts
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
