import { useState } from 'react';
import { AppShell } from '../components/AppShell';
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

    return (
        <AppShell>
            <div className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 px-4 pb-3 pt-2 backdrop-blur">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-[#005eb8]">NHS access</p>
                        <h1 className="text-lg font-bold text-slate-950">Care Companion</h1>
                    </div>
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">MVP</span>
                </div>
                <div className="mt-3">
                    <LanguageSelector language={language} onChange={setLanguage} />
                </div>
            </div>

            <div className="space-y-4 px-4 pb-28 pt-4">
                <section className="rounded-[1.75rem] bg-[#003087] p-5 text-white">
                    <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-sky-100">{selectedCopy.eyebrow}</p>
                    <h2 className="mt-2 text-2xl font-bold tracking-normal">{selectedCopy.title}</h2>
                    <p className="mt-3 text-sm leading-6 text-sky-50">{selectedCopy.description}</p>
                    <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                        {selectedCopy.highlights.map((highlight) => (
                            <span key={highlight} className="shrink-0 rounded-full border border-white/30 px-3 py-1.5 text-xs font-semibold text-white">
                                {highlight}
                            </span>
                        ))}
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

                <Notice tone="warning" title="Clinical safety">
                    This app is a communication aid. It is not a diagnostic or emergency triage system.
                </Notice>
            </div>

            <nav className="sticky bottom-0 z-20 grid grid-cols-3 gap-2 border-t border-slate-200 bg-white/95 px-3 py-3 backdrop-blur">
                {journeys.map((item) => {
                    const copy = journeyCopy[item];
                    const isActive = item === journey;
                    return (
                        <button
                            key={item}
                            className={`rounded-2xl px-2 py-2 text-center text-xs font-bold transition focus:outline-none focus:ring-4 focus:ring-sky-100 ${
                                isActive
                                    ? 'bg-[#005eb8] text-white'
                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                            type="button"
                            onClick={() => setJourney(item)}
                        >
                            <span className="block text-[0.62rem] uppercase tracking-[0.08em]">{copy.eyebrow.split(' ')[0]}</span>
                            <span className="mt-0.5 block leading-4">{copy.title.split(' ').slice(0, 2).join(' ')}</span>
                        </button>
                    );
                })}
            </nav>
        </AppShell>
    );
}
