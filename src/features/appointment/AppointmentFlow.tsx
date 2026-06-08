import { useState } from 'react';
import { Button } from '../../components/Button';
import { Notice } from '../../components/Notice';
import { Panel } from '../../components/Panel';
import { sampleAppointmentResult, sampleDoctorNote } from '../../data/demoData';
import { isAppointmentSummaryResult, requestAssist } from '../../lib/assistClient';
import type { AppointmentSummaryResult } from '../../types/assist';
import type { DiaryEntry } from '../../types/diary';
import type { Language } from '../../types/journey';

type AppointmentFlowProps = {
    language: Language;
    onSaveEntry: (entry: Omit<DiaryEntry, 'id' | 'date'>) => void;
    onStatus: (message: string) => void;
};

export function AppointmentFlow({ language, onSaveEntry, onStatus }: AppointmentFlowProps) {
    const [notes, setNotes] = useState(sampleDoctorNote);
    const [result, setResult] = useState<AppointmentSummaryResult>(sampleAppointmentResult);
    const [isLoading, setIsLoading] = useState(false);

    async function summarizeAppointment() {
        setIsLoading(true);
        try {
            const response = await requestAssist({ mode: 'appointment_summary', language, text: notes });
            if (isAppointmentSummaryResult(response)) {
                setResult(response);
                onStatus('Appointment report generated.');
            }
        } finally {
            setIsLoading(false);
        }
    }

    function saveReport() {
        onSaveEntry({
            type: 'Appointment report',
            title: 'Appointment report',
            summary: result.plainLanguageExplanation,
            details: [...result.keyInformation, ...result.aftercareActions, result.urgentHelpWarning].join('\n'),
            shareText: `${result.transcript}\n\n${result.aftercareActions.join('\n')}`,
        });
    }

    return (
        <div className="space-y-4">
            <Panel eyebrow="During appointment" title="Capture clinician instructions">
                <div className="space-y-4">
                    <Notice>
                        In the current MVP, appointment audio is represented by notes or pasted transcript text. Real recording can be added behind the same assist API later.
                    </Notice>
                    <label className="block text-sm font-semibold text-slate-800">
                        Clinician notes or transcript
                        <textarea
                            className="mt-2 min-h-36 w-full rounded-2xl border border-slate-300 px-3 py-3 text-base leading-6 focus:border-[#005eb8] focus:outline-none focus:ring-4 focus:ring-sky-100"
                            value={notes}
                            onChange={(event) => setNotes(event.target.value)}
                        />
                    </label>
                    <div className="grid gap-2">
                        <Button className="w-full" disabled={isLoading} onClick={() => setNotes(sampleDoctorNote)}>Use demo note</Button>
                        <Button className="w-full" disabled={isLoading} onClick={summarizeAppointment} variant="primary">Generate report</Button>
                        <Button className="w-full" onClick={saveReport}>Save to diary</Button>
                    </div>
                </div>
            </Panel>

            <Panel eyebrow="Report" title="Plain-language output">
                <div className="space-y-4 text-sm leading-6">
                    <p className="font-semibold text-slate-950">{result.plainLanguageExplanation}</p>
                    <div>
                        <h3 className="font-bold text-slate-950">Key information</h3>
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-700">
                            {result.keyInformation.map((item) => <li key={item}>{item}</li>)}
                        </ul>
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-950">Aftercare actions</h3>
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-700">
                            {result.aftercareActions.map((item) => <li key={item}>{item}</li>)}
                        </ul>
                    </div>
                    <Notice tone="warning" title="Urgent help">
                        {result.urgentHelpWarning}
                    </Notice>
                </div>
            </Panel>
        </div>
    );
}
