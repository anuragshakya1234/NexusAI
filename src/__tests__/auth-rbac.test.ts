import { describe, it, expect } from 'vitest';
import { decodeSession, encodeSession, hasWritePermission } from '@/lib/auth';

describe('Session Encoding & RBAC Helpers', () => {
  it('round-trips session encoding and decoding accurately', () => {
    const sample = {
      id: 'usr_01',
      name: 'Alex Morgan',
      email: 'alex.morgan@nexusai.io',
      role: 'admin' as const,
      avatarInitials: 'AM',
    };
    const token = encodeSession(sample);
    const decoded = decodeSession(token);
    expect(decoded).toEqual(sample);
  });

  it('enforces write permission exclusively for admin role', () => {
    expect(hasWritePermission('admin')).toBe(true);
    expect(hasWritePermission('viewer')).toBe(false);
  });
});
