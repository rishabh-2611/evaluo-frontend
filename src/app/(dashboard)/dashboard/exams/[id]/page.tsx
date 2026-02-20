import type { Metadata } from 'next';
import { ExamDetail } from '@/features/exams/ExamDetail';

export const metadata: Metadata = { title: 'Exam Detail' };

export default function ExamDetailPage({
  params,
}: {
  params: { id: string };
}) {
  return <ExamDetail examId={params.id} />;
}
