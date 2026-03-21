import api from '@/lib/api';
import type {
  ApiResponse,
  Attempt,
  Exam,
  ExamDetail,
  ListQueryParams,
  ListResult,
  PaginatedApiResponse,
  Result,
} from '@/types';
import { toListQueryParams } from './list-query';

// ── Request types ────────────────────────────────────────────────────────────

export interface CreateExamParams {
  title: string;
  description?: string;
  startTime?: string;       // ISO datetime string
  endTime?: string;         // ISO datetime string
  durationMinutes?: number;
  passingScore?: number;
  negativeMarking?: boolean;
  negativeMarks?: number;
}

export type UpdateExamParams = Partial<CreateExamParams>;

// ── API functions ────────────────────────────────────────────────────────────

/**
 * GET /exams/available
 * Returns published exams available to the authenticated student.
 * Role: STUDENT
 */
export async function getAvailableExams(): Promise<Exam[]> {
  const { data } = await api.get<ApiResponse<Exam[]>>('/exams/available');
  return data.data;
}

/**
 * GET /exams
 * Returns all exams belonging to the caller's organization.
 * Role: EXAMINER | ADMIN
 */
export async function getExams(): Promise<Exam[]> {
  const { data } = await api.get<ApiResponse<Exam[]>>('/exams');
  return data.data;
}

export async function getExamsPaginated(params: ListQueryParams): Promise<ListResult<Exam>> {
  const { data } = await api.get<PaginatedApiResponse<Exam>>('/exams', {
    params: toListQueryParams(params),
  });
  return { data: data.data, pagination: data.pagination };
}

/**
 * POST /exams
 * Creates a new exam draft.
 * Role: EXAMINER
 */
export async function createExam(params: CreateExamParams): Promise<Exam> {
  const { data } = await api.post<ApiResponse<Exam>>('/exams', params);
  return data.data;
}

/**
 * PATCH /exams/:id
 * Updates exam metadata (DRAFT only).
 * Role: EXAMINER
 */
export async function updateExam(examId: string, params: UpdateExamParams): Promise<ExamDetail> {
  const { data } = await api.patch<ApiResponse<ExamDetail>>(`/exams/${examId}`, params);
  return data.data;
}

/**
 * PATCH /exams/:id/publish
 * Publishes a draft exam so students can see and attempt it.
 * Role: EXAMINER
 */
export async function publishExam(examId: string): Promise<Exam> {
  const { data } = await api.patch<ApiResponse<Exam>>(`/exams/${examId}/publish`);
  return data.data;
}

/**
 * POST /exams/:id/upload-csv
 * Uploads a CSV file to bulk-create questions for the exam.
 * Role: EXAMINER
 */
export async function uploadExamCSV(
  examId: string,
  file: File,
): Promise<{ created: number }> {
  const form = new FormData();
  form.append('file', file);
  const { data } = await api.post<ApiResponse<{ created: number }>>(
    `/exams/${examId}/upload-csv`,
    form,
    { headers: { 'Content-Type': 'multipart/form-data' } },
  );
  return data.data;
}

/**
 * POST /exams/:id/start
 * Starts a new attempt for the authenticated student.
 * Role: STUDENT
 */
export async function startExam(examId: string): Promise<Attempt> {
  const { data } = await api.post<ApiResponse<Attempt>>(`/exams/${examId}/start`);
  return data.data;
}

/**
 * GET /exams/:id
 * Returns a single exam with its questions.
 * Role: EXAMINER | ADMIN
 */
export async function getExam(examId: string): Promise<ExamDetail> {
  const { data } = await api.get<ApiResponse<ExamDetail>>(`/exams/${examId}`);
  return data.data;
}

/**
 * DELETE /exams/:id
 * Permanently deletes an exam and all its questions.
 * Role: EXAMINER
 */
export async function deleteExam(examId: string): Promise<void> {
  await api.delete(`/exams/${examId}`);
}

/**
 * GET /exams/:id/results
 * Returns all student results for a given exam.
 * Role: EXAMINER
 */
export async function getExamResults(examId: string): Promise<Result[]> {
  const { data } = await api.get<ApiResponse<Result[]>>(`/exams/${examId}/results`);
  return data.data;
}
