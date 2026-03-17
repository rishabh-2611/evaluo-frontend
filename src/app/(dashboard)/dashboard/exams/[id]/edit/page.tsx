import { EditExamForm } from '@/features/exams/EditExamForm';

interface Props {
  params: Promise<{ id: string }>;
}

export const metadata = { title: 'Edit Exam' };

export default async function EditExamPage({ params }: Props) {
  const { id } = await params;
  return <EditExamForm examId={id} />;
}
