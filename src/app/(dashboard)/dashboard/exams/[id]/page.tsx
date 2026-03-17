import type { Metadata } from 'next';
import { ExamDetail } from '@/features/exams/ExamDetail';

export const metadata: Metadata = { title: 'Exam Detail' };

export default async function ExamDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ExamDetail examId={id} />;
}
