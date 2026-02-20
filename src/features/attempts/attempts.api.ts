import api from '@/lib/api';
import { Attempt, Answer } from '@/types';

export async function startAttempt(examId: string): Promise<Attempt> {
  const { data } = await api.post<Attempt>('/attempts', { examId });
  return data;
}

export async function getAttempt(id: string): Promise<Attempt> {
  const { data } = await api.get<Attempt>(`/attempts/${id}`);
  return data;
}

export async function saveAnswer(
  attemptId: string,
  answer: Answer,
): Promise<void> {
  await api.patch(`/attempts/${attemptId}/answers`, answer);
}

export async function submitAttempt(attemptId: string): Promise<void> {
  await api.post(`/attempts/${attemptId}/submit`);
}

export async function getAttemptsByExam(examId: string): Promise<Attempt[]> {
  const { data } = await api.get<Attempt[]>(`/exams/${examId}/attempts`);
  return data;
}
