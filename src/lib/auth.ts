import { UserRole, UserSession } from '@/types';

export const SESSION_COOKIE_NAME = 'nexus_session';

export const DEMO_USERS: Record<string, UserSession & { password: string }> = {
  'alex.morgan@nexusai.io': {
    id: 'usr_01',
    name: 'Alex Morgan',
    email: 'alex.morgan@nexusai.io',
    password: 'DemoPass123!',
    role: 'admin',
    avatarInitials: 'AM',
  },
  'viewer@nexusai.io': {
    id: 'usr_02',
    name: 'Samira Patel',
    email: 'viewer@nexusai.io',
    password: 'DemoPass123!',
    role: 'viewer',
    avatarInitials: 'SP',
  },
};

export function encodeSession(session: UserSession): string {
  const payload = JSON.stringify(session);
  return Buffer.from(payload, 'utf-8').toString('base64url');
}

export function decodeSession(token: string | undefined): UserSession | null {
  if (!token) return null;
  try {
    const json = Buffer.from(token, 'base64url').toString('utf-8');
    const parsed = JSON.parse(json) as UserSession;
    if (parsed && parsed.email && parsed.role) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function hasWritePermission(role: UserRole): boolean {
  return role === 'admin';
}
