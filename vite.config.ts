import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

type AssistPayload = {
    mode?: 'translate' | 'care_summary' | 'appointment_summary' | 'simplify' | 'aftercare' | 'transcribe';
    language?: string;
    text?: string;
    answers?: Record<string, string | number | boolean>;
    note?: string;
    imageDataUrl?: string;
    imageName?: string;
    audioDataUrl?: string;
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
            imageContext: payload.imageDataUrl ? 'A photo was included as supporting context. This tool does not diagnose from images.' : '',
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
            englishForNHSStaff: payload.note || text,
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

    if (payload.mode === 'transcribe') {
        return {
            mode: 'transcribe',
            transcript: payload.language === '中文'
                ? '我头皮有一块地方一直痒，有红斑，很多年了。'
                : 'I have had a red itchy patch on my scalp for several years.',
        };
    }

    return {
        mode: 'simplify',
        plainLanguageExplanation: 'Simplified plain-language output is available in the fallback mode.',
        keyInformation: ['Use medicated shampoo', 'Twice a week', 'Continue for six weeks'],
    };
}

function extractResponseText(data: unknown): string {
    const response = data as { output_text?: string; output?: Array<{ content?: Array<{ text?: string; type?: string; }>; }>; };

    if (typeof response.output_text === 'string') {
        return response.output_text;
    }

    const text = response.output
        ?.flatMap((item) => item.content ?? [])
        .map((content) => content.text)
        .filter((item): item is string => typeof item === 'string')
        .join('\n');

    return text || '';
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

async function transcribeAudio(payload: AssistPayload, apiKey: string, transcriptionModel: string) {
    if (!payload.audioDataUrl) {
        return createAssistResponse(payload);
    }

    const form = new FormData();
    form.append('model', transcriptionModel);
    form.append('file', dataUrlToBlob(payload.audioDataUrl), 'symptom-voice.webm');

    const transcription = await fetch('https://api.openai.com/v1/audio/transcriptions', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${apiKey}`,
        },
        body: form,
    });

    if (!transcription.ok) {
        throw new Error(await transcription.text());
    }

    const data = (await transcription.json()) as { text?: string; };
    return {
        mode: 'transcribe',
        transcript: data.text || '',
    };
}

function createPrompt(payload: AssistPayload, fallbackData: unknown) {
    const mode = payload.mode || 'simplify';
    const selectedLanguage = payload.language || 'English';

    const fieldsByMode: Record<string, string> = {
        translate: 'originalText, englishText, translatedText, plainLanguageExplanation, imageContext',
        care_summary: 'summary, suggestedNextStep, whyThisMayHelp, safetyNote, englishForNHSStaff, shareableSummary',
        appointment_summary: 'transcript, translation, plainLanguageExplanation, keyInformation, aftercareActions, urgentHelpWarning',
        aftercare: 'summary, medicationSchedule, reminders, shareableSummary',
        simplify: 'plainLanguageExplanation, keyInformation',
    };

    const modeInstructions: Record<string, string> = {
        translate: [
            'Translate the user description into clear English for NHS staff.',
            'Also provide a translated version in the selected user language when useful.',
            'If an image is included, describe only observable non-diagnostic context that may help the user explain the issue.',
            'Do not infer a condition, risk level, or diagnosis from the image.',
        ].join(' '),
        care_summary: [
            'Create an accessibility-focused care summary, not a diagnosis.',
            'Use the original concern and any English translation already provided.',
            'Suggest a cautious next step from Pharmacy, GP, NHS 111, or Emergency 999 based only on the user answers.',
            'Include a clear safety note and avoid risk scores or clinical certainty.',
        ].join(' '),
        appointment_summary: [
            'Summarise what the doctor said in plain language.',
            'Extract treatment or medication instructions, follow-up actions, questions to ask, and when to seek urgent help.',
            'Translate into the selected user language where helpful.',
        ].join(' '),
        aftercare: [
            'Create a practical aftercare plan in simple language.',
            'Include medication schedule wording, reminders, and a shareable family or GP summary.',
            'Do not prescribe new medication or add clinical claims.',
        ].join(' '),
        simplify: 'Explain the supplied healthcare text in simple plain language and extract key information.',
    };

    return [
        'You are powering an NHS Access Companion prototype.',
        'Product role: an accessibility layer before, during, and after NHS care.',
        'Hard safety rule: this is not a diagnosis tool. Do not diagnose, prescribe, triage with clinical certainty, or claim clinical accuracy.',
        'Emergency rule: if user-provided information suggests a life-threatening emergency, advise calling 999 immediately.',
        'Image rule: photos are only supporting context to help the user explain their concern. Do not identify a condition from an image.',
        `Mode: ${mode}. Selected user language: ${selectedLanguage}.`,
        `Return only one JSON object with these fields when applicable: ${fieldsByMode[mode] || fieldsByMode.simplify}.`,
        `Mode instructions: ${modeInstructions[mode] || modeInstructions.simplify}`,
        'Use simple, high-contrast, plain language suitable for digitally excluded NHS users.',
        'Keep answers concise enough for a mobile screen.',
        `User text: ${payload.text || ''}`,
        `Known English translation or note: ${payload.note || ''}`,
        `Image filename if present: ${payload.imageName || ''}`,
        `Answers: ${JSON.stringify(payload.answers || {})}`,
        `Fallback shape example: ${JSON.stringify(fallbackData)}`,
    ].join('\n');
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');

    return {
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
                    const apiKey = env.OPENAI_API_KEY || process.env.OPENAI_API_KEY;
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
                        if (body.mode === 'transcribe') {
                            const data = await transcribeAudio(
                                body,
                                apiKey,
                                env.OPENAI_TRANSCRIPTION_MODEL || process.env.OPENAI_TRANSCRIPTION_MODEL || 'gpt-4o-mini-transcribe',
                            );
                            response.statusCode = 200;
                            response.setHeader('Content-Type', 'application/json');
                            response.end(JSON.stringify({ ok: true, mode: 'openai', data }));
                            return;
                        }

                        const content: Array<{ type: 'input_text'; text: string; } | { type: 'input_image'; image_url: string; detail: 'low'; }> = [
                            {
                                type: 'input_text',
                                text: createPrompt(body, fallbackData),
                            },
                        ];

                        if (body.imageDataUrl) {
                            content.push({
                                type: 'input_image',
                                image_url: body.imageDataUrl,
                                detail: 'low',
                            });
                        }

                        const completion = await fetch('https://api.openai.com/v1/responses', {
                            method: 'POST',
                            signal: controller.signal,
                            headers: {
                                Authorization: `Bearer ${apiKey}`,
                                'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({
                                model: env.OPENAI_RESPONSES_MODEL || process.env.OPENAI_RESPONSES_MODEL || 'gpt-4o-mini',
                                input: [
                                    {
                                        role: 'system',
                                        content: 'Return only valid JSON. Support NHS access, translation, transcription summaries, and aftercare. Never diagnose.',
                                    },
                                    {
                                        role: 'user',
                                        content,
                                    },
                                ],
                            }),
                        });

                        const rawJson = await completion.json();
                        if (!completion.ok) {
                            throw new Error(JSON.stringify(rawJson));
                        }

                        const parsed = parseJsonObject(extractResponseText(rawJson));
                        const data = { ...fallbackData, ...parsed };

                        response.statusCode = 200;
                        response.setHeader('Content-Type', 'application/json');
                        response.end(
                            JSON.stringify({
                                ok: true,
                                mode: 'openai',
                                data,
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
    };
});
