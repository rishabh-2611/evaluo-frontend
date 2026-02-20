import type { Metadata } from 'next';
import { AvailableExams } from '@/features/exams/AvailableExams';

export const metadata: Metadata = { title: 'Available Exams' };

export default function AvailableExamsPage() {
  return <AvailableExams />;
}
