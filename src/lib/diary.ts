import type { DiaryEntry, DiaryEntryType } from '../types/diary';

export function formatDate() {
    return new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export function createDiaryEntry(input: Omit<DiaryEntry, 'id' | 'date'> & { type: DiaryEntryType }): DiaryEntry {
    return {
        id: `${input.type.toLowerCase().replace(/\s+/g, '-')}-${crypto.randomUUID()}`,
        date: formatDate(),
        ...input,
    };
}

export function formatDiaryExport(entries: DiaryEntry[]) {
    return entries
        .map((entry) => `${entry.date} | ${entry.type}\n${entry.title}\n${entry.summary}\n${entry.details}`)
        .join('\n\n---\n\n');
}
