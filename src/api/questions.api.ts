import api from '@/lib/api';
import type { ApiResponse, BankQuestion } from '@/types';

export interface CreateQuestionParams {
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: 'A' | 'B' | 'C' | 'D';
  explanation?: string;
  marks: number;
  examId?: string | null;
}

export type UpdateQuestionParams = Partial<CreateQuestionParams>;

/**
 * GET /questions?examId=<id|unassigned>
 * Returns all questions for the org, optionally filtered.
 * Role: EXAMINER | ADMIN
 */
export async function getQuestions(examId?: string): Promise<BankQuestion[]> {
  const params = examId ? { examId } : {};
  const { data } = await api.get<ApiResponse<BankQuestion[]>>('/questions', { params });
  return data.data;
}

/**
 * POST /questions
 * Creates a standalone question (optionally linked to an exam).
 * Role: EXAMINER | ADMIN
 */
export async function createQuestion(params: CreateQuestionParams): Promise<BankQuestion> {
  const { data } = await api.post<ApiResponse<BankQuestion>>('/questions', params);
  return data.data;
}

/**
 * PUT /questions/:id
 * Updates a question.
 * Role: EXAMINER | ADMIN
 */
export async function updateQuestion(id: string, params: UpdateQuestionParams): Promise<BankQuestion> {
  const { data } = await api.put<ApiResponse<BankQuestion>>(`/questions/${id}`, params);
  return data.data;
}

/**
 * DELETE /questions/:id
 * Deletes a question.
 * Role: EXAMINER | ADMIN
 */
export async function deleteQuestion(id: string): Promise<void> {
  await api.delete(`/questions/${id}`);
}
