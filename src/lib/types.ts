export type AppUser = {
  id: string;
  email: string;
  name: string;
  createdAt: string;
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

export type ApiErrorCode =
  | 'EMAIL_TAKEN'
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

export type BackendMode = 'local' | 'rest';

export interface Backend {
  mode: BackendMode;
  restoreSession(): Promise<AuthSession | null>;
  signIn(email: string, password: string): Promise<AuthSession>;
  signUp(name: string, email: string, password: string): Promise<AuthSession>;
  signOut(token: string): Promise<void>;
  listScans(token: string): Promise<Scan[]>;
  recordScan(
    token: string,
    insectId: string,
    source: Scan['source']
  ): Promise<ScanOutcome>;
  resetCollection(token: string): Promise<void>;
}
