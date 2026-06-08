import { useMemo, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { Button } from '../components/Button';
import { Notice } from '../components/Notice';
import { Panel } from '../components/Panel';
import { journeyCopy } from '../data/copy';
import { seedDiaryEntries } from '../data/demoData';
import { AftercareFlow } from '../features/aftercare/AftercareFlow';
import { AppointmentFlow } from '../features/appointment/AppointmentFlow';
import { HealthDiary } from '../features/diary/HealthDiary';
import { LanguageSelector } from '../features/language/LanguageSelector';
import { UnwellFlow } from '../features/unwell/UnwellFlow';
import { createDiaryEntry } from '../lib/diary';
import type { DiaryEntry } from '../types/diary';
import type { Journey, Language } from '../types/journey';

const journeys: Journey[] = ['before-care', 'during-appointment', 'after-care'];

export default function App() {
    const [journey, setJourney] = useState<Journey>('before-care');
    const [language, setLanguage] = useState<Language>('English');
    const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>(seedDiaryEntries);
    const [status, setStatus] = useState('Prototype ready.');

    const selectedCopy = journeyCopy[journey];

    function saveDiaryEntry(entry: Omit<DiaryEntry, 'id' | 'date'>) {
        setDiaryEntries((current) => [createDiaryEntry(entry), ...current]);
        setStatus('Saved to local health diary.');
    }

    const sidebar = useMemo(() => (
        <div className="space-y-4">
            <Panel title="Journey">
                <div className="space-y-2">
                    {journeys.map((item) => {
                        const copy = journeyCopy[item];
                        const isActive = item === journey;
                        return (
                            <button
                                key={item}
                                className={`w-full rounded-md border px-3 py-3 text-left transition focus:outline-none focus:ring-4 focus:ring-sky-100 ${
                                    isActive
                                        ? 'border-[#005eb8] bg-[#005eb8] text-white'
                                        : 'border-slate-200 bg-white text-slate-800 hover:border-[#005eb8]'
                                }`}
                                type="button"
                                onClick={() => setJourney(item)}
                            >
                                <span className="block text-xs font-bold uppercase tracking-[0.14em]">{copy.eyebrow}</span>
                                <span className="mt-1 block text-sm font-semibold">{copy.title}</span>
                            </button>
                        );
                    })}
                </div>
            </Panel>

            <Panel title="Language">
                <LanguageSelector language={language} onChange={setLanguage} />
            </Panel>

            <Notice tone="warning" title="Clinical safety">
                This project is a communication aid. It must not be used as a diagnostic or emergency triage system.
            </Notice>
        </div>
    ), [journey, language]);

    return (
        <AppShell sidebar={sidebar}>
            <section className="rounded-lg bg-[#003087] px-5 py-6 text-white sm:px-6">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-100">{selectedCopy.eyebrow}</p>
                <div className="mt-2 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <h2 className="text-3xl font-bold tracking-normal">{selectedCopy.title}</h2>
                        <p className="mt-3 max-w-3xl text-sm leading-6 text-sky-50">{selectedCopy.description}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {selectedCopy.highlights.map((highlight) => (
                            <span key={highlight} className="rounded-md border border-white/30 px-3 py-2 text-xs font-semibold text-white">
                                {highlight}
                            </span>
                        ))}
                    </div>
                </div>
            </section>

            <Notice tone="success" title="Status">
                {status}
            </Notice>

            {journey === 'before-care' && (
                <UnwellFlow language={language} onSaveEntry={saveDiaryEntry} onStatus={setStatus} />
            )}
            {journey === 'during-appointment' && (
                <AppointmentFlow language={language} onSaveEntry={saveDiaryEntry} onStatus={setStatus} />
            )}
            {journey === 'after-care' && (
                <AftercareFlow language={language} onSaveEntry={saveDiaryEntry} onStatus={setStatus} />
            )}

            <HealthDiary entries={diaryEntries} onStatus={setStatus} />

            <div className="flex justify-end">
                <Button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to top</Button>
            </div>
        </AppShell>
    );
}
