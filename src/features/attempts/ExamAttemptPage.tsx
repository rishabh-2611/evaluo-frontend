'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { AlertTriangle, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

import { getExam } from '@/api/exams.api';
import { saveAnswer, submitExam as submitAttempt } from '@/api/attempts.api';
import type { SaveAnswerParams, CorrectOption } from '@/api/attempts.api';
import { useExamTimerStore } from '@/store/exam-timer.store';
import type { Question, QuestionResponse } from '@/types';
import { QUERY_KEYS, ROUTES } from '@/config/constants';
import { formatDuration } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

interface ExamAttemptPageProps {
  examId: string;
}

function isQuestionAnswered(question: Question, response?: QuestionResponse) {
  if (!response) {
    return false;
  }

  if (question.questionType === 'MCQ') {
    return !!response.selectedOptionId;
  }

  if (question.questionType === 'MSQ') {
    return !!response.selectedOptionIds?.length;
  }

  if (question.questionType === 'TRUE_FALSE') {
    return response.selectedBoolean !== undefined;
  }

  return !!response.selectedText?.trim();
}

function toCorrectOption(optionId: string): CorrectOption | null {
  if (optionId === 'A' || optionId === 'B' || optionId === 'C' || optionId === 'D') {
    return optionId;
  }
  return null;
}

export function ExamAttemptPage({ examId }: ExamAttemptPageProps) {
  const router = useRouter();
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const {
    attemptId,
    remainingSeconds,
    totalSeconds,
    isRunning,
    currentQuestionIndex,
    answers,
    tick,
    stopTimer,
    setAnswer,
    setCurrentQuestion,
    resetExam,
  } = useExamTimerStore();

  const { data: exam, isLoading } = useQuery({
    queryKey: [QUERY_KEYS.exam, examId],
    queryFn: () => getExam(examId),
  });

  // Auto-save mutation (optimistic – fire and forget)
  const saveAnswerMutation = useMutation({
    mutationFn: (params: SaveAnswerParams) =>
      saveAnswer(attemptId!, params),
  });

  const submitMutation = useMutation({
    mutationFn: () => submitAttempt(attemptId!),
    onSuccess: () => {
      stopTimer();
      toast.success('Exam submitted!');
      resetExam();
      router.push(ROUTES.result(attemptId!));
    },
    onError: () => toast.error('Submission failed. Please try again.'),
  });

  // Handle auto-submit on timeout
  const handleAutoSubmit = useCallback(() => {
    if (attemptId && !submitMutation.isPending) {
      toast.warning('Time is up! Submitting automatically.');
      submitMutation.mutate();
    }
  }, [attemptId, submitMutation]);

  // Countdown tick
  useEffect(() => {
    if (!isRunning) return;
    timerRef.current = setInterval(() => {
      const store = useExamTimerStore.getState();
      if (store.remainingSeconds <= 1) {
        clearInterval(timerRef.current!);
        handleAutoSubmit();
      } else {
        tick();
      }
    }, 1000);
    return () => clearInterval(timerRef.current!);
  }, [isRunning, tick, handleAutoSubmit]);

  function saveResponse(params: SaveAnswerParams) {
    saveAnswerMutation.mutate(params);
  }

  function handleSelectOption(question: Question, optionId: string) {
    const questionId = question.id;

    if (question.questionType === 'MCQ') {
      const selectedOption = toCorrectOption(optionId);
      if (!selectedOption) {
        return;
      }

      setAnswer(questionId, { selectedOptionId: optionId });
      saveResponse({ questionId, selectedOption });
      return;
    }

    if (question.questionType === 'TRUE_FALSE') {
      const selectedBoolean = optionId === 'A';
      setAnswer(questionId, { selectedOptionId: optionId, selectedBoolean });
      saveResponse({ questionId, selectedBoolean });
      return;
    }

    if (question.questionType === 'MSQ') {
      const selectedOption = toCorrectOption(optionId);
      if (!selectedOption) {
        return;
      }

      const currentSelection = answers[questionId]?.selectedOptionIds ?? [];
      const nextSelection = currentSelection.includes(optionId)
        ? currentSelection.filter((id) => id !== optionId)
        : [...currentSelection, optionId];

      const selectedOptions = nextSelection
        .map((id) => toCorrectOption(id))
        .filter((value): value is CorrectOption => value !== null);

      setAnswer(questionId, { selectedOptionIds: nextSelection });
      if (selectedOptions.length > 0) {
        saveResponse({ questionId, selectedOptions });
      }
    }
  }

  function handleNatInput(questionId: string, selectedText: string) {
    setAnswer(questionId, { selectedText });
  }

  function persistNatAnswer(questionId: string) {
    const selectedText = answers[questionId]?.selectedText?.trim();
    if (!selectedText) {
      return;
    }
    saveResponse({ questionId, selectedText });
  }

  if (isLoading || !exam) {
    return (
      <div className="flex h-[calc(100vh-4rem)] flex-col">
        <div className="border-b p-4">
          <Skeleton className="h-8 w-48" />
        </div>
        <div className="flex flex-1 gap-4 p-4">
          <Skeleton className="h-full w-64" />
          <Skeleton className="flex-1" />
        </div>
      </div>
    );
  }

  const questions = exam.questions;
  const currentQuestion = questions[currentQuestionIndex];
  const answeredCount = questions.filter((q) => isQuestionAnswered(q, answers[q.id])).length;
  const progressPercent = totalSeconds
    ? ((totalSeconds - remainingSeconds) / totalSeconds) * 100
    : 0;
  const isTimeLow = remainingSeconds < 120; // less than 2 minutes

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col overflow-hidden">
      {/* Sticky timer header */}
      <div className="flex items-center justify-between border-b bg-card px-6 py-3">
        <div>
          <h2 className="font-semibold">{exam.title}</h2>
          <p className="text-sm text-muted-foreground">
            {answeredCount}/{questions.length} answered
          </p>
        </div>

        <div className="flex items-center gap-4">
          {saveAnswerMutation.isPending && (
            <span className="text-xs text-muted-foreground">Saving…</span>
          )}
          {saveAnswerMutation.isSuccess && !saveAnswerMutation.isPending && (
            <span className="flex items-center gap-1 text-xs text-green-600">
              <CheckCircle className="h-3 w-3" /> Saved
            </span>
          )}

          <div
            className={cn(
              'flex items-center gap-2 rounded-lg px-4 py-2 font-mono text-lg font-bold',
              isTimeLow
                ? 'bg-destructive/10 text-destructive'
                : 'bg-muted text-foreground',
            )}
          >
            {isTimeLow && <AlertTriangle className="h-4 w-4" />}
            {formatDuration(remainingSeconds)}
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <Progress value={progressPercent} className="h-1 rounded-none" />

      <div className="flex flex-1 overflow-hidden">
        {/* Question navigation sidebar */}
        <aside className="hidden w-56 overflow-y-auto border-r bg-muted/30 p-4 lg:block">
          <p className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Questions
          </p>
          <div className="grid grid-cols-5 gap-1.5">
              {questions.map((q, i) => {
              const answered = isQuestionAnswered(q, answers[q.id]);
              const isCurrent = i === currentQuestionIndex;
              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentQuestion(i)}
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-md text-sm font-medium transition-colors',
                    isCurrent && 'ring-2 ring-primary ring-offset-1',
                    answered
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-background border hover:bg-muted',
                  )}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Question card */}
        <main className="flex flex-1 flex-col overflow-y-auto p-6">
          <div className="mx-auto w-full max-w-2xl space-y-6">
            <div className="flex items-center gap-2">
              <Badge variant="outline">
                Question {currentQuestionIndex + 1} of {questions.length}
              </Badge>
              <Badge variant="outline">{currentQuestion.points} pts</Badge>
            </div>

            <p className="text-xl font-medium leading-relaxed">
              {currentQuestion.text}
            </p>

            <div className="space-y-3">
              {currentQuestion.questionType === 'NAT' ? (
                <div className="space-y-2 rounded-xl border p-4">
                  <p className="text-sm text-muted-foreground">
                    Enter a numeric answer (NAT)
                  </p>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Type your answer"
                      value={answers[currentQuestion.id]?.selectedText ?? ''}
                      onChange={(e) =>
                        handleNatInput(currentQuestion.id, e.target.value)
                      }
                      onBlur={() => persistNatAnswer(currentQuestion.id)}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => persistNatAnswer(currentQuestion.id)}
                    >
                      Save
                    </Button>
                  </div>
                </div>
              ) : (
                currentQuestion.options.map((option) => {
                  const selected = answers[currentQuestion.id];
                  const isSelected =
                    currentQuestion.questionType === 'MSQ'
                      ? (selected?.selectedOptionIds ?? []).includes(option.id)
                      : selected?.selectedOptionId === option.id;

                  return (
                    <button
                      key={option.id}
                      onClick={() => handleSelectOption(currentQuestion, option.id)}
                      className={cn(
                        'w-full rounded-xl border-2 px-5 py-4 text-left text-sm font-medium transition-all',
                        isSelected
                          ? 'border-primary bg-primary/10 text-primary dark:bg-primary/20'
                          : 'border-border hover:border-primary/50 hover:bg-muted',
                      )}
                    >
                      <span className="mr-2 font-semibold">{option.id}.</span>
                      {option.text}
                    </button>
                  );
                })
              )}
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between pt-4">
              <Button
                variant="outline"
                disabled={currentQuestionIndex === 0}
                onClick={() => setCurrentQuestion(currentQuestionIndex - 1)}
              >
                Previous
              </Button>

              {currentQuestionIndex < questions.length - 1 ? (
                <Button
                  onClick={() => setCurrentQuestion(currentQuestionIndex + 1)}
                >
                  Next
                </Button>
              ) : (
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="default">Submit Exam</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Submit Exam?</DialogTitle>
                      <DialogDescription>
                        You have answered {answeredCount} of{' '}
                        {questions.length} questions.{' '}
                        {answeredCount < questions.length && (
                          <span className="font-medium text-destructive">
                            {questions.length - answeredCount} question(s) are
                            unanswered.
                          </span>
                        )}{' '}
                        This action cannot be undone.
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => {}}
                        type="button"
                      >
                        Review answers
                      </Button>
                      <Button
                        onClick={() => submitMutation.mutate()}
                        disabled={submitMutation.isPending}
                      >
                        {submitMutation.isPending ? 'Submitting…' : 'Submit'}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
