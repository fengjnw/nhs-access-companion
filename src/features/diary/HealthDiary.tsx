import { Button } from '../../components/Button';
import { Panel } from '../../components/Panel';
import { formatDiaryExport } from '../../lib/diary';
import type { DiaryEntry } from '../../types/diary';

type HealthDiaryProps = {
    entries: DiaryEntry[];
    onStatus: (message: string) => void;
};

export function HealthDiary({ entries, onStatus }: HealthDiaryProps) {
    async function copyDiary() {
        await navigator.clipboard.writeText(formatDiaryExport(entries));
        onStatus('Diary copied to clipboard.');
    }

    function downloadDiary() {
        const blob = new Blob([formatDiaryExport(entries)], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'nhs-access-diary.txt';
        link.click();
        URL.revokeObjectURL(url);
        onStatus('Diary download started.');
    }

    return (
        <Panel
            eyebrow="Local diary"
            title="Health diary"
            actions={(
                <>
                    <Button onClick={copyDiary}>Copy</Button>
                    <Button onClick={downloadDiary}>Download</Button>
                </>
            )}
        >
            <div className="space-y-3">
                <p className="text-sm leading-6 text-slate-600">
                    Diary entries are stored only in React state in this MVP. This keeps the demo privacy-conscious and easy to reset.
                </p>
                {entries.map((entry) => (
                    <article key={entry.id} className="rounded-md border border-slate-200 bg-slate-50 p-4">
                        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                            <h3 className="font-bold text-slate-950">{entry.title}</h3>
                            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">{entry.type}</span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">{entry.date}</p>
                        <p className="mt-3 text-sm leading-6 text-slate-700">{entry.summary}</p>
                    </article>
                ))}
            </div>
        </Panel>
    );
}
