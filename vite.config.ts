import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

type AssistPayload = {
    mode?: 'translate' | 'care_summary' | 'appointment_summary' | 'simplify' | 'aftercare';
    language?: string;
    text?: string;
    answers?: Record<string, string | number | boolean>;
    note?: string;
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
    const text = payload.text?.trim() || 'No free text provided.';

    if (payload.mode === 'translate') {
        return {
            mode: 'translate',
            originalText: text,
            englishText: payload.language === '中文'
                ? 'I have had a red itchy patch on my scalp for several years. It sometimes becomes worse when I am hot or sweating.'
                : text,
            translatedText: payload.language === '中文'
                ? '我有一块头皮发红发痒的地方，已经很多年了。天气热或出汗时会更严重。'
                : text,
            plainLanguageExplanation: 'This helps NHS staff see the issue in English and helps the user understand it in their chosen language.',
        };
    }

    if (payload.mode === 'care_summary') {
        const discomfort = Number(payload.answers?.discomfort ?? 3);
        const urgent = String(payload.answers?.urgent ?? 'No') === 'Yes';
        const suggestedNextStep = urgent ? 'Emergency 999' : discomfort >= 4 ? 'NHS 111' : 'GP';
        return {
            mode: 'care_summary',
            summary: `Concern: ${text}`,
            suggestedNextStep: urgent
                ? 'If this feels life-threatening or suddenly severe, call 999 now.'
                : suggestedNextStep === 'NHS 111'
                    ? 'This may be suitable for NHS 111 urgent advice.'
                    : 'This may be suitable for GP advice or an appointment.',
            whyThisMayHelp: 'It gives NHS staff a short plain-language summary and helps the person explain the issue clearly.',
            safetyNote: 'This tool cannot diagnose you. If symptoms worsen or you feel seriously unwell, use NHS 111 or call 999 in an emergency.',
            englishForNHSStaff: text,
            shareableSummary: `${text}\n\nSuggested next step: ${suggestedNextStep}`,
        };
    }

    if (payload.mode === 'appointment_summary') {
        return {
            mode: 'appointment_summary',
            transcript: text,
            translation: text,
            plainLanguageExplanation: 'The doctor is recommending a treatment plan and follow-up advice.',
            keyInformation: ['Use medicated shampoo', 'Twice a week', 'Continue for six weeks', 'Seek help if symptoms get worse'],
            aftercareActions: ['Follow the shampoo schedule', 'Return if symptoms worsen', 'Keep a note of side effects or missed doses'],
            urgentHelpWarning: 'If you develop breathing problems, heavy bleeding, sudden weakness, or severe worsening, seek urgent help.',
        };
    }

    if (payload.mode === 'aftercare') {
        return {
            mode: 'aftercare',
            summary: 'Medication plan and aftercare support are ready.',
            medicationSchedule: 'Use twice weekly. Tuesday and Friday. For six weeks.',
            reminders: ['Set a reminder before each dose', 'Keep the diary entry for future appointments', 'Share the plan with a carer if needed'],
            shareableSummary: 'Medication: Ketoconazole shampoo\nInstruction: Use twice weekly\nTime: Tuesday and Friday\nDuration: For six weeks',
        };
    }

    return {
        mode: 'simplify',
        plainLanguageExplanation: 'Simplified plain-language output is available in the fallback mode.',
        keyInformation: ['Use medicated shampoo', 'Twice a week', 'Continue for six weeks'],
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
                    const fallbackData = createAssistResponse(body);

                    if (!apiKey) {
                        response.statusCode = 200;
                        response.setHeader('Content-Type', 'application/json');
                        response.end(JSON.stringify({ ok: true, mode: 'placeholder', data: fallbackData }));
                        return;
                    }

                    const controller = new AbortController();
                    request.on('close', () => controller.abort());

                    try {
                        // Replace this call with a proper prompt and response parser once the final prompt contract is locked.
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
                                        content: 'You support NHS access guidance. Do not diagnose. Return short, plain-language help as JSON.',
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
                                data: fallbackData,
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
                                data: fallbackData,
                            }),
                        );
                    }
                });
            },
        },
    ],
});