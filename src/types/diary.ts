export type DiaryEntryType = 'Symptom summary' | 'Appointment report' | 'Medication plan' | 'Aftercare note';

export type DiaryEntry = {
    id: string;
    date: string;
    type: DiaryEntryType;
    title: string;
    summary: string;
    details: string;
    shareText: string;
};
