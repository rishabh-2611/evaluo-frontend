'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Send, Users, BarChart3, ChevronDown, ChevronRight, CheckCircle2, XCircle, MinusCircle, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

import { getExam, publishExam, getExamResults } from '@/api/exams.api';
import { QUERY_KEYS, ROUTES } from '@/config/constants';
import { Result, QuestionResult } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDateTime } from '@/lib/utils';

interface ExamDetailProps {
  examId: string;
}

// ── Expandable attempt row ───────────────────────────────────────────────────

function AttemptRow({ result }: { result: Result }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      {/* Summary row */}
      <TableRow
        className="cursor-pointer hover:bg-muted/50"
        onClick={() => setExpanded((v) => !v)}
      >
        <TableCell className="w-6 pr-0">
          {expanded ? (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          )}
        </TableCell>
        <TableCell className="font-medium">{result.userName}</TableCell>
        <TableCell>
          {result.totalScore} / {result.totalPoints}
        </TableCell>
        <TableCell>{result.accuracyPercentage.toFixed(1)}%</TableCell>
        <TableCell>
          <div className="flex gap-2 text-xs">
            <span className="text-green-600">{result.correctCount}✓</span>
            <span className="text-red-500">{result.wrongCount}✗</span>
            <span className="text-muted-foreground">{result.skippedCount}–</span>
          </div>
        </TableCell>
        <TableCell>
          <Badge variant={result.passed ? 'default' : 'destructive'}>
            {result.passed ? 'Passed' : 'Failed'}
          </Badge>
        </TableCell>
        <TableCell className="text-muted-foreground">
          {formatDateTime(result.completedAt)}
        </TableCell>
      </TableRow>

      {/* Expanded question-by-question breakdown */}
      {expanded && result.questionResults.length > 0 && (
        <TableRow className="bg-muted/30 hover:bg-muted/30">
          <TableCell colSpan={7} className="p-0">
            <div className="px-8 py-3 space-y-2">
              {result.questionResults.map((qr, i) => (
                <QuestionAnswerRow key={qr.questionId} index={i} qr={qr} />
              ))}
            </div>
          </TableCell>
        </TableRow>
      )}
    </>
  );
}

function QuestionAnswerRow({ index, qr }: { index: number; qr: QuestionResult & { selectedOptionText?: string | null; correctOptionText?: string } }) {
  const Icon = qr.selectedOptionId == null
    ? MinusCircle
    : qr.isCorrect
      ? CheckCircle2
      : XCircle;

  const iconClass = qr.selectedOptionId == null
    ? 'text-muted-foreground'
    : qr.isCorrect
      ? 'text-green-600'
      : 'text-red-500';

  return (
    <div className="flex items-start gap-2 text-sm">
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconClass}`} />
      <div className="flex-1 min-w-0">
        <p className="font-medium text-foreground line-clamp-2">
          {index + 1}. {qr.questionText}
        </p>
        <div className="mt-0.5 flex flex-wrap gap-x-4 text-xs text-muted-foreground">
          <span>
            Selected:{' '}
            <span className={qr.isCorrect ? 'text-green-600 font-medium' : 'text-red-500 font-medium'}>
              {qr.selectedOptionId
                ? `(${qr.selectedOptionId}) ${'selectedOptionText' in qr && qr.selectedOptionText ? qr.selectedOptionText : ''}`
                : 'Skipped'}
            </span>
          </span>
          {!qr.isCorrect && qr.selectedOptionId && (
            <span>
              Correct:{' '}
              <span className="text-green-600 font-medium">
                ({qr.correctOptionId}) ${'correctOptionText' in qr && qr.correctOptionText ? qr.correctOptionText : ''}
              </span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export function ExamDetail({ examId }: ExamDetailProps) {
  const queryClient = useQueryClient();

  const { data: exam, isLoading } = useQuery({
    queryKey: [QUERY_KEYS.exam, examId],
    queryFn: () => getExam(examId),
  });

  const { data: results } = useQuery({
    queryKey: [QUERY_KEYS.results, examId],
    queryFn: () => getExamResults(examId),
    enabled: !!exam,
  });

  const publishMutation = useMutation({
    mutationFn: () => publishExam(examId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.exam, examId] });
      toast.success('Exam published!');
    },
    onError: () => toast.error('Failed to publish exam'),
  });

  // Chart data – score distribution in 10-point buckets
  const scoreDistribution = results
    ? Array.from({ length: 10 }, (_, i) => {
        const min = i * 10;
        const max = min + 10;
        return {
          range: `${min}-${max}%`,
          count: results.filter(
            (r) => r.accuracyPercentage >= min && r.accuracyPercentage < max,
          ).length,
        };
      })
    : [];

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!exam) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href={ROUTES.exams}>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{exam.title}</h1>
            <p className="text-muted-foreground">{exam.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge
            variant={exam.status === 'PUBLISHED' ? 'default' : 'secondary'}
          >
            {exam.status}
          </Badge>
          <Button variant="outline" asChild>
            <Link href={ROUTES.examEdit(examId)}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </Link>
          </Button>
          {exam.status === 'DRAFT' && (
            <Button
              onClick={() => publishMutation.mutate()}
              disabled={publishMutation.isPending}
            >
              <Send className="mr-2 h-4 w-4" />
              Publish
            </Button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: 'Duration', value: `${exam.durationMinutes} min` },
          { label: 'Questions', value: exam.totalQuestions },
          { label: 'Passing Score', value: `${exam.passingScore}%` },
          { label: 'Attempts', value: results?.length ?? 0 },
        ].map(({ label, value }) => (
          <Card key={label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <Tabs defaultValue="questions">
        <TabsList>
          <TabsTrigger value="questions">Questions</TabsTrigger>
          <TabsTrigger value="attempts">
            <Users className="mr-2 h-4 w-4" />
            Attempts ({results?.length ?? 0})
          </TabsTrigger>
          <TabsTrigger value="analytics">
            <BarChart3 className="mr-2 h-4 w-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        {/* Questions */}
        <TabsContent value="questions" className="mt-4">
          <Card>
            <CardContent className="pt-6">
              {exam.questions.length === 0 ? (
                <p className="text-center text-muted-foreground">
                  No questions yet. Upload a CSV to add questions.
                </p>
              ) : (
                <div className="space-y-4">
                  {exam.questions.map((q, i) => (
                    <div key={q.id} className="rounded-lg border p-4">
                      <p className="font-medium">
                        {i + 1}. {q.text}
                      </p>
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        {q.options.map((o) => (
                          <div
                            key={o.id}
                            className={`rounded-md px-3 py-1.5 text-sm ${
                              o.id === q.correctOptionId
                                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                : 'bg-muted text-muted-foreground'
                            }`}
                          >
                            <span className="font-medium">{o.id}.</span> {o.text}
                          </div>
                        ))}
                      </div>
                      {q.explanation && (
                        <p className="mt-2 text-xs text-muted-foreground italic border-t pt-2">
                          <span className="font-medium not-italic">Explanation:</span>{' '}
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Attempts */}
        <TabsContent value="attempts" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Student Results</CardTitle>
              <CardDescription>
                Click a row to expand and see the student&apos;s answers question by question
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-6" />
                    <TableHead>Student</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Accuracy</TableHead>
                    <TableHead>Breakdown</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Completed</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {results?.map((r) => (
                    <AttemptRow key={r.id} result={r} />
                  ))}
                  {!results?.length && (
                    <TableRow>
                      <TableCell
                        colSpan={7}
                        className="text-center text-muted-foreground"
                      >
                        No attempts yet
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics */}
        <TabsContent value="analytics" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Score Distribution</CardTitle>
              <CardDescription>
                How students performed on this exam
              </CardDescription>
            </CardHeader>
            <CardContent>
              {results && results.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={scoreDistribution}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="range" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="hsl(var(--primary))" radius={4} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-muted-foreground">
                  Not enough data to show analytics
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

