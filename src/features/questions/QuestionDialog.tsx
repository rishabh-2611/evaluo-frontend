'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

import { createQuestion, updateQuestion } from '@/api/questions.api';
import { QUERY_KEYS } from '@/config/constants';
import type { BankQuestion, Exam } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const schema = z.object({
  questionText: z.string().min(1, 'Required'),
  optionA: z.string().min(1, 'Required'),
  optionB: z.string().min(1, 'Required'),
  optionC: z.string().min(1, 'Required'),
  optionD: z.string().min(1, 'Required'),
  correctOption: z.enum(['A', 'B', 'C', 'D']),
  explanation: z.string().optional(),
  marks: z.number({ error: 'Enter a number' }).positive('Must be positive'),
  examId: z.string().nullable().optional(),
});

type FormValues = z.infer<typeof schema>;

interface QuestionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  question: BankQuestion | null;
  exams: Exam[];
}

export function QuestionDialog({ open, onOpenChange, question, exams }: QuestionDialogProps) {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { marks: 1, correctOption: 'A' },
  });

  const correctOption = watch('correctOption');
  const examId = watch('examId');

  // Populate form when editing
  useEffect(() => {
    if (question) {
      reset({
        questionText: question.questionText,
        optionA: question.optionA,
        optionB: question.optionB,
        optionC: question.optionC,
        optionD: question.optionD,
        correctOption: question.correctOption as 'A' | 'B' | 'C' | 'D',
        explanation: question.explanation ?? '',
        marks: question.marks,
        examId: question.examId ?? null,
      });
    } else {
      reset({ marks: 1, correctOption: 'A', examId: null });
    }
  }, [question, reset]);

  const saveMutation = useMutation({
    mutationFn: (values: FormValues) => {
      const payload = {
        ...values,
        examId: values.examId || null,
        explanation: values.explanation || undefined,
      };
      return question
        ? updateQuestion(question.id, payload)
        : createQuestion(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.questions] });
      toast.success(question ? 'Question updated' : 'Question created');
      onOpenChange(false);
    },
    onError: () => toast.error('Failed to save question'),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{question ? 'Edit Question' : 'Add Question'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit((v) => saveMutation.mutate(v))} className="space-y-4">
          {/* Question text */}
          <div className="space-y-1">
            <Label htmlFor="questionText">Question</Label>
            <Textarea
              id="questionText"
              rows={3}
              placeholder="Enter the question text…"
              {...register('questionText')}
            />
            {errors.questionText && (
              <p className="text-xs text-destructive">{errors.questionText.message}</p>
            )}
          </div>

          {/* Options */}
          <div className="grid grid-cols-2 gap-3">
            {(['A', 'B', 'C', 'D'] as const).map((letter) => (
              <div key={letter} className="space-y-1">
                <Label htmlFor={`option${letter}`}>Option {letter}</Label>
                <Input
                  id={`option${letter}`}
                  placeholder={`Option ${letter}…`}
                  {...register(`option${letter}` as 'optionA' | 'optionB' | 'optionC' | 'optionD')}
                />
                {errors[`option${letter}` as 'optionA'] && (
                  <p className="text-xs text-destructive">Required</p>
                )}
              </div>
            ))}
          </div>

          {/* Correct option + marks */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label>Correct Option</Label>
              <Select
                value={correctOption}
                onValueChange={(v) => setValue('correctOption', v as 'A' | 'B' | 'C' | 'D')}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['A', 'B', 'C', 'D'].map((l) => (
                    <SelectItem key={l} value={l}>
                      Option {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label htmlFor="marks">Marks</Label>
              <Input
                id="marks"
                type="number"
                step="0.5"
                {...register('marks', { valueAsNumber: true })}
              />
              {errors.marks && (
                <p className="text-xs text-destructive">{errors.marks.message}</p>
              )}
            </div>
          </div>

          {/* Explanation */}
          <div className="space-y-1">
            <Label htmlFor="explanation">
              Explanation <span className="text-muted-foreground">(shown in result)</span>
            </Label>
            <Textarea
              id="explanation"
              rows={2}
              placeholder="Why is this answer correct? (optional)"
              {...register('explanation')}
            />
          </div>

          {/* Link to exam */}
          <div className="space-y-1">
            <Label>Assign to Exam (optional)</Label>
            <Select
              value={examId ?? 'none'}
              onValueChange={(v) => setValue('examId', v === 'none' ? null : v)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Unassigned" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Unassigned</SelectItem>
                {exams.map((e) => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? 'Saving…' : question ? 'Save Changes' : 'Create Question'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
