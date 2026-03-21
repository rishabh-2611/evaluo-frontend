export * as authApi from './auth.api';
export * as examsApi from './exams.api';
export * as attemptsApi from './attempts.api';
export * as adminApi from './admin.api';
export * as questionsApi from './questions.api';
export * as organizationsApi from './organizations.api';
export * as invitesApi from './invites.api';

export type { AuthPayload, RegisterParams, LoginParams } from './auth.api';
export type { CreateExamParams, UpdateExamParams } from './exams.api';
export type { SaveAnswerParams, CorrectOption } from './attempts.api';
export type { UpdateUserParams } from './admin.api';
export type { CreateQuestionParams, UpdateQuestionParams, GenerateAiQuestionsParams } from './questions.api';
export type { CreateOrganizationParams, UpdateOrganizationParams, CreateOrgInviteParams } from './organizations.api';
export type { CreateInviteParams } from './invites.api';

export { login, register, logout, getMe, getInviteByToken } from './auth.api';
export { saveAnswer, submitExam, getAttemptResult } from './attempts.api';
export { getExamsPaginated, getExams, getAvailableExams, getExam, createExam, updateExam, publishExam, deleteExam, uploadExamCSV, startExam, getExamResults } from './exams.api';
export { listUsers, listUsersPaginated, updateUser, deleteUser } from './admin.api';
export { getQuestions, getQuestionsPaginated, createQuestion, updateQuestion, deleteQuestion, generateAiQuestions } from './questions.api';
export { getPlatformMetrics, listOrganizations, listOrganizationsPaginated, getOrganization, createOrganization, updateOrganization, deleteOrganization, listOrganizationUsers, listOrganizationUsersPaginated, listAllUsers, listAllUsersPaginated, getAdminOrganization, updateAdminOrganization, listOrgInvites, listOrgInvitesPaginated, createOrgInvite, revokeOrgInvite } from './organizations.api';
export { listInvites, listInvitesPaginated, createInvite, revokeInvite } from './invites.api';
