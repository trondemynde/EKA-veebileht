export type AppUser = {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  /** From Supabase app_metadata.role; never trust user_metadata for this. */
  isAdmin?: boolean;
  /** From app_metadata.role === 'demo': can use the scanner demo codes. */
  isDemo?: boolean;
};

export type Scan = {
  id: string;
  userId: string;
  insectId: string;
  timestamp: string;
  source: 'qr' | 'manual' | 'demo' | 'game';
};

export type AuthSession = {
  token: string;
  user: AppUser;
};

export type ScanOutcome = {
  scan: Scan;
  duplicate: boolean;
  collectedCount: number;
};

export type SignUpResult = {
  session: AuthSession | null;
  needsEmailConfirmation: boolean;
};

export type ApiErrorCode =
  | 'EMAIL_TAKEN'
  | 'EMAIL_NOT_CONFIRMED'
  | 'EMAIL_RATE_LIMITED'
  | 'EMAIL_SEND_FAILED'
  | 'CAPTCHA_FAILED'
  | 'RATE_LIMITED'
  | 'INVALID_CREDENTIALS'
  | 'INVALID_EMAIL'
  | 'WEAK_PASSWORD'
  | 'NAME_REQUIRED'
  | 'NETWORK'
  | 'UNAUTHORIZED'
  | 'UNKNOWN';

export class ApiError extends Error {
  code: ApiErrorCode;

  constructor(code: ApiErrorCode, message?: string) {
    super(message ?? code);
    this.name = 'ApiError';
    this.code = code;
  }
}

export type BackendMode = 'local' | 'rest' | 'supabase';

export interface Backend {
  mode: BackendMode;
  restoreSession(): Promise<AuthSession | null>;
  signIn(email: string, password: string, captchaToken?: string): Promise<AuthSession>;
  signUp(
    name: string,
    email: string,
    password: string,
    captchaToken?: string
  ): Promise<SignUpResult>;
  signOut(token: string): Promise<void>;
  listScans(token: string): Promise<Scan[]>;
  recordScan(
    token: string,
    insectId: string,
    source: Scan['source']
  ): Promise<ScanOutcome>;
  resetCollection(token: string): Promise<void>;
  /** Present when the backend can send account recovery emails. */
  requestPasswordReset?: (email: string, captchaToken?: string) => Promise<void>;
  /** True once a Supabase recovery link has created a recovery session. */
  isPasswordRecoveryPending?: () => Promise<boolean>;
  /** Present when the user can choose a new password after a recovery link. */
  updatePassword?: (password: string) => Promise<void>;
  /** Clear the recovery-session flag after setting or cancelling a password. */
  clearPasswordRecovery?: () => Promise<void>;
  /** Permanently delete the signed-in account and its owned data. */
  deleteAccount?: (token: string) => Promise<void>;
  /** Cloud Bug Snack Bar save for Supabase accounts (owner-scoped by RLS). */
  loadGameSave?: (token: string) => Promise<unknown | null>;
  saveGameSave?: (token: string, state: unknown) => Promise<void>;
}
