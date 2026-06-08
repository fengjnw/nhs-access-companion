import type { IncomingMessage, ServerResponse } from 'node:http';
import { createMockAssistResponse } from './mockAssist';
import { runAssist } from './openaiAssist';
import type { AssistEnvironment, AssistPayload } from './types';

function readJsonBody(body: string) {
    try {
        return JSON.parse(body) as AssistPayload;
    } catch {
        return {};
    }
}

function readRequestBody(request: IncomingMessage) {
    return new Promise<string>((resolve) => {
        const chunks: Buffer[] = [];
        request.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
        request.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    });
}

function sendJson(response: ServerResponse, body: unknown) {
    response.statusCode = 200;
    response.setHeader('Content-Type', 'application/json');
    response.end(JSON.stringify(body));
}

export function createAssistMiddleware(env: AssistEnvironment) {
    return async (request: IncomingMessage, response: ServerResponse, next: () => void) => {
        if (request.method !== 'POST') {
            next();
            return;
        }

        const payload = readJsonBody(await readRequestBody(request));
        const controller = new AbortController();
        request.on('close', () => controller.abort());

        try {
            const result = await runAssist(payload, env, controller.signal);
            sendJson(response, { ok: true, ...result });
        } catch (error) {
            // A failed AI call should not break the local prototype. The UI receives mock data plus the error for debugging.
            sendJson(response, {
                ok: true,
                mode: 'fallback',
                error: error instanceof Error ? error.message : 'Unknown error',
                data: createMockAssistResponse(payload),
            });
        }
    };
}
