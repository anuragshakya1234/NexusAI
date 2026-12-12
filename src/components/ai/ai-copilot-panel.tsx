'use client';

import React, { useRef, useState } from 'react';
import { Sparkles, Send, StopCircle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChatMessage } from '@/types';

const PROMPT_PRESETS = [
  {
    label: 'Analyze Churn Risk',
    prompt: 'Identify at-risk customer workspaces and recommend a retention playbook.',
  },
  {
    label: '90-Day MRR Forecast',
    prompt: 'Generate a 90-day MRR revenue forecast and expansion opportunities.',
  },
  {
    label: 'Executive Summary',
    prompt: 'Give me an executive briefing on overall SaaS workspace health.',
  },
];

export function AiCopilotPanel({ compact = false }: { compact?: boolean }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Hello! I am **NexusAI Copilot**. Ask me to analyze churn risks, forecast MRR growth, or summarize workspace telemetry in real time.',
      timestamp: 'Ready',
    },
  ]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isStreaming) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const assistantId = `a_${Date.now() + 1}`;
    const assistantMsg: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: 'Streaming...',
      isStreaming: true,
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInput('');
    setIsStreaming(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: trimmed }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        const errPayload = await response.json().catch(() => ({}));
        throw new Error(errPayload.error || 'AI service returned an error.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const textChunk = decoder.decode(value, { stream: true });
        const lines = textChunk.split('\n');

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const dataStr = line.slice(6).trim();
          if (dataStr === '[DONE]') continue;

          try {
            const parsed = JSON.parse(dataStr);
            const delta = parsed?.choices?.[0]?.delta?.content || '';
            if (delta) {
              accumulated += delta;
              setMessages((prev) =>
                prev.map((m) => (m.id === assistantId ? { ...m, content: accumulated } : m))
              );
            }
          } catch {
            // Partial SSE JSON frame across chunks
          }
        }
      }

      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
              ...m,
              isStreaming: false,
              timestamp: new Date().toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              }),
            }
            : m
        )
      );
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, content: m.content + ' *(Stopped)*', isStreaming: false }
              : m
          )
        );
      } else {
        setError(err instanceof Error ? err.message : 'Streaming connection interrupted.');
        setMessages((prev) => prev.filter((m) => m.id !== assistantId));
      }
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  const stopStreaming = () => {
    abortControllerRef.current?.abort();
  };

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <CardTitle>NexusAI Intelligence Copilot</CardTitle>
            <CardDescription>Real-time SSE streaming revenue & retention analyst</CardDescription>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setMessages(messages.slice(0, 1))}
          title="Reset conversation"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </Button>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-3">
        <div className="flex flex-wrap gap-1.5">
          {PROMPT_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              disabled={isStreaming}
              onClick={() => sendPrompt(preset.prompt)}
              className="rounded-full border border-border bg-secondary/70 px-3 py-1 text-xs font-medium text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-50"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div
          aria-live="polite"
          className={`flex flex-col gap-3 overflow-y-auto rounded-lg border border-border bg-muted/30 p-3.5 ${compact ? 'h-64' : 'h-[400px]'
            }`}
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
            >
              <div
                className={`max-w-[88%] rounded-lg px-3.5 py-2.5 text-sm leading-relaxed ${msg.role === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'border border-border bg-card text-card-foreground shadow-sm'
                  }`}
              >
                <div className="whitespace-pre-wrap">{msg.content || '...'}</div>
              </div>
              <span className="mt-1 px-1 text-[11px] text-muted-foreground">
                {msg.role === 'user' ? 'You' : 'NexusAI'} · {msg.timestamp}
              </span>
            </div>
          ))}
        </div>

        {error && (
          <p role="alert" className="text-xs font-medium text-destructive">
            {error}
          </p>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input);
          }}
          className="flex items-center gap-2"
        >
          <Input
            aria-label="Ask NexusAI Copilot"
            placeholder="Ask about churn risks, MRR growth, or workspace usage..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isStreaming}
          />
          {isStreaming ? (
            <Button type="button" variant="destructive" onClick={stopStreaming}>
              <StopCircle className="h-4 w-4" /> Stop
            </Button>
          ) : (
            <Button type="submit" disabled={!input.trim()}>
              <Send className="h-4 w-4" /> Send
            </Button>
          )}
        </form>
      </CardContent>
    </Card>
  );
}