import { Workspace } from '@/types';

export function buildFallbackBriefing(prompt: string, workspaces: Workspace[]): string {
    const totalMrr = workspaces.reduce((sum, w) => sum + w.mrr, 0);
    const atRisk = workspaces.filter((w) => w.status === 'At Risk');
    const topAccount = [...workspaces].sort((a, b) => b.mrr - a.mrr)[0];
    const query = prompt.toLowerCase();

    if (query.includes('churn') || query.includes('risk')) {
        const flagged =
            atRisk.length > 0
                ? atRisk
                    .map(
                        (w) =>
                            `- **${w.name}** ($${w.mrr.toLocaleString()}/mo, ${w.plan}) — ${w.aiTokensUsed.toLocaleString()} tokens used this cycle`
                    )
                    .join('\n')
                : '- No workspaces are currently marked At Risk.';

        return `### Retention Watchlist

Across **${workspaces.length} workspaces** generating **$${totalMrr.toLocaleString()}/mo** in MRR, **${atRisk.length}** need closer follow-up:

${flagged}

**Suggested Follow-Up**
- Check in with low-usage accounts before renewal dates and walk through active workflows.
- Track seat and token activity over the next two weeks to spot early recovery.`;
    }

    if (query.includes('forecast') || query.includes('revenue') || query.includes('mrr')) {
        const projectedMrr = Math.round(totalMrr * 1.14);
        return `### Revenue Outlook (90 Days)

- **Current MRR**: $${totalMrr.toLocaleString()} ($${(totalMrr * 12).toLocaleString()} annualized)
- **Largest Account**: **${topAccount?.name ?? 'Stratos Cyber Defense'}** at $${(topAccount?.mrr ?? 7500).toLocaleString()}/mo
- **Estimated Target (+14%)**: **$${projectedMrr.toLocaleString()}**/mo

**Where Upside Can Come From**
- Help active Trial teams get value faster so they convert cleanly.
- Review heavy-usage Enterprise accounts for higher capacity tiers.`;
    }

    return `### Workspace Snapshot

- **Active Workspaces**: ${workspaces.length}
- **Total MRR**: **$${totalMrr.toLocaleString()}**
- **Top Account**: **${topAccount?.name ?? 'Stratos Cyber Defense'}** ($${(topAccount?.mrr ?? 7500).toLocaleString()}/mo, ${topAccount?.seats ?? 85} seats)
- **At-Risk Count**: **${atRisk.length}** (${atRisk.map((w) => w.name).join(', ') || 'None'})

Focus first on accounts with low token activity and check recent seat changes in the Workspaces view.`;
}

export async function streamGeminiResponse(params: {
    apiKey: string;
    model: string;
    prompt: string;
    workspaces: Workspace[];
}): Promise<Response | null> {
    const { apiKey, model, prompt, workspaces } = params;
    const contextSnapshot = JSON.stringify(workspaces.slice(0, 8));
    const systemInstruction = `You are a practical SaaS operations assistant. Use this workspace data snapshot when answering questions: ${contextSnapshot}. Keep answers clear, direct, and easy to scan.`;

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
    )}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`;

    const upstream = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            systemInstruction: {
                parts: [{ text: systemInstruction }],
            },
            contents: [
                {
                    role: 'user',
                    parts: [{ text: prompt }],
                },
            ],
        }),
    });

    if (!upstream.ok) {
        const errText = await upstream.text();
        console.error('Gemini API error:', upstream.status, errText);
        return null;
    }

    if (!upstream.body) {
        return null;
    }

    const reader = upstream.body.getReader();
    const decoder = new TextDecoder();
    const encoder = new TextEncoder();

    const stream = new ReadableStream({
        async start(controller) {
            let buffer = '';
            try {
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;

                    buffer += decoder.decode(value, { stream: true });
                    const lines = buffer.split('\n');
                    buffer = lines.pop() ?? '';

                    for (const line of lines) {
                        const trimmed = line.trim();
                        if (!trimmed.startsWith('data: ')) continue;

                        const raw = trimmed.slice(6).trim();
                        if (!raw || raw === '[DONE]') continue;

                        try {
                            const parsed = JSON.parse(raw);
                            const text =
                                parsed?.candidates?.[0]?.content?.parts
                                    ?.map((part: { text?: string }) => part.text ?? '')
                                    .join('') || '';

                            if (text) {
                                const payload = JSON.stringify({
                                    choices: [{ delta: { content: text } }],
                                });
                                controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
                            }
                        } catch {
                            // Ignore partial JSON frames split across SSE chunks
                        }
                    }
                }
                controller.enqueue(encoder.encode('data: [DONE]\n\n'));
                controller.close();
            } catch (err) {
                controller.error(err);
            }
        },
    });

    return new Response(stream, {
        headers: {
            'Content-Type': 'text/event-stream; charset=utf-8',
            'Cache-Control': 'no-cache, no-transform',
            Connection: 'keep-alive',
        },
    });
}

export function createFallbackStream(fullReply: string): Response {
    const chunks = fullReply.split(/(?<=\s)/);
    const encoder = new TextEncoder();

    const stream = new ReadableStream({
        async start(controller) {
            for (const chunk of chunks) {
                const payload = JSON.stringify({
                    choices: [{ delta: { content: chunk } }],
                });
                controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
                await new Promise((resolve) => setTimeout(resolve, 18));
            }
            controller.enqueue(encoder.encode('data: [DONE]\n\n'));
            controller.close();
        },
    });

    return new Response(stream, {
        headers: {
            'Content-Type': 'text/event-stream; charset=utf-8',
            'Cache-Control': 'no-cache, no-transform',
            Connection: 'keep-alive',
        },
    });
}