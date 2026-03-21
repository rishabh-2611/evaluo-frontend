'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Filter, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

import { getQuestionsPaginated, deleteQuestion } from '@/api/questions.api';
import { getExamsPaginated } from '@/api/exams.api';
import { QUERY_KEYS } from '@/config/constants';
import type { BankQuestion } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
import { QuestionDialog } from './QuestionDialog';
import { AiQuestionGenerator } from './AiQuestionGenerator';
import { PaginationControls } from '@/components/ui/pagination';

const CORRECT_OPTION_LABELS: Record<string, string> = { A: 'A', B: 'B', C: 'C', D: 'D' };

function getCorrectAnswerPreview(question: BankQuestion) {
  if (question.questionType === 'NAT') {
    return `NAT: ${question.natAnswer ?? '-'}`;
  }

  if (question.questionType === 'TRUE_FALSE') {
    return `True/False: ${question.correctBoolean ? 'True' : 'False'}`;
  }

  if (question.questionType === 'MSQ') {
    const selected = question.correctOptions ?? [];
    return `MSQ: ${selected.join(', ')}`;
  }

  if (!question.correctOption) {
    return 'MCQ: -';
  }

  return `MCQ ${CORRECT_OPTION_LABELS[question.correctOption]}: ${
    question[`option${question.correctOption}` as 'optionA' | 'optionB' | 'optionC' | 'optionD'] ?? ''
  }`;
}

export function QuestionBank() {
  const queryClient = useQueryClient();
  const [filterExamId, setFilterExamId] = useState<string>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [aiDialogOpen, setAiDialogOpen] = useState(false);
  const [editQuestion, setEditQuestion] = useState<BankQuestion | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { data: exams = [] } = useQuery({
    queryKey: [QUERY_KEYS.exams],
    queryFn: async () => {
      const result = await getExamsPaginated({ page: 1, page_size: 200, sort: '-createdAt' });
      return result.data;
    },
  });

  const { data, isLoading } = useQuery({
    queryKey: [QUERY_KEYS.questions, filterExamId, page, pageSize],
    queryFn: () =>
      getQuestionsPaginated({
        page,
        page_size: pageSize,
        sort: '-createdAt',
        examId: filterExamId === 'all' ? undefined : filterExamId,
      }),
    placeholderData: (previousData) => previousData,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteQuestion(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.questions] });
      toast.success('Question deleted');
      setDeleteId(null);
    },
    onError: () => toast.error('Failed to delete question'),
  });

  const questions = data?.data ?? [];
  const total = data?.pagination.total ?? 0;

  function openCreate() {
    setEditQuestion(null);
    setDialogOpen(true);
  }

  function openEdit(q: BankQuestion) {
    setEditQuestion(q);
    setDialogOpen(true);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Question Bank</h1>
          <p className="text-muted-foreground">
            Manage all questions across your organisation
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setAiDialogOpen(true)}>
            <Sparkles className="mr-2 h-4 w-4" />
            AI Generate
          </Button>
          <Button onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Add Question
          </Button>
        </div>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-3">
        <Filter className="h-4 w-4 text-muted-foreground" />
        <Select value={filterExamId} onValueChange={setFilterExamId}>
          <SelectTrigger className="w-64">
            <SelectValue placeholder="Filter by exam" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Questions</SelectItem>
            <SelectItem value="unassigned">Unassigned</SelectItem>
            {exams.map((e) => (
              <SelectItem key={e.id} value={e.id}>
                {e.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="text-sm text-muted-foreground">
          {total} question{total !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : (
        <div className="rounded-md border">
          <Table className="min-w-[980px]">
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead className="min-w-[320px]">Question</TableHead>
                <TableHead className="min-w-[220px]">Correct</TableHead>
                <TableHead className="w-24">Marks</TableHead>
                <TableHead className="w-40">Exam</TableHead>
                <TableHead className="w-20 text-right sticky right-0 bg-background z-10">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {total === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center text-muted-foreground py-8"
                  >
                    No questions found
                  </TableCell>
                </TableRow>
              ) : (
                questions.map((q, i) => (
                  <TableRow key={q.id}>
                    <TableCell className="text-muted-foreground">{(page - 1) * pageSize + i + 1}</TableCell>
                    <TableCell className="max-w-[320px]">
                      <p className="truncate font-medium" title={q.questionText}>{q.questionText}</p>
                      {q.explanation && (
                        <p className="mt-0.5 text-xs text-muted-foreground truncate italic" title={q.explanation}>
                          Explanation: {q.explanation}
                        </p>
                      )}
                    </TableCell>
                    <TableCell className="max-w-[220px]">
                      <Badge variant="secondary" className="max-w-[210px] truncate inline-block" title={getCorrectAnswerPreview(q)}>
                        {getCorrectAnswerPreview(q)}
                      </Badge>
                    </TableCell>
                    <TableCell>{q.marks}</TableCell>
                    <TableCell>
                      {q.exam ? (
                        <span className="text-sm">{q.exam.title}</span>
                      ) : (
                        <span className="text-xs text-muted-foreground italic">
                          Unassigned
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right sticky right-0 bg-background">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEdit(q)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteId(q.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {!isLoading ? (
        <PaginationControls
          page={page}
          pageSize={pageSize}
          total={total}
          onPageChange={setPage}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setPage(1);
          }}
        />
      ) : null}

      {/* Create/Edit dialog */}
      <QuestionDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        question={editQuestion}
        exams={exams}
      />

      <AiQuestionGenerator
        open={aiDialogOpen}
        onOpenChange={setAiDialogOpen}
        exams={exams}
      />

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Question?</AlertDialogTitle>
            <AlertDialogDescription>
              This cannot be undone. The question will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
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
