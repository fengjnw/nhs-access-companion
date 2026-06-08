export type AssistMode = 'translate' | 'care_summary' | 'appointment_summary' | 'aftercare' | 'transcribe';

export type AssistPayload = {
    mode?: AssistMode;
    language?: string;
    text?: string;
    answers?: Record<string, string | number | boolean>;
    note?: string;
    imageDataUrl?: string;
    imageName?: string;
    audioDataUrl?: string;
};

export type AssistEnvironment = {
    apiKey?: string;
    responsesModel: string;
    transcriptionModel: string;
};
