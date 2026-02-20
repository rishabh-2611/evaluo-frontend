import type { Metadata } from 'next';
import { ExamAttemptPage } from '@/features/attempts/ExamAttemptPage';

export const metadata: Metadata = { title: 'Exam' };

export default function AttemptPage({
  params,
}: {
  params: { id: string };
}) {
  return <ExamAttemptPage examId={params.id} />;
}
