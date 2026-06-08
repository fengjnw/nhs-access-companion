import { useState } from 'react';
import { Button } from '../../components/Button';
import { Panel } from '../../components/Panel';
import { sampleAftercareResult } from '../../data/demoData';
import { isAftercareResult, requestAssist } from '../../lib/assistClient';
import type { AftercareResult } from '../../types/assist';
import type { DiaryEntry } from '../../types/diary';
import type { Language } from '../../types/journey';

type AftercareFlowProps = {
    language: Language;
    onSaveEntry: (entry: Omit<DiaryEntry, 'id' | 'date'>) => void;
    onStatus: (message: string) => void;
};

export function AftercareFlow({ language, onSaveEntry, onStatus }: AftercareFlowProps) {
    const [instruction, setInstruction] = useState('Ketoconazole shampoo. Use twice weekly on Tuesday and Friday for six weeks.');
    const [result, setResult] = useState<AftercareResult>(sampleAftercareResult);
    const [isLoading, setIsLoading] = useState(false);

    async function prepareAftercare() {
        setIsLoading(true);
        try {
            const response = await requestAssist({ mode: 'aftercare', language, text: instruction });
            if (isAftercareResult(response)) {
                setResult(response);
                onStatus('Aftercare plan prepared.');
            }
        } finally {
            setIsLoading(false);
        }
    }

    function savePlan() {
        onSaveEntry({
            type: 'Medication plan',
            title: 'Medication and aftercare plan',
            summary: result.medicationSchedule,
            details: result.reminders.join('\n'),
            shareText: result.shareableSummary,
        });
    }

    return (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
            <Panel eyebrow="After care" title="Turn instructions into a plan">
                <div className="space-y-4">
                    <label className="block text-sm font-semibold text-slate-800">
                        Medication, treatment, or follow-up instruction
                        <textarea
                            className="mt-2 min-h-36 w-full rounded-md border border-slate-300 px-3 py-3 text-base leading-6 focus:border-[#005eb8] focus:outline-none focus:ring-4 focus:ring-sky-100"
                            value={instruction}
                            onChange={(event) => setInstruction(event.target.value)}
                        />
                    </label>
                    <div className="flex flex-wrap gap-3">
                        <Button disabled={isLoading} onClick={prepareAftercare} variant="primary">Prepare plan</Button>
                        <Button onClick={savePlan}>Save to diary</Button>
                    </div>
                </div>
            </Panel>

            <Panel eyebrow="Plan" title="Medication and reminders">
                <div className="space-y-4 text-sm leading-6">
                    <p className="font-semibold text-slate-950">{result.medicationSchedule}</p>
                    <ul className="list-disc space-y-1 pl-5 text-slate-700">
                        {result.reminders.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                    <pre className="whitespace-pre-wrap rounded-md bg-slate-100 p-3 text-xs leading-5 text-slate-700">{result.shareableSummary}</pre>
                </div>
            </Panel>
        </div>
    );
}
