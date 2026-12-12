import { NextRequest, NextResponse } from 'next/server';
import { decodeSession, SESSION_COOKIE_NAME } from '@/lib/auth';
import {
  buildFallbackBriefing,
  createFallbackStream,
  streamGeminiResponse,
} from '@/lib/gemini-stream';
import { getWorkspacesStore } from '@/lib/mock-db';

export async function POST(request: NextRequest) {
  const cookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const user = decodeSession(cookie);

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const prompt = String(body?.prompt || '').trim();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt cannot be empty.' }, { status: 400 });
    }

    const workspaces = getWorkspacesStore();
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    const model = (process.env.GEMINI_MODEL || 'gemini-4-hydrogen').trim();

    if (apiKey && apiKey !== 'your_gemini_api_key_here') {
      const geminiStream = await streamGeminiResponse({
        apiKey,
        model,
        prompt,
        workspaces,
      });
      if (geminiStream) {
        return geminiStream;
      }
    }

    const fallbackText = buildFallbackBriefing(prompt, workspaces);
    return createFallbackStream(fallbackText);
  } catch {
    return NextResponse.json(
      { error: 'Failed to process AI request.' },
      { status: 500 }
    );
  }
}