'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Filter } from 'lucide-react';
import { toast } from 'sonner';

import { getQuestions, deleteQuestion } from '@/api/questions.api';
import { getExams } from '@/api/exams.api';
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

const CORRECT_OPTION_LABELS: Record<string, string> = { A: 'A', B: 'B', C: 'C', D: 'D' };

export function QuestionBank() {
  const queryClient = useQueryClient();
  const [filterExamId, setFilterExamId] = useState<string>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editQuestion, setEditQuestion] = useState<BankQuestion | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: exams = [] } = useQuery({
    queryKey: [QUERY_KEYS.exams],
    queryFn: getExams,
  });

  const { data: questions = [], isLoading } = useQuery({
    queryKey: [QUERY_KEYS.questions, filterExamId],
    queryFn: () =>
      getQuestions(filterExamId === 'all' ? undefined : filterExamId),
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
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Add Question
        </Button>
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
          {questions.length} question{questions.length !== 1 ? 's' : ''}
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
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Question</TableHead>
                <TableHead className="w-28">Correct</TableHead>
                <TableHead className="w-24">Marks</TableHead>
                <TableHead className="w-40">Exam</TableHead>
                <TableHead className="w-20 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {questions.length === 0 ? (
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
                    <TableCell className="text-muted-foreground">{i + 1}</TableCell>
                    <TableCell>
                      <p className="line-clamp-2 font-medium">{q.questionText}</p>
                      {q.explanation && (
                        <p className="mt-0.5 text-xs text-muted-foreground line-clamp-1 italic">
                          Explanation: {q.explanation}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {CORRECT_OPTION_LABELS[q.correctOption]}:{' '}
                        {q[`option${q.correctOption}` as 'optionA']}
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
                    <TableCell className="text-right">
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

      {/* Create/Edit dialog */}
      <QuestionDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        question={editQuestion}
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
