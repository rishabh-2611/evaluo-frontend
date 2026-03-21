import api from '@/lib/api';
import type { ApiResponse, BankQuestion, ListQueryParams, ListResult, PaginatedApiResponse } from '@/types';
import { toListQueryParams } from './list-query';

export type CorrectOption = 'A' | 'B' | 'C' | 'D';

interface BaseQuestionParams {
  questionText: string;
  explanation?: string;
  marks: number;
  examId?: string | null;
}

interface McqQuestionParams extends BaseQuestionParams {
  questionType: 'MCQ';
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: CorrectOption;
}

interface MsqQuestionParams extends BaseQuestionParams {
  questionType: 'MSQ';
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOptions: CorrectOption[];
}

interface NatQuestionParams extends BaseQuestionParams {
  questionType: 'NAT';
  natAnswer: string;
}

interface TrueFalseQuestionParams extends BaseQuestionParams {
  questionType: 'TRUE_FALSE';
  correctBoolean: boolean;
}

export type CreateQuestionPayload =
  | McqQuestionParams
  | MsqQuestionParams
  | NatQuestionParams
  | TrueFalseQuestionParams;

export type CreateQuestionParams = CreateQuestionPayload;

export type UpdateQuestionParams = Partial<CreateQuestionPayload>;

export interface GenerateAiQuestionsParams {
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  count: number;
  questionTypes: ('MCQ' | 'MSQ' | 'TRUE_FALSE' | 'NAT')[];
  examId?: string;
}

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

export async function getQuestionsPaginated(
  params: ListQueryParams & { examId?: string }
): Promise<ListResult<BankQuestion>> {
  const { data } = await api.get<PaginatedApiResponse<BankQuestion>>('/questions', {
    params: toListQueryParams(params),
  });
  return { data: data.data, pagination: data.pagination };
}

/**
 * POST /questions
 * Creates a standalone question (optionally linked to an exam).
 * Role: EXAMINER | ADMIN
 */
export async function createQuestion(params: CreateQuestionPayload): Promise<BankQuestion> {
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

/**
 * POST /ai/generate-questions
 * Generates questions with AI and saves them to the question bank.
 * Role: EXAMINER | ADMIN
 */
export async function generateAiQuestions(params: GenerateAiQuestionsParams): Promise<BankQuestion[]> {
  const { data } = await api.post<ApiResponse<BankQuestion[]>>('/ai/generate-questions', params);
  return data.data;
}
