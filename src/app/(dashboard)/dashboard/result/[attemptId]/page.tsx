import type { Metadata } from 'next';
import { ResultView } from '@/features/results/ResultView';

export const metadata: Metadata = { title: 'Result' };

export default async function ResultPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const { attemptId } = await params;
  return <ResultView attemptId={attemptId} />;
}
