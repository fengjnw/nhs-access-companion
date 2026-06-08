import type { AftercareResult, AppointmentSummaryResult } from '../types/assist';
import type { DiaryEntry } from '../types/diary';

export const sampleSymptom = '我头皮有一块地方一直痒，有红斑，很多年了。天热或者出汗的时候会更严重。';

export const sampleDoctorNote =
    'You may need to use this medicated shampoo twice a week for six weeks. If it becomes painful, starts bleeding, or spreads quickly, please contact us or use NHS 111.';

export const sampleAppointmentResult: AppointmentSummaryResult = {
    transcript: sampleDoctorNote,
    translation: '您可能需要每周使用两次药用洗发水，持续六周。如果该部位疼痛、出血或迅速扩散，请联系我们或使用 NHS 111。',
    plainLanguageExplanation: 'The clinician gave a treatment plan to try at home and explained when to seek more help.',
    keyInformation: ['Use medicated shampoo', 'Twice a week', 'Continue for six weeks', 'Ask for help if symptoms get worse'],
    aftercareActions: ['Use the shampoo every Tuesday and Friday', 'Keep notes for a future appointment', 'Book follow-up if there is no improvement after six weeks'],
    urgentHelpWarning: 'If you feel seriously unwell, have trouble breathing, heavy bleeding, or sudden severe worsening, seek urgent help.',
};

export const sampleAftercareResult: AftercareResult = {
    summary: 'Medication plan and aftercare support are ready.',
    medicationSchedule: 'Ketoconazole shampoo. Use twice weekly on Tuesday and Friday for six weeks.',
    reminders: ['Tuesday evening: use shampoo', 'Friday evening: use shampoo', 'Review symptoms after six weeks'],
    shareableSummary: 'Medication: Ketoconazole shampoo\nInstruction: Use twice weekly\nTime: Tuesday and Friday\nDuration: For six weeks\nFollow-up: Ask GP or NHS 111 if symptoms get worse.',
};

export const seedDiaryEntries: DiaryEntry[] = [
    {
        id: 'seed-symptom',
        date: '4 Jun 2026',
        type: 'Symptom summary',
        title: 'Scalp itching summary',
        summary: 'Concern: red itchy patch on scalp for several years, worse with heat or sweating.',
        details: 'English for NHS staff: I have had a red itchy patch on my scalp for several years. It sometimes becomes worse when I am hot or sweating.',
        shareText: 'I have had a red itchy patch on my scalp for several years. It sometimes becomes worse when I am hot or sweating.',
    },
    {
        id: 'seed-appointment',
        date: '4 Jun 2026',
        type: 'Appointment report',
        title: 'GP appointment report',
        summary: sampleAppointmentResult.plainLanguageExplanation,
        details: sampleAppointmentResult.aftercareActions.join('\n'),
        shareText: sampleAppointmentResult.transcript,
    },
    {
        id: 'seed-medication',
        date: '4 Jun 2026',
        type: 'Medication plan',
        title: 'Ketoconazole shampoo plan',
        summary: sampleAftercareResult.medicationSchedule,
        details: sampleAftercareResult.shareableSummary,
        shareText: sampleAftercareResult.shareableSummary,
    },
];
