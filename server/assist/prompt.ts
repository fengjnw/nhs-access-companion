import type { AssistPayload } from './types';

export function createAssistPrompt(payload: AssistPayload, fallbackData: unknown) {
    const mode = payload.mode || 'translate';
    const selectedLanguage = payload.language || 'English';

    const fieldsByMode: Record<string, string> = {
        translate: 'originalText, englishText, translatedText, plainLanguageExplanation, imageContext',
        care_summary: 'summary, suggestedNextStep, whyThisMayHelp, safetyNote, englishForNHSStaff, shareableSummary',
        appointment_summary: 'transcript, translation, plainLanguageExplanation, keyInformation, aftercareActions, urgentHelpWarning',
        aftercare: 'summary, medicationSchedule, reminders, shareableSummary',
        transcribe: 'transcript',
    };

    return [
        'You are powering an NHS Access Companion prototype.',
        'Product role: an accessibility layer before, during, and after NHS care.',
        'Hard safety rule: this is not a diagnosis tool. Do not diagnose, prescribe, or claim clinical certainty.',
        'Emergency rule: if the user describes a life-threatening emergency, advise calling 999 immediately.',
        'Image rule: images are supporting context only. Do not identify a condition from an image.',
        `Mode: ${mode}. Selected user language: ${selectedLanguage}.`,
        `Return only one JSON object with these fields when applicable: ${fieldsByMode[mode] || fieldsByMode.translate}.`,
        'Use simple plain language suitable for digitally excluded NHS users.',
        'Keep answers concise enough for a mobile screen.',
        `User text: ${payload.text || ''}`,
        `Known English translation or note: ${payload.note || ''}`,
        `Image filename if present: ${payload.imageName || ''}`,
        `Answers: ${JSON.stringify(payload.answers || {})}`,
        `Fallback shape example: ${JSON.stringify(fallbackData)}`,
    ].join('\n');
}
