import type { Metadata } from 'next';
import { CreateExamForm } from '@/features/exams/CreateExamForm';

export const metadata: Metadata = { title: 'Create Exam' };

export default function CreateExamPage() {
  return <CreateExamForm />;
}
