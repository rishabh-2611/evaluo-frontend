export const APP_NAME = 'Evaluo';

export const ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
  dashboard: '/dashboard',
  exams: '/dashboard/exams',
  examCreate: '/dashboard/exams/create',
  examDetail: (id: string) => `/dashboard/exams/${id}`,
  availableExams: '/dashboard/available-exams',
  examAttempt: (id: string) => `/dashboard/exam/${id}`,
  result: (attemptId: string) => `/dashboard/result/${attemptId}`,
  users: '/dashboard/users',
} as const;

export const QUERY_KEYS = {
  exams: 'exams',
  exam: 'exam',
  attempts: 'attempts',
  attempt: 'attempt',
  results: 'results',
  result: 'result',
  users: 'users',
  user: 'user',
  me: 'me',
} as const;

export const ROLES = {
  ADMIN: 'ADMIN',
  EXAMINER: 'EXAMINER',
  STUDENT: 'STUDENT',
} as const;
