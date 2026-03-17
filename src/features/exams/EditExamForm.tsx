'use client';

import { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Plus, Pencil, Trash2, Upload } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import Link from 'next/link';
import { toast } from 'sonner';

import { getExam, updateExam, uploadExamCSV, deleteExam } from '@/api/exams.api';
import { deleteQuestion } from '@/api/questions.api';
import { QUERY_KEYS, ROUTES } from '@/config/constants';
import type { Question } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';
import { ExamQuestionDialog } from './ExamQuestionDialog';

const schema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().optional(),
  durationMinutes: z
    .number({ error: 'Enter a valid number' })
    .min(5, 'Minimum 5 minutes')
    .max(300, 'Maximum 300 minutes'),
  passingScore: z.number({ error: 'Enter a valid number' }).min(0).max(100),
});

type FormValues = z.infer<typeof schema>;

interface EditExamFormProps {
  examId: string;
}

export function EditExamForm({ examId }: EditExamFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [questionDialogOpen, setQuestionDialogOpen] = useState(false);
  const [editQuestion, setEditQuestion] = useState<Question | null>(null);
  const [deleteQuestionId, setDeleteQuestionId] = useState<string | null>(null);

  const { data: exam, isLoading } = useQuery({
    queryKey: [QUERY_KEYS.exam, examId],
    queryFn: () => getExam(examId),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: exam
      ? {
          title: exam.title,
          description: exam.description ?? '',
          durationMinutes: exam.durationMinutes,
          passingScore: exam.passingScore,
        }
      : undefined,
  });

  const updateMutation = useMutation({
    mutationFn: (values: FormValues) => updateExam(examId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.exam, examId] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.exams] });
      toast.success('Exam updated');
    },
    onError: () => toast.error('Failed to update exam'),
  });

  const csvMutation = useMutation({
    mutationFn: (file: File) => uploadExamCSV(examId, file),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.exam, examId] });
      setCsvFile(null);
      toast.success(`${result.created ?? 0} questions imported from CSV`);
    },
    onError: () => toast.error('CSV upload failed'),
  });

  const deleteQuestionMutation = useMutation({
    mutationFn: (id: string) => deleteQuestion(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.exam, examId] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.questions] });
      setDeleteQuestionId(null);
      toast.success('Question deleted');
    },
    onError: () => toast.error('Failed to delete question'),
  });

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted[0]) setCsvFile(accepted[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'] },
    maxFiles: 1,
  });

  function openAddQuestion() {
    setEditQuestion(null);
    setQuestionDialogOpen(true);
  }

  function openEditQuestion(q: Question) {
    setEditQuestion(q);
    setQuestionDialogOpen(true);
  }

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
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href={ROUTES.examDetail(examId)}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Edit Exam</h1>
          <p className="text-muted-foreground">{exam.title}</p>
        </div>
        <Badge variant={exam.status === 'PUBLISHED' ? 'default' : 'secondary'} className="ml-auto">
          {exam.status}
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left: Exam details form */}
        <div className="space-y-6">
          <form onSubmit={handleSubmit((v) => updateMutation.mutate(v))}>
            <Card>
              <CardHeader>
                <CardTitle>Exam Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" {...register('title')} />
                  {errors.title && (
                    <p className="text-xs text-destructive">{errors.title.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" rows={3} {...register('description')} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="durationMinutes">Duration (minutes)</Label>
                    <Input
                      id="durationMinutes"
                      type="number"
                      {...register('durationMinutes', { valueAsNumber: true })}
                    />
                    {errors.durationMinutes && (
                      <p className="text-xs text-destructive">{errors.durationMinutes.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="passingScore">Passing score (%)</Label>
                    <Input
                      id="passingScore"
                      type="number"
                      {...register('passingScore', { valueAsNumber: true })}
                    />
                    {errors.passingScore && (
                      <p className="text-xs text-destructive">{errors.passingScore.message}</p>
                    )}
                  </div>
                </div>

                <Button type="submit" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? 'Saving…' : 'Save Changes'}
                </Button>
              </CardContent>
            </Card>
          </form>

          {/* CSV Upload */}
          <Card>
            <CardHeader>
              <CardTitle>Import Questions via CSV</CardTitle>
              <CardDescription>
                Columns: question_text, option_a, option_b, option_c, option_d,
                correct_option, marks, explanation (optional)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div
                {...getRootProps()}
                className={cn(
                  'flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-colors',
                  isDragActive
                    ? 'border-primary bg-primary/5'
                    : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50',
                )}
              >
                <input {...getInputProps()} />
                <Upload className="mb-2 h-7 w-7 text-muted-foreground" />
                {csvFile ? (
                  <p className="text-sm font-medium">{csvFile.name}</p>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Drag & drop or click to select CSV
                  </p>
                )}
              </div>
              {csvFile && (
                <Button
                  onClick={() => csvMutation.mutate(csvFile)}
                  disabled={csvMutation.isPending}
                  className="w-full"
                >
                  {csvMutation.isPending ? 'Uploading…' : 'Upload CSV'}
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: Questions */}
        <div>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Questions ({exam.questions.length})</CardTitle>
                <CardDescription>Add, edit, or remove questions</CardDescription>
              </div>
              <Button size="sm" onClick={openAddQuestion}>
                <Plus className="mr-1.5 h-4 w-4" />
                Add
              </Button>
            </CardHeader>
            <CardContent>
              {exam.questions.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-8">
                  No questions yet. Add manually or import via CSV.
                </p>
              ) : (
                <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                  {exam.questions.map((q, i) => (
                    <div key={q.id} className="rounded-lg border p-3">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium line-clamp-2">
                          {i + 1}. {q.text}
                        </p>
                        <div className="flex shrink-0 gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => openEditQuestion(q)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive hover:text-destructive"
                            onClick={() => setDeleteQuestionId(q.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                      <div className="mt-2 grid grid-cols-2 gap-1.5">
                        {q.options.map((o) => (
                          <div
                            key={o.id}
                            className={cn(
                              'rounded px-2 py-1 text-xs',
                              o.id === q.correctOptionId
                                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                : 'bg-muted text-muted-foreground',
                            )}
                          >
                            <span className="font-medium">{o.id}.</span> {o.text}
                          </div>
                        ))}
                      </div>
                      {q.explanation && (
                        <p className="mt-2 text-xs text-muted-foreground italic border-t pt-1.5">
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Question add/edit dialog */}
      <ExamQuestionDialog
        open={questionDialogOpen}
        onOpenChange={setQuestionDialogOpen}
        question={editQuestion}
        examId={examId}
      />

      {/* Delete question confirmation */}
      <AlertDialog open={!!deleteQuestionId} onOpenChange={() => setDeleteQuestionId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Question?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove this question from the exam.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteQuestionId && deleteQuestionMutation.mutate(deleteQuestionId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
