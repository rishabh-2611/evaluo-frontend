export const APP_NAME = 'Evaluo';

export const ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
  dashboard: '/dashboard',
  exams: '/dashboard/exams',
  examCreate: '/dashboard/exams/create',
  examDetail: (id: string) => `/dashboard/exams/${id}`,
  examEdit: (id: string) => `/dashboard/exams/${id}/edit`,
  availableExams: '/dashboard/available-exams',
  examAttempt: (id: string) => `/dashboard/exam/${id}`,
  result: (attemptId: string) => `/dashboard/result/${attemptId}`,
  users: '/dashboard/users',
  admins: '/dashboard/admins',
  examiners: '/dashboard/examiners',
  students: '/dashboard/students',
  questionBank: '/dashboard/question-bank',
  organizations: '/dashboard/organizations',
  organizationDetail: (id: string) => `/dashboard/organizations/${id}`,
  organizationSettings: (id: string) => `/dashboard/organizations/${id}?tab=settings`,
  organizationUsers: (id: string) => `/dashboard/organizations/${id}/users`,
  roles: '/dashboard/roles',
  adminOrgSettings: '/dashboard/organization-settings',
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
  questions: 'questions',
  organizations: 'organizations',
  organization: 'organization',
  organizationUsers: 'organizationUsers',
  invites: 'invites',
  orgInvites: 'orgInvites',
  platformMetrics: 'platformMetrics',
  adminOrganization: 'adminOrganization',
} as const;

export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  EXAMINER: 'EXAMINER',
  STUDENT: 'STUDENT',
} as const;
