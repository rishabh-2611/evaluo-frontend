'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

import { createQuestion, updateQuestion } from '@/api/questions.api';
import type { CorrectOption } from '@/api/questions.api';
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
  questionType: z.enum(['MCQ', 'MSQ', 'NAT', 'TRUE_FALSE']),
  questionText: z.string().min(1, 'Required'),
  optionA: z.string().optional(),
  optionB: z.string().optional(),
  optionC: z.string().optional(),
  optionD: z.string().optional(),
  correctOption: z.enum(['A', 'B', 'C', 'D']).optional(),
  correctOptions: z.array(z.enum(['A', 'B', 'C', 'D'])).optional(),
  natAnswer: z.string().optional(),
  correctBoolean: z.boolean().optional(),
  explanation: z.string().optional(),
  marks: z.number({ error: 'Enter a number' }).positive('Must be positive'),
  examId: z.string().nullable().optional(),
}).superRefine((value, ctx) => {
  if (value.questionType === 'MCQ') {
    if (!value.optionA || !value.optionB || !value.optionC || !value.optionD || !value.correctOption) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'MCQ requires four options and one correct option' });
    }
  }

  if (value.questionType === 'MSQ') {
    if (!value.optionA || !value.optionB || !value.optionC || !value.optionD) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'MSQ requires four options' });
    }
    if (!value.correctOptions || value.correctOptions.length === 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Select at least one correct option for MSQ' });
    }
  }

  if (value.questionType === 'NAT' && !value.natAnswer?.trim()) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'NAT requires an answer value' });
  }

  if (value.questionType === 'TRUE_FALSE' && value.correctBoolean === undefined) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Select True or False as the correct answer' });
  }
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
    defaultValues: { marks: 1, questionType: 'MCQ', correctOption: 'A', correctOptions: ['A'] },
  });

  const questionType = watch('questionType');
  const correctOption = watch('correctOption');
  const correctOptions = watch('correctOptions') ?? [];
  const examId = watch('examId');

  // Populate form when editing
  useEffect(() => {
    if (question) {
      reset({
        questionType: question.questionType,
        questionText: question.questionText,
        optionA: question.optionA ?? '',
        optionB: question.optionB ?? '',
        optionC: question.optionC ?? '',
        optionD: question.optionD ?? '',
        correctOption: (question.correctOption as 'A' | 'B' | 'C' | 'D' | undefined) ?? 'A',
        correctOptions: (question.correctOptions as ('A' | 'B' | 'C' | 'D')[] | undefined) ?? ['A'],
        natAnswer: question.natAnswer ?? '',
        correctBoolean: question.correctBoolean ?? undefined,
        explanation: question.explanation ?? '',
        marks: question.marks,
        examId: question.examId ?? null,
      });
    } else {
      reset({ marks: 1, questionType: 'MCQ', correctOption: 'A', correctOptions: ['A'], examId: null });
    }
  }, [question, reset]);

  const saveMutation = useMutation({
    mutationFn: (values: FormValues) => {
      const basePayload = {
        questionType: values.questionType,
        questionText: values.questionText,
        explanation: values.explanation || undefined,
        marks: values.marks,
        examId: values.examId || null,
      };

      let payload:
        | ({ questionType: 'MCQ'; optionA: string; optionB: string; optionC: string; optionD: string; correctOption: CorrectOption } & typeof basePayload)
        | ({ questionType: 'MSQ'; optionA: string; optionB: string; optionC: string; optionD: string; correctOptions: CorrectOption[] } & typeof basePayload)
        | ({ questionType: 'NAT'; natAnswer: string } & typeof basePayload)
        | ({ questionType: 'TRUE_FALSE'; correctBoolean: boolean } & typeof basePayload);

      if (values.questionType === 'MCQ') {
        payload = {
          ...basePayload,
          questionType: 'MCQ',
          optionA: values.optionA ?? '',
          optionB: values.optionB ?? '',
          optionC: values.optionC ?? '',
          optionD: values.optionD ?? '',
          correctOption: (values.correctOption ?? 'A') as CorrectOption,
        };
      } else if (values.questionType === 'MSQ') {
        payload = {
          ...basePayload,
          questionType: 'MSQ',
          optionA: values.optionA ?? '',
          optionB: values.optionB ?? '',
          optionC: values.optionC ?? '',
          optionD: values.optionD ?? '',
          correctOptions: (values.correctOptions ?? ['A']) as CorrectOption[],
        };
      } else if (values.questionType === 'TRUE_FALSE') {
        payload = {
          ...basePayload,
          questionType: 'TRUE_FALSE',
          correctBoolean: values.correctBoolean ?? true,
        };
      } else {
        payload = {
          ...basePayload,
          questionType: 'NAT',
          natAnswer: values.natAnswer ?? '',
        };
      }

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

          <div className="space-y-1">
            <Label>Question Type</Label>
            <Select
              value={questionType}
              onValueChange={(v) => setValue('questionType', v as FormValues['questionType'])}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="MCQ">MCQ (Single Correct)</SelectItem>
                <SelectItem value="MSQ">MSQ (Multiple Correct)</SelectItem>
                <SelectItem value="TRUE_FALSE">True / False</SelectItem>
                <SelectItem value="NAT">NAT (Numerical Answer)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {(questionType === 'MCQ' || questionType === 'MSQ') && (
            <div className="grid grid-cols-2 gap-3">
              {(['A', 'B', 'C', 'D'] as const).map((letter) => (
                <div key={letter} className="space-y-1">
                  <Label htmlFor={`option${letter}`}>Option {letter}</Label>
                  <Input
                    id={`option${letter}`}
                    placeholder={`Option ${letter}…`}
                    {...register(`option${letter}` as 'optionA' | 'optionB' | 'optionC' | 'optionD')}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Correct option + marks */}
          <div className="grid grid-cols-2 gap-4">
            {questionType === 'MCQ' && (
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
            )}

            {questionType === 'MSQ' && (
              <div className="space-y-1">
                <Label>Correct Options</Label>
                <div className="grid grid-cols-2 gap-2 rounded-md border p-2 text-sm">
                  {(['A', 'B', 'C', 'D'] as const).map((option) => (
                    <label key={option} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={correctOptions.includes(option)}
                        onChange={(e) => {
                          const next = e.target.checked
                            ? [...correctOptions, option]
                            : correctOptions.filter((v) => v !== option);
                          setValue('correctOptions', next);
                        }}
                      />
                      Option {option}
                    </label>
                  ))}
                </div>
              </div>
            )}

            {questionType === 'TRUE_FALSE' && (
              <div className="space-y-1">
                <Label>Correct Answer</Label>
                <Select
                  value={watch('correctBoolean') === undefined ? undefined : watch('correctBoolean') ? 'true' : 'false'}
                  onValueChange={(v) => setValue('correctBoolean', v === 'true')}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose correct answer" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">True</SelectItem>
                    <SelectItem value="false">False</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {questionType === 'NAT' && (
              <div className="space-y-1">
                <Label htmlFor="natAnswer">Correct NAT Answer</Label>
                <Input id="natAnswer" placeholder="e.g. 42" {...register('natAnswer')} />
              </div>
            )}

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

          {errors.root?.message && (
            <p className="text-xs text-destructive">{errors.root.message}</p>
          )}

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
