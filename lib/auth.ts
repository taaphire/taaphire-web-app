import bcrypt from 'bcryptjs';
import crypto from 'crypto';

export interface UserSession {
  userId: string;
  email: string;
  username: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

export function generateVerificationToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function generateMFACode(): string {
  // Generate 6-digit code
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function getUserSession(): UserSession | null {
  if (typeof window === 'undefined') return null;
  const session = localStorage.getItem('taaphire_session');
  if (!session) return null;
  try {
    return JSON.parse(session);
  } catch {
    return null;
  }
}

export function setUserSession(session: UserSession) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('taaphire_session', JSON.stringify(session));
}

export function clearUserSession() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('taaphire_session');
  localStorage.removeItem('taaphire_mfa_pending');
}

export function isAuthenticated(): boolean {
  return getUserSession() !== null;
}

export function setMFAPending(email: string) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('taaphire_mfa_pending', email);
}

export function getMFAPending(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('taaphire_mfa_pending');
}

export function clearMFAPending() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('taaphire_mfa_pending');
}
export function getServerSession(
  request: Request
): UserSession | null {
  const authHeader =
    request.headers.get("authorization");

  if (!authHeader) {
    return null;
  }

  if (
    !authHeader.toLowerCase().startsWith("bearer ")
  ) {
    return null;
  }

  try {
    const token = authHeader.substring(7).trim();

    if (!token) {
      return null;
    }

    const session = JSON.parse(token);

    if (
      !session ||
      typeof session !== "object" ||
      typeof session.userId !== "string" ||
      typeof session.email !== "string" ||
      typeof session.username !== "string"
    ) {
      return null;
    }

    return {
      userId: session.userId,
      email: session.email,
      username: session.username,
    };
  } catch {
    return null;
  }
}