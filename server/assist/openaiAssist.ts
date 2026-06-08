import { createMockAssistResponse } from './mockAssist';
import { createAssistPrompt } from './prompt';
import type { AssistEnvironment, AssistPayload } from './types';

function extractResponseText(data: unknown): string {
    const response = data as { output_text?: string; output?: Array<{ content?: Array<{ text?: string }>; }> };

    if (typeof response.output_text === 'string') {
        return response.output_text;
    }

    return response.output
        ?.flatMap((item) => item.content ?? [])
        .map((content) => content.text)
        .filter((item): item is string => typeof item === 'string')
        .join('\n') || '';
}

function parseJsonObject(text: string) {
    const trimmed = text.trim();
    const jsonText = trimmed.startsWith('{') ? trimmed : trimmed.match(/\{[\s\S]*\}/)?.[0] || '';

    if (!jsonText) {
        return {};
    }

    try {
        return JSON.parse(jsonText) as Record<string, unknown>;
    } catch {
        return {};
    }
}

function dataUrlToBlob(dataUrl: string) {
    const [header, base64] = dataUrl.split(',');
    const type = header.match(/data:(.*?);base64/)?.[1] || 'application/octet-stream';
    return new Blob([Buffer.from(base64 || '', 'base64')], { type });
}

async function transcribeAudio(payload: AssistPayload, env: AssistEnvironment) {
    if (!payload.audioDataUrl) {
        return createMockAssistResponse(payload);
    }

    const form = new FormData();
    form.append('model', env.transcriptionModel);
    form.append('file', dataUrlToBlob(payload.audioDataUrl), 'appointment-audio.webm');

    const transcription = await fetch('https://api.openai.com/v1/audio/transcriptions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.apiKey}` },
        body: form,
    });

    if (!transcription.ok) {
        throw new Error(await transcription.text());
    }

    const data = (await transcription.json()) as { text?: string };
    return { transcript: data.text || '' };
}

export async function runAssist(payload: AssistPayload, env: AssistEnvironment, signal?: AbortSignal) {
    const fallbackData = createMockAssistResponse(payload);

    if (!env.apiKey) {
        return { mode: 'mock', data: fallbackData };
    }

    if (payload.mode === 'transcribe') {
        return { mode: 'openai', data: await transcribeAudio(payload, env) };
    }

    const content: Array<{ type: 'input_text'; text: string } | { type: 'input_image'; image_url: string; detail: 'low' }> = [
        { type: 'input_text', text: createAssistPrompt(payload, fallbackData) },
    ];

    if (payload.imageDataUrl) {
        content.push({ type: 'input_image', image_url: payload.imageDataUrl, detail: 'low' });
    }

    const completion = await fetch('https://api.openai.com/v1/responses', {
        method: 'POST',
        signal,
        headers: {
            Authorization: `Bearer ${env.apiKey}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            model: env.responsesModel,
            input: [
                {
                    role: 'system',
                    content: 'Return only valid JSON. Support NHS access, translation, appointment summaries, and aftercare. Never diagnose.',
                },
                { role: 'user', content },
            ],
        }),
    });

    const rawJson = await completion.json();
    if (!completion.ok) {
        throw new Error(JSON.stringify(rawJson));
    }

    return { mode: 'openai', data: { ...fallbackData, ...parseJsonObject(extractResponseText(rawJson)) } };
}
