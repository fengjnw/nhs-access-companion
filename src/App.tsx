import { useMemo, useState } from 'react';

type Language = 'English' | '中文' | 'العربية' | 'اردو';
type ScreenId = 1 | 2 | 3 | 4 | 5 | 6;

type AssistResponse = {
    summary: string;
    safety: string;
    nextSteps: string[];
    generatedMessage: string;
};

type Guidance = {
    riskLevel: 'Routine' | 'Self-care' | 'Urgent' | 'Emergency';
    route: 'Pharmacy' | 'GP' | 'NHS 111' | 'Emergency (999)';
    explanation: string;
    nextSteps: string[];
};

const languages: Language[] = ['English', '中文', 'العربية', 'اردو'];

const screenCopy = {
    1: {
        title: 'NHS Access Companion',
        description: 'Get help accessing NHS services in your language.',
        features: ['Multilingual Access', 'Simple Entry Points'],
    },
    2: {
        title: 'Describe your problem',
        description: 'Tell us what is wrong in your own words.',
        features: ['Photo Input', 'Voice Input', 'Text Input'],
    },
    3: {
        title: 'Simple questions',
        description: 'We only ask what we need to help point you to the right service.',
        features: ['Plain Language', 'Accessible Prompts'],
    },
    4: {
        title: 'Access guidance',
        description: 'Clear next steps without medical diagnosis.',
        features: ['Safe Care Navigation', 'Plain Language Guidance'],
    },
    5: {
        title: 'Communication support',
        description: 'Ready-to-use wording for appointments, translation, and read aloud.',
        features: ['Translation Support', 'Communication Assistance'],
    },
    6: {
        title: 'Aftercare support',
        description: 'Help with what the doctor said, medication instructions, and reminders.',
        features: ['Aftercare Accessibility', 'Follow-up Prompts'],
    },
} satisfies Record<ScreenId, { title: string; description: string; features: string[] }>;

const exampleNarrative =
    'I have had a red itchy patch on my scalp for several years. It gets worse when it is hot or when I sweat.';

const localizedWelcome: Record<Language, { title: string; subtitle: string; start: string }> = {
    English: {
        title: 'NHS Access Companion',
        subtitle: 'Get help accessing NHS services in your language.',
        start: 'Start',
    },
    '中文': {
        title: 'NHS 访问伴侣',
        subtitle: '用你的语言获取 NHS 服务帮助。',
        start: '开始',
    },
    'العربية': {
        title: 'مساعد الوصول إلى NHS',
        subtitle: 'احصل على المساعدة للوصول إلى خدمات NHS بلغتك.',
        start: 'ابدأ',
    },
    اردو: {
        title: 'NHS رسائی مددگار',
        subtitle: 'اپنی زبان میں NHS خدمات تک رسائی میں مدد حاصل کریں۔',
        start: 'شروع کریں',
    },
};

const aftercareCards = [
    {
        title: 'What the doctor said',
        body: 'A short summary that can be read aloud, translated, or copied into notes.',
    },
    {
        title: 'Medication instructions',
        body: 'Clear timing, dose, and practical reminders in simple language.',
    },
    {
        title: 'When to seek urgent help',
        body: 'Red flag information written so it can be understood quickly.',
    },
    {
        title: 'Follow-up reminders',
        body: 'Helpful prompts for appointments, tests, and getting support again.',
    },
];

function assessGuidance(answers: Record<string, string>): Guidance {
    const urgency = answers.urgent;
    const severity = answers.severity;
    const duration = answers.duration;

    if (urgency === 'Yes') {
        return {
            riskLevel: 'Emergency',
            route: 'Emergency (999)',
            explanation: 'Urgent symptoms may need immediate help right away.',
            nextSteps: ['Call 999 now if symptoms are severe or worsening.', 'Do not delay if breathing, chest pain, or heavy bleeding is present.'],
        };
    }

    if (severity === 'Severe') {
        return {
            riskLevel: 'Urgent',
            route: 'NHS 111',
            explanation: 'Severe problems may need same-day guidance.',
            nextSteps: ['Use NHS 111 for urgent advice.', 'Keep a note of symptoms, timing, and any photo evidence.'],
        };
    }

    if (duration === 'Months or years' || duration === 'Weeks') {
        return {
            riskLevel: 'Routine',
            route: 'GP',
            explanation: 'Longer-term issues are often best reviewed by a GP.',
            nextSteps: ['Request a GP appointment.', 'Use the message card to explain the problem clearly.'],
        };
    }

    return {
        riskLevel: 'Routine',
        route: 'Pharmacy',
        explanation: 'Milder short-term problems may be suitable for pharmacy support.',
        nextSteps: ['Ask a pharmacist for advice if appropriate.', 'Use NHS 111 if you are unsure or the problem gets worse.'],
    };
}

function supportiveMessage(problem: string) {
    const lines = [problem.trim(), 'It becomes worse when hot or sweating.', 'I would like advice or an appointment.'];
    return lines.filter(Boolean).join('\n');
}

async function requestAssist(payload: Record<string, unknown>): Promise<AssistResponse> {
    const response = await fetch('/api/assist', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
    });

    const data = (await response.json()) as {
        data?: AssistResponse;
        mode?: string;
        rawText?: string;
    };

    if (data.data) {
        return data.data;
    }

    return {
        summary: 'Live response received from the API route.',
        safety: 'The response continues to avoid diagnosis.',
        nextSteps: ['Review the generated advice.', 'Share only the parts you need with the patient.'],
        generatedMessage: data.rawText ?? 'No generated content returned.',
    };
}

function App() {
    const [screen, setScreen] = useState<ScreenId>(1);
    const [language, setLanguage] = useState<Language>('English');
    const [problemText, setProblemText] = useState(exampleNarrative);
    const [answers, setAnswers] = useState<Record<string, string>>({
        duration: 'Months or years',
        severity: 'Moderate',
        urgent: 'No',
    });
    const [copied, setCopied] = useState(false);
    const [translated, setTranslated] = useState(false);
    const [assistantLoading, setAssistantLoading] = useState(false);
    const [assistantResponse, setAssistantResponse] = useState<AssistResponse | null>(null);
    const [apiState, setApiState] = useState<'idle' | 'loading' | 'ready'>('idle');

    const localized = localizedWelcome[language];
    const guidance = useMemo(() => assessGuidance(answers), [answers]);
    const generatedMessage = useMemo(() => supportiveMessage(problemText), [problemText]);
    const currentCopy = screenCopy[screen];

    const featureList = currentCopy.features;

    const handleContinue = async () => {
        if (screen === 1) {
            setScreen(2);
            return;
        }

        if (screen === 2) {
            setScreen(3);
            return;
        }

        if (screen === 3) {
            setAssistantLoading(true);
            setApiState('loading');
            try {
                const response = await requestAssist({
                    screen: 'guidance',
                    language,
                    userText: problemText,
                    answers,
                });
                setAssistantResponse(response);
                setApiState('ready');
                setScreen(4);
            } finally {
                setAssistantLoading(false);
            }
            return;
        }

        if (screen === 4) {
            setScreen(5);
            return;
        }

        if (screen === 5) {
            setScreen(6);
            return;
        }
    };

    const handleCopy = async () => {
        await navigator.clipboard.writeText(generatedMessage);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
    };

    const handleStartAgain = () => {
        setScreen(1);
        setAssistantResponse(null);
        setApiState('idle');
        setTranslated(false);
    };

    const handleExplainDoctorAdvice = async () => {
        setAssistantLoading(true);
        setApiState('loading');
        try {
            const response = await requestAssist({
                screen: 'aftercare',
                language,
                notes: 'Explain the doctor advice in plain language and include when to get urgent help.',
                userText: generatedMessage,
            });
            setAssistantResponse(response);
            setTranslated(true);
            setApiState('ready');
        } finally {
            setAssistantLoading(false);
        }
    };

    return (
        <main className="min-h-screen overflow-hidden bg-transparent text-slate-900">
            <div className="mx-auto flex min-h-screen max-w-[1600px] flex-col gap-8 px-4 py-4 lg:flex-row lg:items-center lg:px-8 lg:py-8">
                <section className="flex min-h-[calc(100vh-2rem)] flex-1 items-center justify-center">
                    <div className="relative flex w-full max-w-[440px] items-center justify-center">
                        <div className="absolute -inset-8 rounded-[42px] bg-sky-400/10 blur-3xl" />
                        <div className="relative h-[844px] w-[390px] overflow-hidden rounded-[44px] border-[10px] border-slate-900 bg-[#f5f9ff] shadow-[0_30px_90px_rgba(15,23,42,0.28)] ring-1 ring-white/60">
                            <div className="absolute left-1/2 top-0 z-20 h-7 w-40 -translate-x-1/2 rounded-b-[1.6rem] bg-slate-900" />
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.85),transparent_38%),linear-gradient(180deg,rgba(0,94,184,0.05),transparent_36%)]" />
                            <div className="relative z-10 flex h-full flex-col">
                                <header className="px-6 pb-4 pt-12">
                                    <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                                        <span>NHS Access Companion</span>
                                        <span>{screen}/6</span>
                                    </div>
                                    <div className="mt-3 flex items-center gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#005EB8] text-base font-black text-white shadow-lg shadow-sky-900/20">
                                            NHS
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-slate-500">Accessibility-first prototype</p>
                                            <h1 className="text-2xl font-black tracking-tight text-slate-900">{localized.title}</h1>
                                        </div>
                                    </div>
                                </header>

                                <div className="flex-1 overflow-y-auto px-5 pb-6 pt-1">
                                    <div className="mx-auto flex max-w-[340px] flex-col gap-4">
                                        {screen === 1 && (
                                            <div className="animate-rise space-y-4">
                                                <div className="rounded-[30px] bg-white p-6 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
                                                    <span className="nhs-screen-label">Welcome</span>
                                                    <h2 className="mt-2 text-[28px] font-black leading-tight tracking-tight text-slate-900">
                                                        {localized.title}
                                                    </h2>
                                                    <p className="mt-3 text-lg leading-7 text-slate-600">{localized.subtitle}</p>
                                                </div>

                                                <div className="rounded-[28px] bg-[#005EB8] p-4 text-white shadow-[0_16px_40px_rgba(0,94,184,0.24)]">
                                                    <p className="text-sm font-semibold uppercase tracking-[0.22em] text-white/75">Language</p>
                                                    <div className="mt-3 grid grid-cols-2 gap-2">
                                                        {languages.map((item) => (
                                                            <button
                                                                key={item}
                                                                type="button"
                                                                onClick={() => setLanguage(item)}
                                                                className={`rounded-2xl border px-3 py-3 text-left text-base font-semibold transition focus:outline-none focus:ring-4 focus:ring-white/40 ${language === item
                                                                        ? 'border-white bg-white text-[#005EB8]'
                                                                        : 'border-white/25 bg-white/10 text-white hover:bg-white/15'
                                                                    }`}
                                                            >
                                                                {item}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="grid gap-3">
                                                    <button type="button" className="nhs-action">
                                                        <span className="flex items-center gap-3">
                                                            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-100 text-2xl">
                                                                📷
                                                            </span>
                                                            Take a Photo
                                                        </span>
                                                        <span className="text-slate-400">›</span>
                                                    </button>
                                                    <button type="button" className="nhs-action">
                                                        <span className="flex items-center gap-3">
                                                            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-100 text-2xl">
                                                                🎤
                                                            </span>
                                                            Speak
                                                        </span>
                                                        <span className="text-slate-400">›</span>
                                                    </button>
                                                    <button type="button" className="nhs-action">
                                                        <span className="flex items-center gap-3">
                                                            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-100 text-2xl">
                                                                ⌨️
                                                            </span>
                                                            Type
                                                        </span>
                                                        <span className="text-slate-400">›</span>
                                                    </button>
                                                </div>

                                                <div className="rounded-[26px] border border-amber-200 bg-amber-50 p-4 text-amber-950">
                                                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-700">Safety notice</p>
                                                    <p className="mt-2 text-base leading-7">
                                                        This tool helps you access NHS services. It does not provide medical diagnosis.
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {screen === 2 && (
                                            <div className="animate-rise space-y-4">
                                                <div className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
                                                    <span className="nhs-screen-label">Describe your problem</span>
                                                    <p className="mt-2 text-xl font-bold text-slate-900">
                                                        Tell us what is wrong in your own words.
                                                    </p>
                                                    <textarea
                                                        aria-label="Describe your problem"
                                                        value={problemText}
                                                        onChange={(event) => setProblemText(event.target.value)}
                                                        className="mt-4 min-h-[156px] w-full rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-4 text-[17px] leading-7 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-100"
                                                        placeholder="Describe your symptoms, concerns, or what you need help with."
                                                    />
                                                </div>

                                                <div className="grid grid-cols-2 gap-3">
                                                    <button type="button" className="rounded-[24px] border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-sky-300 hover:shadow-md">
                                                        <div className="text-3xl">📷</div>
                                                        <p className="mt-3 text-lg font-semibold">Mock photo uploader</p>
                                                        <p className="mt-1 text-sm text-slate-500">Upload a photo of a symptom or document.</p>
                                                    </button>
                                                    <button type="button" className="rounded-[24px] border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-sky-300 hover:shadow-md">
                                                        <div className="text-3xl">🎤</div>
                                                        <p className="mt-3 text-lg font-semibold">Mock voice button</p>
                                                        <p className="mt-1 text-sm text-slate-500">Speak naturally and let the app capture the key details.</p>
                                                    </button>
                                                </div>

                                                <div className="rounded-[26px] bg-[#e9f3ff] p-4 text-slate-800">
                                                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#005EB8]">Example</p>
                                                    <p className="mt-2 text-[17px] leading-7">“I have had a red itchy patch on my scalp for several years.”</p>
                                                </div>
                                            </div>
                                        )}

                                        {screen === 3 && (
                                            <div className="animate-rise space-y-4">
                                                <QuestionCard
                                                    title="How long has this been happening?"
                                                    options={['Less than a day', 'Several days', 'Weeks', 'Months or years']}
                                                    value={answers.duration}
                                                    onChange={(value) => setAnswers((current) => ({ ...current, duration: value }))}
                                                />
                                                <QuestionCard
                                                    title="How severe is the problem?"
                                                    options={['Mild', 'Moderate', 'Severe']}
                                                    value={answers.severity}
                                                    onChange={(value) => setAnswers((current) => ({ ...current, severity: value }))}
                                                />
                                                <QuestionCard
                                                    title="Do you have any urgent symptoms?"
                                                    description="Examples: chest pain, trouble breathing, heavy bleeding, sudden weakness"
                                                    options={['Yes', 'No']}
                                                    value={answers.urgent}
                                                    onChange={(value) => setAnswers((current) => ({ ...current, urgent: value }))}
                                                />
                                            </div>
                                        )}

                                        {screen === 4 && (
                                            <div className="animate-rise space-y-4">
                                                <div className="rounded-[32px] bg-[#005EB8] p-5 text-white shadow-[0_18px_50px_rgba(0,94,184,0.26)]">
                                                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/70">Risk level</p>
                                                    <div className="mt-3 flex items-end justify-between gap-4">
                                                        <div>
                                                            <h2 className="text-4xl font-black tracking-tight">{guidance.riskLevel}</h2>
                                                            <p className="mt-2 text-base leading-7 text-white/85">This tool cannot diagnose conditions.</p>
                                                        </div>
                                                        <div className="rounded-[24px] bg-white/15 px-4 py-3 text-right">
                                                            <p className="text-xs uppercase tracking-[0.2em] text-white/70">Recommended route</p>
                                                            <p className="mt-1 text-2xl font-black">{guidance.route}</p>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
                                                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Explanation</p>
                                                    <p className="mt-2 text-[17px] leading-8 text-slate-700">
                                                        Based on your answers, {guidance.explanation.toLowerCase()}
                                                    </p>
                                                    <div className="mt-4 rounded-[24px] bg-slate-50 p-4 text-slate-700">
                                                        <p className="font-semibold text-slate-900">Next steps</p>
                                                        <ul className="mt-3 space-y-2 text-[16px] leading-7">
                                                            {guidance.nextSteps.map((step) => (
                                                                <li key={step} className="flex gap-3">
                                                                    <span className="mt-2 h-2.5 w-2.5 rounded-full bg-[#005EB8]" />
                                                                    <span>{step}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                </div>

                                                <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
                                                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#005EB8]">API status</p>
                                                    <p className="mt-2 text-lg font-semibold text-slate-900">{assistantLoading ? 'Loading assistant response...' : apiState === 'ready' ? 'Response ready' : 'Ready for connection'}</p>
                                                    <p className="mt-2 text-[16px] leading-7 text-slate-600">
                                                        The route at /api/assist is prepared for an OpenAI key, with a placeholder fallback for demos.
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {screen === 5 && (
                                            <div className="animate-rise space-y-4">
                                                <div className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
                                                    <span className="nhs-screen-label">Communication support</span>
                                                    <p className="mt-2 text-2xl font-black text-slate-900">Generated GP message</p>
                                                    <div className="mt-4 rounded-[24px] bg-[#f2f8ff] p-4 text-[17px] leading-8 text-slate-800">
                                                        {generatedMessage.split('\n').map((line) => (
                                                            <p key={line}>{line}</p>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="grid gap-3">
                                                    <button type="button" onClick={handleCopy} className="nhs-secondary-button justify-between px-5 py-4 text-left text-lg">
                                                        <span>Copy Message</span>
                                                        <span className="text-slate-400">{copied ? 'Copied' : '↗'}</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setTranslated((current) => !current)}
                                                        className="nhs-secondary-button justify-between px-5 py-4 text-left text-lg"
                                                    >
                                                        <span>Translate</span>
                                                        <span className="text-slate-400">{translated ? 'On' : '↗'}</span>
                                                    </button>
                                                    <button type="button" className="nhs-secondary-button justify-between px-5 py-4 text-left text-lg">
                                                        <span>Read Aloud</span>
                                                        <span className="text-slate-400">▶</span>
                                                    </button>
                                                    <button type="button" onClick={handleExplainDoctorAdvice} className="nhs-secondary-button justify-between px-5 py-4 text-left text-lg">
                                                        <span>Explain Doctor Advice</span>
                                                        <span className="text-slate-400">{assistantLoading ? '...' : '↗'}</span>
                                                    </button>
                                                </div>

                                                {assistantResponse && (
                                                    <div className="rounded-[28px] border border-sky-200 bg-sky-50 p-4 text-slate-800">
                                                        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sky-700">Assistant response</p>
                                                        <p className="mt-2 text-base leading-7">{assistantResponse.summary}</p>
                                                        <p className="mt-3 text-sm leading-6 text-slate-600">{assistantResponse.safety}</p>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {screen === 6 && (
                                            <div className="animate-rise space-y-4">
                                                <div className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
                                                    <span className="nhs-screen-label">Aftercare support</span>
                                                    <p className="mt-2 text-2xl font-black text-slate-900">What happens next</p>
                                                    <div className="mt-4 flex items-center justify-between rounded-[24px] bg-slate-50 px-4 py-3">
                                                        <div>
                                                            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">Translated version</p>
                                                            <p className="mt-1 text-base text-slate-700">{translated ? 'Shown in selected language' : 'English view'}</p>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => setTranslated((current) => !current)}
                                                            className={`rounded-full px-4 py-2 text-sm font-bold transition ${translated ? 'bg-[#005EB8] text-white' : 'bg-white text-slate-700 shadow-sm ring-1 ring-slate-200'}`}
                                                        >
                                                            {translated ? 'On' : 'Off'}
                                                        </button>
                                                    </div>
                                                </div>

                                                <div className="grid gap-3">
                                                    {aftercareCards.map((card) => (
                                                        <div key={card.title} className="rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm">
                                                            <p className="text-lg font-bold text-slate-900">{card.title}</p>
                                                            <p className="mt-2 text-[16px] leading-7 text-slate-600">{card.body}</p>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <footer className="px-5 pb-5 pt-1">
                                    <div className="rounded-[28px] bg-white/95 px-4 py-4 shadow-[0_10px_30px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
                                        <div className="flex items-center justify-between gap-3">
                                            <div>
                                                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">{currentCopy.title}</p>
                                                <p className="mt-1 text-base font-medium text-slate-700">{currentCopy.description}</p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={screen === 6 ? handleStartAgain : handleContinue}
                                                className="nhs-large-button whitespace-nowrap"
                                            >
                                                {screen === 1 ? localized.start : screen === 6 ? 'Start Again' : 'Continue'}
                                            </button>
                                        </div>
                                        {assistantLoading && (
                                            <div className="mt-3 rounded-2xl bg-sky-50 px-4 py-3 text-sm font-medium text-sky-800">
                                                Preparing response for the demo...
                                            </div>
                                        )}
                                    </div>
                                </footer>
                            </div>
                        </div>
                    </div>
                </section>

                <aside className="flex w-full flex-1 items-center justify-center pb-6 lg:justify-start lg:pb-0">
                    <div className="nhs-card w-full max-w-[560px] p-6 lg:p-8">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <p className="nhs-screen-label">Feature panel</p>
                                <h2 className="mt-2 text-4xl font-black tracking-tight text-slate-900">Designed for the demo story</h2>
                            </div>
                            <div className="hidden rounded-[24px] bg-[#005EB8] px-4 py-3 text-right text-white md:block">
                                <p className="text-xs uppercase tracking-[0.2em] text-white/70">Current screen</p>
                                <p className="mt-1 text-2xl font-black">{screen}/6</p>
                            </div>
                        </div>

                        <div className="mt-6 rounded-[28px] bg-slate-950 p-5 text-white shadow-[0_18px_48px_rgba(15,23,42,0.22)]">
                            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-white/60">What this screen highlights</p>
                            <ul className="mt-4 space-y-3">
                                {featureList.map((item) => (
                                    <li key={item} className="flex items-start gap-3 text-lg leading-8 text-slate-100">
                                        <span className="mt-2 inline-flex h-3 w-3 rounded-full bg-[#84C7FF]" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="mt-6 grid gap-4 md:grid-cols-2">
                            <div className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm">
                                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">Journey intent</p>
                                <p className="mt-2 text-lg leading-8 text-slate-700">
                                    Simple intake, safe routing, and communication support for people who struggle with digital systems.
                                </p>
                            </div>
                            <div className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm">
                                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">AI readiness</p>
                                <p className="mt-2 text-lg leading-8 text-slate-700">
                                    The API route is prepared but the prototype still works cleanly with local guidance in a hackathon setting.
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 rounded-[28px] border border-dashed border-sky-300 bg-sky-50 p-5">
                            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#005EB8]">Current demo state</p>
                            <p className="mt-3 text-xl font-bold text-slate-900">{currentCopy.title}</p>
                            <p className="mt-2 text-[16px] leading-7 text-slate-700">
                                {screen === 1 && 'Multilingual entry points and large touch targets.'}
                                {screen === 2 && 'Text, photo, and voice capture with plain language guidance.'}
                                {screen === 3 && 'Answer only what is needed to route the user safely.'}
                                {screen === 4 && 'Clear route recommendation with no diagnosis.'}
                                {screen === 5 && 'Shareable wording, translation, and read-aloud support.'}
                                {screen === 6 && 'Medication, follow-up, and urgent-help reminders.'}
                            </p>
                        </div>
                    </div>
                </aside>
            </div>
        </main>
    );
}

function QuestionCard({
    title,
    description,
    options,
    value,
    onChange,
}: {
    title: string;
    description?: string;
    options: string[];
    value: string;
    onChange: (value: string) => void;
}) {
    return (
        <div className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
            <p className="text-[22px] font-black leading-tight text-slate-900">{title}</p>
            {description && <p className="mt-2 text-base leading-7 text-slate-500">{description}</p>}
            <div className="mt-4 grid gap-2">
                {options.map((option) => (
                    <button
                        key={option}
                        type="button"
                        onClick={() => onChange(option)}
                        className={`rounded-2xl border px-4 py-4 text-left text-[16px] font-semibold transition focus:outline-none focus:ring-4 focus:ring-sky-100 ${value === option
                                ? 'border-[#005EB8] bg-[#005EB8] text-white shadow-lg shadow-sky-900/15'
                                : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-sky-300 hover:bg-white'
                            }`}
                    >
                        {option}
                    </button>
                ))}
            </div>
        </div>
    );
}

export default App;