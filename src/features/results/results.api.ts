import api from '@/lib/api';
import { Result } from '@/types';

export async function getResult(attemptId: string): Promise<Result> {
  const { data } = await api.get<Result>(`/results/${attemptId}`);
  return data;
}

export async function getExamResults(examId: string): Promise<Result[]> {
  const { data } = await api.get<Result[]>(`/exams/${examId}/results`);
  return data;
}
