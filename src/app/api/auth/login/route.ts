import { NextRequest, NextResponse } from 'next/server';
import { DEMO_USERS, encodeSession, SESSION_COOKIE_NAME } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body?.email || '').trim().toLowerCase();
    const password = String(body?.password || '');

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    const matchedUser = DEMO_USERS[email];
    if (!matchedUser || matchedUser.password !== password) {
      return NextResponse.json(
        { error: 'Invalid email or password. Use one of the demo accounts provided.' },
        { status: 401 }
      );
    }

    const sessionUser = {
      id: matchedUser.id,
      name: matchedUser.name,
      email: matchedUser.email,
      role: matchedUser.role,
      avatarInitials: matchedUser.avatarInitials,
    };
    const token = encodeSession(sessionUser);

    const response = NextResponse.json({ user: sessionUser }, { status: 200 });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: 'Malformed request payload.' },
      { status: 400 }
    );
  }
}