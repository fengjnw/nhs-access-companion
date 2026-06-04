import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

type AssistPayload = {
    screen?: string;
    language?: string;
    notes?: string;
    userText?: string;
    answers?: Record<string, string>;
};

function readJsonBody(body: string) {
    try {
        return JSON.parse(body) as AssistPayload;
    } catch {
        return {};
    }
}

function readRequestBody(request: import('node:http').IncomingMessage) {
    return new Promise<string>((resolve) => {
        const chunks: Buffer[] = [];
        request.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
        request.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    });
}

function createAssistResponse(payload: AssistPayload) {
    const userText = payload.userText?.trim() || 'No free text provided.';
    return {
        summary:
            'Prototype response prepared. Connect your OpenAI key to return a live, user-specific explanation later.',
        safety:
            'This tool supports access to NHS services and does not diagnose conditions.',
        nextSteps: [
            'Use plain-language guidance.',
            'Offer the safest appropriate NHS route.',
            'Translate or read aloud the message if needed.',
        ],
        generatedMessage: `${userText}\n\nI would like help understanding the next step and how to contact the right NHS service.`,
    };
}

export default defineConfig({
    plugins: [
        react(),
        {
            name: 'nhs-access-companion-api',
            configureServer(server) {
                server.middlewares.use('/api/assist', async (request, response, next) => {
                    if (request.method !== 'POST') {
                        next();
                        return;
                    }

                    const body = readJsonBody(await readRequestBody(request));
                    const apiKey = process.env.OPENAI_API_KEY;

                    if (!apiKey) {
                        const data = createAssistResponse(body);
                        response.statusCode = 200;
                        response.setHeader('Content-Type', 'application/json');
                        response.end(JSON.stringify({ ok: true, mode: 'placeholder', data }));
                        return;
                    }

                    const controller = new AbortController();
                    request.on('close', () => controller.abort());

                    try {
                        const completion = await fetch('https://api.openai.com/v1/responses', {
                            method: 'POST',
                            signal: controller.signal,
                            headers: {
                                Authorization: `Bearer ${apiKey}`,
                                'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({
                                model: 'gpt-4.1-mini',
                                input: [
                                    {
                                        role: 'system',
                                        content:
                                            'You support NHS access guidance. Do not diagnose. Return short, plain-language help as JSON.',
                                    },
                                    {
                                        role: 'user',
                                        content: JSON.stringify(body),
                                    },
                                ],
                            }),
                        });

                        const rawText = await completion.text();
                        response.statusCode = completion.ok ? 200 : completion.status;
                        response.setHeader('Content-Type', 'application/json');
                        response.end(
                            JSON.stringify({
                                ok: completion.ok,
                                mode: 'openai',
                                rawText,
                            }),
                        );
                    } catch (error) {
                        response.statusCode = 200;
                        response.setHeader('Content-Type', 'application/json');
                        response.end(
                            JSON.stringify({
                                ok: true,
                                mode: 'fallback',
                                error: error instanceof Error ? error.message : 'Unknown error',
                                data: createAssistResponse(body),
                            }),
                        );
                    }
                });
            },
        },
    ],
});