// Delegate to the shared API layer.
// getResult    → GET /attempts/:id/result
export { getAttemptResult as getResult } from '@/api/attempts.api';
// getExamResults → GET /exams/:id/results
export { getExamResults } from '@/api/exams.api';
