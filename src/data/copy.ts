import type { Journey } from '../types/journey';

export type JourneyCopy = {
    eyebrow: string;
    title: string;
    description: string;
    highlights: string[];
};

export const productPrinciples = [
    'Accessibility layer, not diagnosis',
    'Works with or without an AI key',
    'Keeps demo data in local app state',
    'Designed around before, during, and after care',
];

export const journeyCopy: Record<Journey, JourneyCopy> = {
    'before-care': {
        eyebrow: 'Before care',
        title: 'Describe the problem clearly',
        description: 'Help people explain symptoms in their own language, then prepare a concise English summary for NHS staff.',
        highlights: ['Text or voice input', 'Plain English summary', 'Cautious next-step wording'],
    },
    'during-appointment': {
        eyebrow: 'During appointment',
        title: 'Understand what was said',
        description: 'Capture clinician instructions, translate key points, and turn the appointment into a practical report.',
        highlights: ['Transcript-friendly notes', 'Translation', 'Key information extraction'],
    },
    'after-care': {
        eyebrow: 'After care',
        title: 'Keep the plan usable',
        description: 'Save medication instructions, reminders, and shareable summaries for family, carers, or future appointments.',
        highlights: ['Medication schedule', 'Follow-up reminders', 'Health diary'],
    },
};
