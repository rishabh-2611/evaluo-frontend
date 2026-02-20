import type { Metadata } from 'next';
import { ResultView } from '@/features/results/ResultView';

export const metadata: Metadata = { title: 'Result' };

export default function ResultPage({
  params,
}: {
  params: { attemptId: string };
}) {
  return <ResultView attemptId={params.attemptId} />;
}
