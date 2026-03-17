// Delegate to the shared API layer where possible.
export { getExams, getAvailableExams, createExam, publishExam, uploadExamCSV } from '@/api/exams.api';
export type { CreateExamParams as CreateExamPayload } from '@/api/exams.api';

import api from '@/lib/api';
import { ExamDetail, ApiResponse } from '@/types';

/**
 * GET /exams/:id
 * Returns a single exam with its questions.
 * NOTE: Requires the backend to implement the GET /exams/:id endpoint.
 */
export async function getExam(id: string): Promise<ExamDetail> {
  const { data } = await api.get<ApiResponse<ExamDetail>>(`/exams/${id}`);
  return data.data;
}
