// Delegate to the shared API layer – avoids duplicated axios calls.
export { login, register } from '@/api/auth.api';
export type { AuthPayload as AuthResponse, LoginParams as LoginPayload, RegisterParams as RegisterPayload } from '@/api/auth.api';
