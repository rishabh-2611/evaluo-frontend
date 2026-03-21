export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'EXAMINER' | 'STUDENT';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  organizationId: string | null;
  organizationName?: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface Organization {
  id: string;
  name: string;
  logo?: string | null;
  website?: string | null;
  contactEmail?: string | null;
  address?: string | null;
  contactNumber?: string | null;
  userCount: number;
  examCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationDetail extends Organization {
  attemptCount: number;
  usersByRole: { ADMIN: number; EXAMINER: number; STUDENT: number };
  examsByStatus: { DRAFT: number; PUBLISHED: number; CLOSED: number };
}

export interface PlatformMetrics {
  totalOrganizations: number;
  totalUsers: number;
  totalExams: number;
  totalAttempts: number;
  usersByRole: { ADMIN: number; EXAMINER: number; STUDENT: number };
}

// ── Exam ────────────────────────────────────────────────────────────────────

export type ExamStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type QuestionType = 'MCQ' | 'NAT' | 'TRUE_FALSE' | 'MSQ';

export interface Option {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  questionType: QuestionType;
  text: string;
  options: Option[];
  correctOptionId?: string | null;
  correctOptionIds?: string[];
  correctText?: string | null;
  correctBoolean?: boolean | null;
  explanation?: string | null;
  points: number;
  order: number;
}

// Question as stored in the bank (raw DB shape)
export interface BankQuestion {
  id: string;
  questionType: QuestionType;
  questionText: string;
  optionA?: string | null;
  optionB?: string | null;
  optionC?: string | null;
  optionD?: string | null;
  correctOption?: string | null;
  correctOptions?: string[];
  natAnswer?: string | null;
  correctBoolean?: boolean | null;
  explanation?: string | null;
  marks: number;
  examId?: string | null;
  organizationId: string;
  createdAt: string;
  updatedAt: string;
  exam?: { id: string; title: string } | null;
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

export type AttemptStatus = 'IN_PROGRESS' | 'SUBMITTED' | 'AUTO_SUBMITTED' | 'TIMED_OUT';

export interface Answer {
  questionId: string;
  selectedOptionId?: string | null;
  selectedOptionIds?: string[];
  selectedText?: string | null;
  selectedBoolean?: boolean | null;
}

export interface QuestionResponse {
  selectedOptionId?: string;
  selectedOptionIds?: string[];
  selectedText?: string;
  selectedBoolean?: boolean;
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
  questionType: QuestionType;
  questionText: string;
  selectedOptionId: string | null;
  selectedOptionIds?: string[];
  selectedText?: string | null;
  selectedBoolean?: boolean | null;
  selectedOptionText?: string | null;
  selectedOptionTexts?: string[];
  correctOptionId: string | null;
  correctOptionIds?: string[];
  correctText?: string | null;
  correctBoolean?: boolean | null;
  correctOptionText?: string;
  correctOptionTexts?: string[];
  explanation?: string | null;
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

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export interface PaginationMeta {
  total: number;
  page: number;
  page_size: number;
}

export interface PaginatedApiResponse<T> {
  success: boolean;
  data: T[];
  pagination: PaginationMeta;
}

export interface ListQueryParams {
  page?: number;
  page_size?: number;
  limit?: number;
  offset?: number;
  search?: string;
  sort?: string;
  fields?: string;
  include?: string;
  filter?: Record<string, string | number | boolean>;
}

export interface ListResult<T> {
  data: T[];
  pagination: PaginationMeta;
}

export interface ApiError {
  message: string;
  statusCode: number;
  errors?: Record<string, string[]>;
}

// ── Invite ────────────────────────────────────────────────────────────────────

export type InviteStatus = 'PENDING' | 'ACCEPTED' | 'EXPIRED' | 'REVOKED';

export interface Invite {
  id: string;
  email: string;
  role: UserRole;
  organizationId: string;
  token: string;
  status: InviteStatus;
  expiresAt: string;
  createdAt: string;
  invitedBy?: { id: string; name: string; email: string };
}

export interface InviteTokenInfo {
  email: string;
  role: UserRole;
  organizationName: string;
}

