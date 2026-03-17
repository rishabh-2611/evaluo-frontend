import type { Metadata } from 'next';
import { ExamAttemptPage } from '@/features/attempts/ExamAttemptPage';

export const metadata: Metadata = { title: 'Exam' };

export default async function AttemptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ExamAttemptPage examId={id} />;
}
