import api from '@/lib/api';
import { Exam, ExamDetail, PaginatedResponse } from '@/types';

export interface CreateExamPayload {
  title: string;
  description: string;
  durationMinutes: number;
  passingScore: number;
}

export async function getExams(
  page = 1,
  pageSize = 20,
): Promise<PaginatedResponse<Exam>> {
  const { data } = await api.get<PaginatedResponse<Exam>>('/exams', {
    params: { page, pageSize },
  });
  return data;
}

export async function getAvailableExams(): Promise<Exam[]> {
  const { data } = await api.get<Exam[]>('/exams/available');
  return data;
}

export async function getExam(id: string): Promise<ExamDetail> {
  const { data } = await api.get<ExamDetail>(`/exams/${id}`);
  return data;
}

export async function createExam(payload: CreateExamPayload): Promise<Exam> {
  const { data } = await api.post<Exam>('/exams', payload);
  return data;
}

export async function publishExam(id: string): Promise<Exam> {
  const { data } = await api.patch<Exam>(`/exams/${id}/publish`);
  return data;
}

export async function deleteExam(id: string): Promise<void> {
  await api.delete(`/exams/${id}`);
}

export async function uploadExamCSV(id: string, file: File): Promise<void> {
  const formData = new FormData();
  formData.append('file', file);
  await api.post(`/exams/${id}/upload-questions`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}
