export type UserRole = 'ADMIN' | 'EXAMINER' | 'STUDENT';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  organizationId: string;
  organizationName: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
}

// ── Exam ────────────────────────────────────────────────────────────────────

export type ExamStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export interface Option {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  text: string;
  options: Option[];
  correctOptionId: string;
  points: number;
  order: number;
}

export interface Exam {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  status: ExamStatus;
  organizationId: string;
  createdBy: string;
  totalQuestions: number;
  totalPoints: number;
  passingScore: number;
  createdAt: string;
  updatedAt: string;
}

export interface ExamDetail extends Exam {
  questions: Question[];
}

// ── Attempt ─────────────────────────────────────────────────────────────────

export type AttemptStatus = 'IN_PROGRESS' | 'SUBMITTED' | 'TIMED_OUT';

export interface Answer {
  questionId: string;
  selectedOptionId: string;
}

export interface Attempt {
  id: string;
  examId: string;
  userId: string;
  status: AttemptStatus;
  startedAt: string;
  submittedAt?: string;
  answers: Answer[];
}

// ── Result ───────────────────────────────────────────────────────────────────

export interface QuestionResult {
  questionId: string;
  questionText: string;
  selectedOptionId: string | null;
  correctOptionId: string;
  isCorrect: boolean;
  points: number;
}

export interface Result {
  id: string;
  attemptId: string;
  examId: string;
  examTitle: string;
  userId: string;
  userName: string;
  totalScore: number;
  totalPoints: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  accuracyPercentage: number;
  passed: boolean;
  completedAt: string;
  questionResults: QuestionResult[];
}

// ── API ───────────────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiError {
  message: string;
  statusCode: number;
  errors?: Record<string, string[]>;
}
