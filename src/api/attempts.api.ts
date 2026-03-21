import api from '@/lib/api';
import type { ApiResponse, Answer, Result } from '@/types';

// ── Request types ────────────────────────────────────────────────────────────

export type CorrectOption = 'A' | 'B' | 'C' | 'D';

export interface SaveAnswerParams {
  questionId: string;
  selectedOption?: CorrectOption;
  selectedOptions?: CorrectOption[];
  selectedText?: string;
  selectedBoolean?: boolean;
}

// ── API functions ────────────────────────────────────────────────────────────

/**
 * POST /attempts/:id/answer
 * Saves (or updates) the student's answer for a specific question.
 * Role: STUDENT
 */
export async function saveAnswer(
  attemptId: string,
  params: SaveAnswerParams,
): Promise<Answer> {
  const { data } = await api.post<ApiResponse<Answer>>(
    `/attempts/${attemptId}/answer`,
    params,
  );
  return data.data;
}

/**
 * POST /attempts/:id/submit
 * Submits the attempt and triggers scoring.
 * Role: STUDENT
 */
export async function submitExam(attemptId: string): Promise<Result> {
  const { data } = await api.post<ApiResponse<Result>>(
    `/attempts/${attemptId}/submit`,
  );
  return data.data;
}

/**
 * GET /attempts/:id/result
 * Retrieves the scored result for a completed attempt.
 * Role: STUDENT
 */
export async function getAttemptResult(attemptId: string): Promise<Result> {
  const { data } = await api.get<ApiResponse<Result>>(
    `/attempts/${attemptId}/result`,
  );
  return data.data;
}
