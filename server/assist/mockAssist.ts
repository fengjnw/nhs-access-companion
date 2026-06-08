import type { AssistPayload } from './types';

// Mock responses keep the project demoable for teammates who do not have an OpenAI key.
export function createMockAssistResponse(payload: AssistPayload) {
    const text = payload.text?.trim() || 'No free text provided.';

    if (payload.mode === 'translate') {
        return {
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
        const route = urgent ? 'Emergency 999' : discomfort >= 4 ? 'NHS 111' : 'GP or pharmacy';
        const nextStep = urgent
            ? 'If this feels life-threatening or suddenly severe, call 999 now.'
            : `This may be suitable for ${route} advice.`;

        return {
            summary: `Concern: ${payload.note || text}`,
            suggestedNextStep: `${nextStep} Route: ${route}.`,
            whyThisMayHelp: 'It gives NHS staff a short plain-language summary and helps the person explain the issue clearly.',
            safetyNote: 'This tool cannot diagnose you. If symptoms worsen or you feel seriously unwell, use NHS 111 or call 999 in an emergency.',
            englishForNHSStaff: payload.note || text,
            shareableSummary: `${payload.note || text}\n\nSuggested next step: ${nextStep}`,
        };
    }

    if (payload.mode === 'appointment_summary') {
        return {
            transcript: text,
            translation: payload.language === '中文'
                ? '医生给出了一个治疗计划，并说明何时需要再次寻求帮助。'
                : text,
            plainLanguageExplanation: 'The clinician is recommending a treatment plan and follow-up advice.',
            keyInformation: ['Use medicated shampoo', 'Twice a week', 'Continue for six weeks', 'Seek help if symptoms get worse'],
            aftercareActions: ['Follow the treatment schedule', 'Return if symptoms worsen', 'Keep a note of side effects or missed doses'],
            urgentHelpWarning: 'If you develop breathing problems, heavy bleeding, sudden weakness, or severe worsening, seek urgent help.',
        };
    }

    if (payload.mode === 'aftercare') {
        return {
            summary: 'Medication plan and aftercare support are ready.',
            medicationSchedule: text,
            reminders: ['Set a reminder before each dose', 'Keep the diary entry for future appointments', 'Share the plan with a carer if needed'],
            shareableSummary: `Aftercare plan:\n${text}\n\nAsk GP or NHS 111 if symptoms get worse.`,
        };
    }

    if (payload.mode === 'transcribe') {
        return {
            transcript: payload.language === '中文'
                ? '我头皮有一块地方一直痒，有红斑，很多年了。'
                : 'I have had a red itchy patch on my scalp for several years.',
        };
    }

    return {
        plainLanguageExplanation: 'Simplified plain-language output is available in fallback mode.',
        keyInformation: ['Use medicated shampoo', 'Twice a week', 'Continue for six weeks'],
    };
}
