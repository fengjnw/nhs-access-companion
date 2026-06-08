import { useState } from 'react';
import { Button } from '../../components/Button';
import { Notice } from '../../components/Notice';
import { Panel } from '../../components/Panel';
import { sampleSymptom } from '../../data/demoData';
import { isCareSummaryResult, isTranslateResult, requestAssist } from '../../lib/assistClient';
import type { CareSummaryResult, TranslateResult } from '../../types/assist';
import type { DiaryEntry } from '../../types/diary';
import type { Language } from '../../types/journey';

type UnwellFlowProps = {
    language: Language;
    onSaveEntry: (entry: Omit<DiaryEntry, 'id' | 'date'>) => void;
    onStatus: (message: string) => void;
};

export function UnwellFlow({ language, onSaveEntry, onStatus }: UnwellFlowProps) {
    const [symptomText, setSymptomText] = useState(sampleSymptom);
    const [duration, setDuration] = useState('Months or years');
    const [discomfort, setDiscomfort] = useState(3);
    const [urgent, setUrgent] = useState('No');
    const [isLoading, setIsLoading] = useState(false);
    const [translation, setTranslation] = useState<TranslateResult | null>(null);
    const [summary, setSummary] = useState<CareSummaryResult | null>(null);

    async function translateConcern() {
        setIsLoading(true);
        try {
            const result = await requestAssist({ mode: 'translate', language, text: symptomText });
            if (isTranslateResult(result)) {
                setTranslation(result);
                onStatus('English summary prepared.');
            }
        } finally {
            setIsLoading(false);
        }
    }

    async function createSummary() {
        setIsLoading(true);
        try {
            const result = await requestAssist({
                mode: 'care_summary',
                language,
                text: symptomText,
                note: translation?.englishText,
                answers: { duration, discomfort, urgent },
            });
            if (isCareSummaryResult(result)) {
                setSummary(result);
                onStatus('Care summary prepared.');
            }
        } finally {
            setIsLoading(false);
        }
    }

    function saveSummary() {
        if (!summary) return;
        onSaveEntry({
            type: 'Symptom summary',
            title: 'Care access summary',
            summary: summary.summary,
            details: `${summary.englishForNHSStaff}\n\n${summary.suggestedNextStep}\n\n${summary.safetyNote}`,
            shareText: summary.shareableSummary,
        });
    }

    return (
        <div className="space-y-4">
            <Panel eyebrow="Before care" title="Prepare a clear explanation">
                <div className="space-y-4">
                    <Notice tone="warning" title="Safety boundary">
                        This prototype supports communication only. It does not diagnose. For a life-threatening emergency, call 999.
                    </Notice>

                    <label className="block text-sm font-semibold text-slate-800">
                        What is happening?
                        <textarea
                            className="mt-2 min-h-32 w-full rounded-2xl border border-slate-300 px-3 py-3 text-base leading-6 focus:border-[#005eb8] focus:outline-none focus:ring-4 focus:ring-sky-100"
                            value={symptomText}
                            onChange={(event) => setSymptomText(event.target.value)}
                        />
                    </label>

                    <div className="grid gap-3">
                        <label className="text-sm font-semibold text-slate-800">
                            Duration
                            <select className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-3" value={duration} onChange={(event) => setDuration(event.target.value)}>
                                <option>Today</option>
                                <option>Several days</option>
                                <option>Weeks</option>
                                <option>Months or years</option>
                            </select>
                        </label>
                        <label className="text-sm font-semibold text-slate-800">
                            Discomfort: {discomfort}
                            <input className="mt-4 w-full accent-[#005eb8]" max="5" min="1" type="range" value={discomfort} onChange={(event) => setDiscomfort(Number(event.target.value))} />
                        </label>
                        <label className="text-sm font-semibold text-slate-800">
                            Emergency symptoms?
                            <select className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-3" value={urgent} onChange={(event) => setUrgent(event.target.value)}>
                                <option>No</option>
                                <option>Yes</option>
                            </select>
                        </label>
                    </div>

                    <div className="grid gap-2">
                        <Button className="w-full" disabled={isLoading} onClick={() => setSymptomText(sampleSymptom)}>Use demo text</Button>
                        <Button className="w-full" disabled={isLoading} onClick={translateConcern}>Prepare English</Button>
                        <Button className="w-full" disabled={isLoading} onClick={createSummary} variant="primary">Create care summary</Button>
                    </div>
                </div>
            </Panel>

            <div className="space-y-4">
                <Panel eyebrow="NHS staff" title="English version">
                    {translation ? (
                        <div className="space-y-3 text-sm leading-6 text-slate-700">
                            <p className="font-semibold text-slate-950">{translation.englishText}</p>
                            <p>{translation.plainLanguageExplanation}</p>
                        </div>
                    ) : (
                        <p className="text-sm leading-6 text-slate-600">Prepare an English version to help staff quickly understand the concern.</p>
                    )}
                </Panel>

                <Panel
                    eyebrow="Shareable"
                    title="Care summary"
                    actions={summary && <Button className="w-full" onClick={saveSummary} variant="primary">Save to diary</Button>}
                >
                    {summary ? (
                        <div className="space-y-3 text-sm leading-6">
                            <p className="font-semibold text-slate-950">{summary.summary}</p>
                            <p>{summary.suggestedNextStep}</p>
                            <p className="text-slate-600">{summary.safetyNote}</p>
                        </div>
                    ) : (
                        <p className="text-sm leading-6 text-slate-600">Create a cautious summary after entering the concern and answers.</p>
                    )}
                </Panel>
            </div>
        </div>
    );
}
