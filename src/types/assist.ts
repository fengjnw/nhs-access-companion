import type { Language } from './journey';

export type AssistMode = 'translate' | 'care_summary' | 'appointment_summary' | 'aftercare' | 'transcribe';

export type AssistPayload = {
    mode: AssistMode;
    language: Language;
    text?: string;
    note?: string;
    answers?: Record<string, string | number | boolean>;
    imageDataUrl?: string;
    imageName?: string;
    audioDataUrl?: string;
};

export type TranslateResult = {
    originalText: string;
    englishText: string;
    translatedText: string;
    plainLanguageExplanation: string;
    imageContext?: string;
};

export type CareSummaryResult = {
    summary: string;
    suggestedNextStep: string;
    whyThisMayHelp: string;
    safetyNote: string;
    englishForNHSStaff: string;
    shareableSummary: string;
};

export type AppointmentSummaryResult = {
    transcript: string;
    translation: string;
    plainLanguageExplanation: string;
    keyInformation: string[];
    aftercareActions: string[];
    urgentHelpWarning: string;
};

export type AftercareResult = {
    summary: string;
    medicationSchedule: string;
    reminders: string[];
    shareableSummary: string;
};

export type TranscribeResult = {
    transcript: string;
};

export type AssistResult =
    | TranslateResult
    | CareSummaryResult
    | AppointmentSummaryResult
    | AftercareResult
    | TranscribeResult;
