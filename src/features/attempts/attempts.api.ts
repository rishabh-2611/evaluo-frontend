// Delegate to the shared API layer.
// startAttempt → POST /exams/:id/start
export { startExam as startAttempt } from '@/api/exams.api';
// saveAnswer → POST /attempts/:id/answer  (body: { questionId, selectedOption: 'A'|'B'|'C'|'D' })
export { saveAnswer } from '@/api/attempts.api';
export type { SaveAnswerParams, CorrectOption } from '@/api/attempts.api';
// submitAttempt → POST /attempts/:id/submit
export { submitExam as submitAttempt } from '@/api/attempts.api';
