'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

import { createExam, uploadExamCSV } from './exams.api';
import { QUERY_KEYS, ROUTES } from '@/config/constants';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';

const schema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  durationMinutes: z
    .number({ error: 'Enter a valid number' })
    .min(5, 'Minimum 5 minutes')
    .max(300, 'Maximum 300 minutes'),
  passingScore: z
    .number({ error: 'Enter a valid number' })
    .min(0)
    .max(100),
});

type FormValues = z.infer<typeof schema>;

export function CreateExamForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [csvFile, setCsvFile] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { durationMinutes: 60, passingScore: 60 },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: async (values: FormValues) => {
      const exam = await createExam(values);
      if (csvFile) {
        await uploadExamCSV(exam.id, csvFile);
      }
      return exam;
    },
    onSuccess: (exam) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.exams] });
      toast.success('Exam created successfully!');
      router.push(ROUTES.examDetail(exam.id));
    },
    onError: () => toast.error('Failed to create exam'),
  });

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted[0]) setCsvFile(accepted[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'] },
    maxFiles: 1,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href={ROUTES.exams}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Create Exam</h1>
          <p className="text-muted-foreground">
            Set up a new exam for your students
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit((v) => mutate(v))}>
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left column */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Exam title</Label>
                  <Input
                    id="title"
                    placeholder="e.g. JavaScript Fundamentals"
                    {...register('title')}
                  />
                  {errors.title && (
                    <p className="text-xs text-destructive">
                      {errors.title.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Briefly describe what this exam covers…"
                    rows={4}
                    {...register('description')}
                  />
                  {errors.description && (
                    <p className="text-xs text-destructive">
                      {errors.description.message}
                    </p>
                  )}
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
                      <p className="text-xs text-destructive">
                        {errors.durationMinutes.message}
                      </p>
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
                      <p className="text-xs text-destructive">
                        {errors.passingScore.message}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right column */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Upload Questions</CardTitle>
                <CardDescription>
                  Upload a CSV file with your questions. Each row should contain:
                  question, option_a, option_b, option_c, option_d, correct_option,
                  points
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div
                  {...getRootProps()}
                  className={cn(
                    'flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 transition-colors',
                    isDragActive
                      ? 'border-primary bg-primary/5'
                      : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50',
                  )}
                >
                  <input {...getInputProps()} />
                  <Upload className="mb-3 h-8 w-8 text-muted-foreground" />
                  {csvFile ? (
                    <div className="text-center">
                      <p className="font-medium text-foreground">
                        {csvFile.name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {(csvFile.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  ) : (
                    <div className="text-center">
                      <p className="font-medium">
                        {isDragActive
                          ? 'Drop the file here'
                          : 'Drag & drop your CSV here'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        or click to browse
                      </p>
                    </div>
                  )}
                </div>
                {csvFile && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="mt-2 text-destructive"
                    onClick={() => setCsvFile(null)}
                  >
                    Remove file
                  </Button>
                )}
              </CardContent>
            </Card>

            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? 'Creating…' : 'Create exam'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
