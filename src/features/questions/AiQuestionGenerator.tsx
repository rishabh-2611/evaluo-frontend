'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Sparkles } from 'lucide-react';
import { toast } from 'sonner';

import { generateAiQuestions } from '@/api/questions.api';
import { QUERY_KEYS } from '@/config/constants';
import type { Exam, QuestionType } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const QUESTION_TYPES: QuestionType[] = ['MCQ', 'MSQ', 'TRUE_FALSE', 'NAT'];

const schema = z.object({
  topic: z.string().min(2, 'Topic is required'),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  count: z
    .number({ error: 'Count is required' })
    .int('Count must be a whole number')
    .min(1, 'At least one question is required')
    .max(50, 'Count must be 50 or less'),
  questionTypes: z.array(z.enum(['MCQ', 'MSQ', 'TRUE_FALSE', 'NAT'])).min(1, 'Select at least one question type'),
  examId: z.string().nullable().optional(),
});

type FormValues = z.infer<typeof schema>;

interface AiQuestionGeneratorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exams: Exam[];
}

export function AiQuestionGenerator({ open, onOpenChange, exams }: AiQuestionGeneratorProps) {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      topic: '',
      difficulty: 'medium',
      count: 5,
      questionTypes: ['MCQ'],
      examId: null,
    },
  });

  const selectedTypes = watch('questionTypes') ?? [];
  const examId = watch('examId');

  const generateMutation = useMutation({
    mutationFn: (values: FormValues) =>
      generateAiQuestions({
        topic: values.topic.trim(),
        difficulty: values.difficulty,
        count: values.count,
        questionTypes: values.questionTypes,
        examId: values.examId ?? undefined,
      }),
    onSuccess: (questions) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.questions] });
      toast.success(`Generated ${questions.length} question${questions.length === 1 ? '' : 's'}`);
      onOpenChange(false);
      reset({
        topic: '',
        difficulty: 'medium',
        count: 5,
        questionTypes: ['MCQ'],
        examId: null,
      });
    },
    onError: () => {
      toast.error('Failed to generate AI questions');
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            AI Prompt Editor
          </DialogTitle>
          <DialogDescription>
            Generate exam-ready questions with AI and save them directly to your question bank.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit((values) => generateMutation.mutate(values))} className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="topic">Topic</Label>
            <Input id="topic" placeholder="e.g. Binary Search Trees" {...register('topic')} />
            {errors.topic ? <p className="text-xs text-destructive">{errors.topic.message}</p> : null}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label>Difficulty</Label>
              <Select
                value={watch('difficulty')}
                onValueChange={(v) => setValue('difficulty', v as FormValues['difficulty'])}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label htmlFor="count">Question Count</Label>
              <Input id="count" type="number" min={1} max={50} {...register('count', { valueAsNumber: true })} />
              {errors.count ? <p className="text-xs text-destructive">{errors.count.message}</p> : null}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Question Types</Label>
            <div className="grid grid-cols-2 gap-2 rounded-md border p-3 text-sm">
              {QUESTION_TYPES.map((questionType) => (
                <label key={questionType} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selectedTypes.includes(questionType)}
                    onChange={(event) => {
                      const next = event.target.checked
                        ? [...selectedTypes, questionType]
                        : selectedTypes.filter((type) => type !== questionType);
                      setValue('questionTypes', next, { shouldValidate: true });
                    }}
                  />
                  {questionType}
                </label>
              ))}
            </div>
            {errors.questionTypes ? <p className="text-xs text-destructive">{errors.questionTypes.message}</p> : null}
          </div>

          <div className="space-y-1">
            <Label>Assign to Exam (optional)</Label>
            <Select value={examId ?? 'none'} onValueChange={(value) => setValue('examId', value === 'none' ? null : value)}>
              <SelectTrigger>
                <SelectValue placeholder="Unassigned" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Unassigned</SelectItem>
                {exams.map((exam) => (
                  <SelectItem key={exam.id} value={exam.id}>
                    {exam.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={generateMutation.isPending}>
              {generateMutation.isPending ? 'Generating…' : 'Generate Questions'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}