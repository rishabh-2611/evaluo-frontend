import type { Metadata } from 'next';
import { ExamList } from '@/features/exams/ExamList';

export const metadata: Metadata = { title: 'Exams' };

export default function ExamsPage() {
  return <ExamList />;
}
