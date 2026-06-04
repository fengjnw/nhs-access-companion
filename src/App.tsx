import { useMemo, useRef, useState } from 'react';

type Language = 'English' | '中文' | 'العربية' | 'اردو' | 'Polski' | 'Bengali' | 'Somali' | 'Romanian';
type Journey = 'home' | 'unwell' | 'appointment' | 'aftercare';
type DiaryEntryType = 'Symptom summary' | 'Appointment report' | 'Medication plan' | 'Aftercare note';

type DiaryEntry = {
    id: string;
    date: string;
    type: DiaryEntryType;
    title: string;
    summary: string;
    details: string;
    shareText: string;
};

type AssistMode = 'translate' | 'care_summary' | 'appointment_summary' | 'simplify' | 'aftercare' | 'transcribe';

type AssistPayload = {
    mode: AssistMode;
    language: Language;
    text?: string;
    answers?: Record<string, string | number | boolean>;
    note?: string;
    imageDataUrl?: string;
    imageName?: string;
    audioDataUrl?: string;
};

type TranslateResult = {
    originalText: string;
    englishText: string;
    translatedText: string;
    plainLanguageExplanation: string;
    imageContext?: string;
};

type CareSummaryResult = {
    summary: string;
    suggestedNextStep: string;
    whyThisMayHelp: string;
    safetyNote: string;
    englishForNHSStaff: string;
    shareableSummary: string;
};

type AppointmentSummaryResult = {
    transcript: string;
    translation: string;
    plainLanguageExplanation: string;
    keyInformation: string[];
    aftercareActions: string[];
    urgentHelpWarning: string;
};

type AftercareResult = {
    summary: string;
    medicationSchedule: string;
    reminders: string[];
    shareableSummary: string;
};

type TranscribeResult = {
    transcript: string;
};

type AssistResult = TranslateResult | CareSummaryResult | AppointmentSummaryResult | AftercareResult | TranscribeResult;

const supportedLanguages: Language[] = ['English', '中文', 'العربية', 'اردو', 'Polski', 'Bengali', 'Somali', 'Romanian'];

const languageLabels: Record<Language, string> = {
    English: 'English',
    '中文': '中文',
    'العربية': 'العربية',
    اردو: 'اردو',
    Polski: 'Polski',
    Bengali: 'Bengali',
    Somali: 'Somali',
    Romanian: 'Romanian',
};

const uiText: Record<Language, { searchLanguage: string; changeLanguage: string; start: string; continue: string; home: string; copySummary: string; downloadSummary: string; shareWith: string; saveToDiary: string; generateReport: string; viewDetails: string; shareSummary: string; copyForFamily: string; copyForGP: string; }> = {
    English: { searchLanguage: 'Search language', changeLanguage: 'Change language', start: 'Start', continue: 'Continue', home: 'Home', copySummary: 'Copy summary', downloadSummary: 'Download summary', shareWith: 'Share with GP or family', saveToDiary: 'Save to Health Diary', generateReport: 'Generate report', viewDetails: 'View details', shareSummary: 'Share summary', copyForFamily: 'Copy for family', copyForGP: 'Copy for GP' },
    '中文': { searchLanguage: '搜索语言', changeLanguage: '更改语言', start: '开始', continue: '继续', home: '主页', copySummary: '复制摘要', downloadSummary: '下载摘要', shareWith: '分享给 GP 或家人', saveToDiary: '保存到健康日记', generateReport: '生成报告', viewDetails: '查看详情', shareSummary: '分享摘要', copyForFamily: '复制给家人', copyForGP: '复制给 GP' },
    'العربية': { searchLanguage: 'ابحث عن اللغة', changeLanguage: 'تغيير اللغة', start: 'ابدأ', continue: 'متابعة', home: 'الرئيسية', copySummary: 'نسخ الملخص', downloadSummary: 'تنزيل الملخص', shareWith: 'مشاركة مع GP أو العائلة', saveToDiary: 'حفظ في المذكرّة الصحية', generateReport: 'إنشاء التقرير', viewDetails: 'عرض التفاصيل', shareSummary: 'مشاركة الملخص', copyForFamily: 'نسخ للعائلة', copyForGP: 'نسخ لـ GP' },
    اردو: { searchLanguage: 'زبان تلاش کریں', changeLanguage: 'زبان تبدیل کریں', start: 'شروع کریں', continue: 'جاری رکھیں', home: 'ہوم', copySummary: 'خلاصہ کاپی کریں', downloadSummary: 'خلاصہ ڈاؤن لوڈ کریں', shareWith: 'GP یا خاندان کے ساتھ شیئر کریں', saveToDiary: 'ہیلتھ ڈائری میں محفوظ کریں', generateReport: 'رپورٹ بنائیں', viewDetails: 'تفصیلات دیکھیں', shareSummary: 'خلاصہ شیئر کریں', copyForFamily: 'خاندان کے لیے کاپی کریں', copyForGP: 'GP کے لیے کاپی کریں' },
    Polski: { searchLanguage: 'Szukaj języka', changeLanguage: 'Zmień język', start: 'Start', continue: 'Dalej', home: 'Strona główna', copySummary: 'Kopiuj podsumowanie', downloadSummary: 'Pobierz podsumowanie', shareWith: 'Udostępnij GP lub rodzinie', saveToDiary: 'Zapisz w dzienniku zdrowia', generateReport: 'Utwórz raport', viewDetails: 'Zobacz szczegóły', shareSummary: 'Udostępnij podsumowanie', copyForFamily: 'Kopiuj dla rodziny', copyForGP: 'Kopiuj dla GP' },
    Bengali: { searchLanguage: 'ভাষা খুঁজুন', changeLanguage: 'ভাষা বদলান', start: 'শুরু করুন', continue: 'চালিয়ে যান', home: 'হোম', copySummary: 'সারাংশ কপি করুন', downloadSummary: 'সারাংশ ডাউনলোড করুন', shareWith: 'GP বা পরিবারের সাথে শেয়ার করুন', saveToDiary: 'স্বাস্থ্য ডায়েরিতে সংরক্ষণ করুন', generateReport: 'রিপোর্ট তৈরি করুন', viewDetails: 'বিস্তারিত দেখুন', shareSummary: 'সারাংশ শেয়ার করুন', copyForFamily: 'পরিবারের জন্য কপি', copyForGP: 'GP এর জন্য কপি' },
    Somali: { searchLanguage: 'Raadi luqad', changeLanguage: 'Beddel luqadda', start: 'Bilow', continue: 'Sii wad', home: 'Bogga hore', copySummary: 'Nuqul kooban', downloadSummary: 'Soo dejiso kooban', shareWith: 'La wadaag GP ama qoyska', saveToDiary: 'Ku keydi xusuus-qorka caafimaadka', generateReport: 'Samee warbixin', viewDetails: 'Eeg faahfaahin', shareSummary: 'La wadaag kooban', copyForFamily: 'Qoyska u nuqul', copyForGP: 'GP u nuqul' },
    Romanian: { searchLanguage: 'Caută limba', changeLanguage: 'Schimbă limba', start: 'Start', continue: 'Continuă', home: 'Acasă', copySummary: 'Copiază rezumatul', downloadSummary: 'Descarcă rezumatul', shareWith: 'Partajează cu medicul sau familia', saveToDiary: 'Salvează în jurnalul de sănătate', generateReport: 'Generează raportul', viewDetails: 'Vezi detalii', shareSummary: 'Partajează rezumatul', copyForFamily: 'Copiază pentru familie', copyForGP: 'Copiază pentru medic' },
};

type ScreenCopy = {
    title: string;
    subtitle: string;
    features: string[];
};

const englishJourneyCopy: Record<Journey, ScreenCopy> = {
    home: {
        title: 'NHS Access Companion',
        subtitle: 'An accessibility layer for before, during, and after NHS care.',
        features: ['Three-stage healthcare journey', 'Designed for digital inclusion', 'Not a diagnosis tool'],
    },
    unwell: {
        title: 'I’m feeling unwell',
        subtitle: 'Help describe symptoms, prepare information, and decide which NHS service to contact.',
        features: ['Voice, text, and photo entry', 'Translation into English', 'Simple 1–5 discomfort scale', 'Shareable care summary'],
    },
    appointment: {
        title: 'I’m at a doctor appointment',
        subtitle: 'Translate, transcribe, and summarise key medical information during the appointment.',
        features: ['Speech-to-text support', 'Translation', 'Plain language explanation', 'Key information extraction'],
    },
    aftercare: {
        title: 'After my appointment',
        subtitle: 'Review instructions, medication schedules, reminders, and share information with others.',
        features: ['Medication schedule', 'Health diary', 'Share/download information', 'Support for family and carers'],
    },
};

const chineseJourneyCopy: Record<Journey, ScreenCopy> = {
    home: {
        title: 'NHS 就医助手',
        subtitle: '帮助你在 NHS 就医前、就医中和就医后获取支持。',
        features: ['三阶段就医旅程', '面向数字排除人群设计', '不是诊断工具'],
    },
    unwell: {
        title: '我感觉不舒服',
        subtitle: '帮助描述症状、准备信息，并决定联系哪种 NHS 服务。',
        features: ['语音、文字和照片输入', '翻译成英文', '1–5 不适程度量表', '可分享的就医摘要'],
    },
    appointment: {
        title: '我在看医生',
        subtitle: '在看诊过程中翻译、转写，并总结关键信息。',
        features: ['语音转文字支持', '翻译', '通俗解释', '关键信息提取'],
    },
    aftercare: {
        title: '看诊之后',
        subtitle: '查看用药、提醒和后续说明，并与他人分享信息。',
        features: ['用药计划', '健康日记', '分享/下载信息', '支持家人和照护者'],
    },
};

const journeyCopyByLanguage: Record<Language, Record<Journey, ScreenCopy>> = {
    English: englishJourneyCopy,
    '中文': chineseJourneyCopy,
    'العربية': englishJourneyCopy,
    اردو: englishJourneyCopy,
    Polski: englishJourneyCopy,
    Bengali: englishJourneyCopy,
    Somali: englishJourneyCopy,
    Romanian: englishJourneyCopy,
};

const sampleSymptomEnglish = 'I have had a red itchy patch on my scalp for several years. It sometimes becomes worse when I am hot or sweating.';
const sampleSymptomChinese = '我头皮有一块地方一直痒，有红斑，很多年了。天热或者出汗的时候会更严重。';
const sampleDoctorSentence = 'You may need to use this medicated shampoo twice a week for six weeks.';

const aftercareMedication = {
    name: 'Ketoconazole shampoo',
    instruction: 'Use twice weekly',
    frequency: 'Tuesday and Friday',
    duration: 'For six weeks',
};

const sampleAppointmentResult: AppointmentSummaryResult = {
    transcript: 'You may need to use this medicated shampoo twice a week for six weeks. If the area becomes painful, starts bleeding, or spreads quickly, please contact us or use NHS 111.',
    translation: '您可能需要每周使用两次药用洗发水，持续六周。如果该部位疼痛、出血或迅速扩散，请联系我们或使用 NHS 111。',
    plainLanguageExplanation: 'The doctor gave a treatment plan to try at home and explained when to seek more help.',
    keyInformation: ['Use medicated shampoo', 'Twice a week', 'Continue for six weeks', 'Ask for help if symptoms get worse'],
    aftercareActions: ['Use the shampoo every Tuesday and Friday', 'Take a photo only to track change for yourself', 'Book follow-up if there is no improvement after six weeks'],
    urgentHelpWarning: 'If you feel seriously unwell, have sudden weakness, trouble breathing, heavy bleeding, or severe worsening, seek urgent help.',
};

const sampleAftercareResult: AftercareResult = {
    summary: 'Medication plan and aftercare support are ready.',
    medicationSchedule: 'Ketoconazole shampoo. Use twice weekly on Tuesday and Friday for six weeks.',
    reminders: ['Tuesday evening: use shampoo', 'Friday evening: use shampoo', 'Review symptoms after six weeks'],
    shareableSummary: 'Medication: Ketoconazole shampoo\nInstruction: Use twice weekly\nTime: Tuesday and Friday\nDuration: For six weeks\nFollow-up: Ask GP or NHS 111 if symptoms get worse.',
};

const seedHealthDiary: DiaryEntry[] = [
    {
        id: 'seed-appointment-report',
        date: '4 Jun 2026',
        type: 'Appointment report',
        title: 'GP appointment report',
        summary: sampleAppointmentResult.plainLanguageExplanation,
        details: formatAppointmentShareText(sampleAppointmentResult),
        shareText: formatAppointmentShareText(sampleAppointmentResult),
    },
    {
        id: 'seed-medication-plan',
        date: '4 Jun 2026',
        type: 'Medication plan',
        title: 'Ketoconazole shampoo plan',
        summary: sampleAftercareResult.medicationSchedule,
        details: sampleAftercareResult.shareableSummary,
        shareText: sampleAftercareResult.shareableSummary,
    },
    {
        id: 'seed-symptom-summary',
        date: '3 Jun 2026',
        type: 'Symptom summary',
        title: 'Scalp itching summary',
        summary: 'Concern: red itchy patch on scalp for several years, worse with heat or sweating.',
        details: 'Original: 我头皮有一块地方一直痒，有红斑，很多年了。\nEnglish for NHS staff: I have had a red itchy patch on my scalp for several years. It sometimes becomes worse when I am hot or sweating.\nSuggested next step: This may be suitable for GP or pharmacy advice.\nSafety: If symptoms worsen or you feel seriously unwell, use NHS 111 or call 999 in an emergency.',
        shareText: 'I have had a red itchy patch on my scalp for several years. It sometimes becomes worse when I am hot or sweating.\nSuggested next step: This may be suitable for GP or pharmacy advice.\nSafety: If symptoms worsen or you feel seriously unwell, use NHS 111 or call 999 in an emergency.',
    },
    {
        id: 'seed-aftercare-note',
        date: '3 Jun 2026',
        type: 'Aftercare note',
        title: 'Follow-up reminder',
        summary: 'Review the scalp symptoms after six weeks and ask for help sooner if they get worse.',
        details: 'Reminder: keep the treatment schedule visible. Share this plan with family or a carer if they help with appointments.',
        shareText: 'Follow-up reminder: Review symptoms after six weeks. Ask for help sooner if symptoms get worse or you feel seriously unwell.',
    },
];

function safeDate() {
    return new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function createId(prefix: string) {
    return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function mockTranslate(text: string, language: Language): string {
    if (language === '中文') {
        return '我有一块头皮发红发痒的地方，已经很多年了。天气热或出汗时会更严重。';
    }

    if (language === 'العربية') {
        return 'لدي بقعة حمراء وحاكة في فروة رأسي منذ عدة سنوات، وتزداد أحيانًا عندما أكون حارًا أو أتعرق.';
    }

    if (language === 'اردو') {
        return 'میرے سر کی جلد پر کئی سالوں سے ایک سرخ اور خارش والی جگہ ہے۔ گرمی یا پسینہ آنے پر یہ کبھی کبھی زیادہ خراب ہو جاتی ہے۔';
    }

    if (language === 'Polski') {
        return 'Od kilku lat mam zaczerwienione, swędzące miejsce na skórze głowy. Czasami nasila się, gdy jest mi gorąco lub się pocę.';
    }

    if (language === 'Bengali') {
        return 'আমার মাথার ত্বকে কয়েক বছর ধরে লালচে চুলকানিযুক্ত একটি দাগ আছে। গরম লাগলে বা ঘাম হলে এটি কখনও কখনও আরও খারাপ হয়।';
    }

    if (language === 'Somali') {
        return 'Waxaan dhowr sano ku hayay meel cas oo cuncunaysa oo madaxa ah. Mararka qaar way ka sii darto marka aan kululaado ama dhididku bato.';
    }

    if (language === 'Romanian') {
        return 'Am o zonă roșie și care mă mănâncă pe scalp de câțiva ani. Uneori se agravează când îmi este cald sau transpir.';
    }

    return text;
}

function buildEnglishFromInput(text: string, language: Language) {
    if (language === '中文') {
        return 'I have had a red itchy patch on my scalp for several years. It sometimes becomes worse when I am hot or sweating.';
    }

    return text || sampleSymptomEnglish;
}

function assessCareSummary(problem: string, answers: { duration: string; discomfort: string; urgent: string }): CareSummaryResult {
    const englishForNHSStaff = buildEnglishFromInput(problem, 'English');
    const route = answers.urgent === 'Yes' ? 'Emergency 999' : Number(answers.discomfort) >= 4 ? 'NHS 111' : answers.duration === 'Months or years' ? 'GP' : 'Pharmacy';

    const suggestedNextStep = answers.urgent === 'Yes'
        ? 'If this feels life-threatening or suddenly severe, call 999 now.'
        : route === 'GP'
            ? 'This may be suitable for GP advice or an appointment.'
            : route === 'NHS 111'
                ? 'This may be suitable for NHS 111 urgent advice.'
                : 'This may be suitable for pharmacy advice first.';

    return {
        summary: `Concern: ${englishForNHSStaff}`,
        suggestedNextStep: `${suggestedNextStep} Route: ${route}.`,
        whyThisMayHelp: 'It gives NHS staff a short plain-language summary and helps the person explain the issue clearly.',
        safetyNote: 'This tool cannot diagnose you. Based on what you entered, this may be suitable for GP or pharmacy advice. If symptoms worsen or you feel seriously unwell, use NHS 111 or call 999 in an emergency.',
        englishForNHSStaff,
        shareableSummary: `${englishForNHSStaff}\n\nSuggested next step: ${suggestedNextStep}\nSafety: If symptoms worsen or you feel seriously unwell, use NHS 111 or call 999 in an emergency.`,
    };
}

function assessAppointmentSummary(language: Language, transcript: string): AppointmentSummaryResult {
    return {
        transcript,
        translation: mockTranslate(transcript, language),
        plainLanguageExplanation: 'The doctor is recommending a medicated shampoo to help manage symptoms. This is an instruction, not a diagnosis.',
        keyInformation: ['Use medicated shampoo', 'Twice a week', 'Continue for six weeks', 'Seek help if symptoms get worse'],
        aftercareActions: ['Follow the shampoo schedule', 'Return if symptoms worsen', 'Keep a note of side effects or missed doses'],
        urgentHelpWarning: 'If you develop breathing problems, heavy bleeding, sudden weakness, or severe worsening, seek urgent help.',
    };
}

function assessAftercareSummary(language: Language, medication: typeof aftercareMedication): AftercareResult {
    return {
        summary: `Medication plan for ${medication.name}.`,
        medicationSchedule: `${medication.instruction}. ${medication.frequency}. ${medication.duration}.`,
        reminders: ['Set a reminder before each dose', 'Keep the diary entry for future appointments', 'Share the plan with a carer if needed'],
        shareableSummary: `Medication: ${medication.name}\nInstruction: ${medication.instruction}\nTime: ${medication.frequency}\nDuration: ${medication.duration}\nTranslation: ${mockTranslate(`${medication.instruction}. ${medication.frequency}. ${medication.duration}.`, language)}`,
    };
}

async function requestAssist(payload: AssistPayload): Promise<AssistResult> {
    try {
        const response = await fetch('/api/assist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            throw new Error(`Request failed with status ${response.status}`);
        }

        const data = (await response.json()) as { data?: AssistResult };
        if (data.data) {
            return data.data;
        }
    } catch {
        // Fallback mock output keeps the prototype demoable even before the OpenAI route is connected.
    }

    if (payload.mode === 'translate') {
        const originalText = payload.text?.trim() || sampleSymptomChinese;
        return {
            originalText,
            englishText: buildEnglishFromInput(originalText, payload.language),
            translatedText: mockTranslate(originalText, payload.language),
            plainLanguageExplanation: 'This helps NHS staff see the issue in English and helps the user understand it in their chosen language.',
        };
    }

    if (payload.mode === 'care_summary') {
        return assessCareSummary(payload.text?.trim() || sampleSymptomEnglish, {
            duration: String(payload.answers?.duration ?? 'Months or years'),
            discomfort: String(payload.answers?.discomfort ?? '3'),
            urgent: String(payload.answers?.urgent ?? 'No'),
        });
    }

    if (payload.mode === 'appointment_summary') {
        return assessAppointmentSummary(payload.language, payload.text?.trim() || sampleDoctorSentence);
    }

    if (payload.mode === 'aftercare') {
        return assessAftercareSummary(payload.language, aftercareMedication);
    }

    if (payload.mode === 'transcribe') {
        return {
            transcript: payload.language === '中文' ? sampleSymptomChinese : sampleSymptomEnglish,
        };
    }

    return {
        originalText: payload.text?.trim() || sampleSymptomEnglish,
        englishText: buildEnglishFromInput(payload.text?.trim() || sampleSymptomEnglish, payload.language),
        translatedText: mockTranslate(payload.text?.trim() || sampleSymptomEnglish, payload.language),
        plainLanguageExplanation: 'Simplified plain-language output is available in the fallback mode.',
    };
}

function formatJournalText(entries: DiaryEntry[]) {
    return entries
        .map((entry) => `${entry.date} | ${entry.type}\n${entry.title}\n${entry.summary}\n${entry.details}`)
        .join('\n\n---\n\n');
}

function App() {
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const recordingTargetRef = useRef<'symptom' | 'appointment'>('symptom');
    const [journey, setJourney] = useState<Journey>('home');
    const [homeSearch, setHomeSearch] = useState('');
    const [language, setLanguage] = useState<Language>('English');
    const [unwellStep, setUnwellStep] = useState(1);
    const [appointmentStep, setAppointmentStep] = useState(1);
    const [aftercareStep, setAftercareStep] = useState(1);
    const [symptomText, setSymptomText] = useState(sampleSymptomChinese);
    const [originalDescription, setOriginalDescription] = useState(sampleSymptomChinese);
    const [unwellAnswers, setUnwellAnswers] = useState({ duration: 'Months or years', discomfort: '3', urgent: 'No' });
    const [translateResult, setTranslateResult] = useState<TranslateResult | null>(null);
    const [careSummary, setCareSummary] = useState<CareSummaryResult | null>(null);
    const [photoDataUrl, setPhotoDataUrl] = useState('');
    const [photoName, setPhotoName] = useState('');
    const [isRecording, setIsRecording] = useState(false);
    const [appointmentNotes, setAppointmentNotes] = useState('');
    const [appointmentResult, setAppointmentResult] = useState<AppointmentSummaryResult | null>(sampleAppointmentResult);
    const [aftercareResult, setAftercareResult] = useState<AftercareResult | null>(sampleAftercareResult);
    const [healthDiary, setHealthDiary] = useState<DiaryEntry[]>(seedHealthDiary);
    const [statusMessage, setStatusMessage] = useState<string>('');
    const [copied, setCopied] = useState(false);

    const ui = uiText[language];
    const copy = language === '中文'
        ? {
            welcome: '欢迎',
            disclaimer: '免责声明',
            disclaimerBody: '本工具帮助你访问 NHS 服务，不提供医疗诊断。',
            emergencyNotice: '如果这是危及生命的紧急情况，请拨打 999。',
            selectedLanguage: '已选语言',
            selectedLanguageLabel: '当前语言',
            changeLanguage: '更改语言',
            type: '输入',
            speak: '说话',
            uploadPhoto: '上传照片',
            typePrompt: '请用自己的话写下你遇到的问题。',
            photoNoteTitle: '照片说明',
            photoNoteBody: '照片可以帮助你说明问题，但本工具不会根据图片进行诊断。',
            mockPhotoUploader: '模拟照片上传器',
            photoSupportOnly: '这只是辅助信息。它能帮助你展示问题，但不会根据图片进行诊断。',
            sampleVoiceInput: '示例语音输入',
            useSampleVoiceInput: '使用示例语音输入',
            typingModeReady: '输入模式已准备好。',
            voiceInputReady: '语音支持已准备好。',
            photoSupportReady: '照片支持已准备好。',
            typingStatus: '输入模式已准备好。',
            voiceStatus: '示例语音已填入。',
            photoStatus: '照片支持已准备好。',
            translationPrepared: '翻译已准备好。',
            careSummaryPrepared: '就医摘要已准备好。',
            downloadStarted: '已开始下载。',
            summaryCopied: '摘要已复制。',
            sharedSummaryPrepared: '已准备好与 GP 或家人分享的摘要。',
            savedToDiary: '已保存到健康日记。',
            copiedToClipboard: '已复制到剪贴板。',
            convertToEnglish: '转换为英文',
            originalUserDescription: '原始用户描述',
            englishVersionForNHSStaff: '供 NHS 工作人员查看的英文版本',
            plainLanguageHelp: '通俗说明',
            translate: '翻译',
            translateAgain: '再次翻译',
            howLong: '这种情况持续多久了？',
            discomfort: '不适程度',
            discomfortHelp: '1 = 很轻，5 = 非常不适',
            urgentSymptoms: '你有紧急症状吗？',
            urgentSymptomsExamples: '例如：胸痛、呼吸困难、大量出血、突然无力',
            careSummary: '就医摘要',
            summaryReady: '摘要已准备好',
            prepareSummary: '准备摘要',
            summaryOfConcern: '问题摘要',
            suggestedNextStep: '建议下一步',
            whyThisMayHelp: '这为什么有帮助',
            safetyNote: '安全提示',
            shareSave: '分享 / 保存',
            healthDiary: '健康日记',
            entriesStoredLocally: '条目保存在应用本地状态中，便于演示中的查看、分享和后续跟进，无需数据库。',
            appointmentSupport: '就诊支持',
            helpWhileAtDoctorAppointment: '在看医生时提供帮助',
            startTranscription: '开始转写',
            addDoctorNotesManually: '手动添加医生笔记',
            showPreviousCareSummary: '显示之前的就医摘要',
            previousCareSummary: '之前的就医摘要',
            liveUnderstanding: '实时理解',
            doctorSaid: '医生说',
            englishTranscript: '英文转写',
            translationIntoSelectedLanguage: '翻译成所选语言',
            plainLanguageExplanation: '通俗解释',
            keyInformation: '关键信息',
            generateReport: '生成报告',
            generatedAppointmentReport: '生成的就诊报告',
            whatDoctorSaid: '医生说了什么',
            medicationOrTreatmentInstructions: '用药或治疗说明',
            followUpActions: '后续行动',
            questionsToAsk: '可向医生询问的问题',
            whenToSeekUrgentHelp: '何时寻求紧急帮助',
            saveReportToHealthDiary: '保存报告到健康日记',
            aftercareDashboard: '就诊后面板',
            reviewWhatHappenedAndNext: '回顾发生了什么，以及下一步该做什么',
            latestAppointmentReport: '最新就诊报告',
            medicationSchedule: '用药计划',
            followUpReminders: '复诊提醒',
            shareInformation: '分享信息',
            downloadAsTextFile: '下载为文本文件',
            noSavedEntriesYet: '还没有保存条目。先保存症状摘要、就诊报告或用药计划。',
            featurePanel: '功能面板',
            designedForDigitalInclusion: '为数字包容而设计',
            currentJourney: '当前旅程',
            whatThisScreenHighlights: '本屏幕重点',
            journeyIntent: '旅程目标',
            apiReadiness: 'API 准备状态',
            currentDemoState: '当前演示状态',
            homeDemo: '首页',
            unwellDemo: '感觉不舒服',
            appointmentDemo: '就诊中',
            aftercareDemo: '就诊后',
            back: '返回',
            start: '开始',
            continue: '继续',
            home: '首页',
            selectedLanguageTitle: '当前语言',
            accessibilityPrototype: '无障碍优先原型',
            featurePanelIntro: '该屏幕展示的重点',
            apiReadyCopy: 'API 路由支持结构化模式；当 OpenAI key 尚未准备好时，会回退到模拟输出。',
            demoStateHome: '三种旅程选项、可搜索语言选择和安全提示会直接显示出来。',
            demoStateUnwell: '语音、文字和照片输入会进入翻译、简单问题、就医摘要和分享流程。',
            demoStateAppointment: '就诊旅程聚焦于转写、翻译、通俗说明和报告生成。',
            demoStateAftercare: '就诊后会保留用药计划、日记条目以及分享/下载动作。',
        }
        : {
            welcome: 'Welcome',
            disclaimer: 'Disclaimer',
            disclaimerBody: 'This tool helps you access NHS services. It does not provide medical diagnosis.',
            emergencyNotice: 'If this is a life-threatening emergency, call 999.',
            selectedLanguage: 'Selected language',
            selectedLanguageLabel: 'Current language',
            changeLanguage: 'Change language',
            type: 'Type',
            speak: 'Speak',
            uploadPhoto: 'Upload photo',
            typePrompt: 'Type what you are feeling in your own words.',
            photoNoteTitle: 'Photo note',
            photoNoteBody: 'Photos can help you explain the problem, but this tool does not diagnose from images.',
            mockPhotoUploader: 'Mock photo uploader',
            photoSupportOnly: 'This is supporting context only. It helps you show the issue, but it does not diagnose from images.',
            sampleVoiceInput: 'Sample voice input',
            useSampleVoiceInput: 'Use sample voice input',
            typingModeReady: 'Typing mode is ready.',
            voiceInputReady: 'Voice support is ready.',
            photoSupportReady: 'Photo support is ready.',
            typingStatus: 'Typing mode is ready.',
            voiceStatus: 'Sample voice input inserted.',
            photoStatus: 'Photo support is ready.',
            translationPrepared: 'Translation prepared.',
            careSummaryPrepared: 'Care summary prepared.',
            downloadStarted: 'Download started.',
            summaryCopied: 'Summary copied.',
            sharedSummaryPrepared: 'Shared summary prepared for GP or family.',
            savedToDiary: 'Saved to Health Diary.',
            copiedToClipboard: 'Copied to clipboard.',
            convertToEnglish: 'Convert to English',
            originalUserDescription: 'Original user description',
            englishVersionForNHSStaff: 'English version for NHS staff',
            plainLanguageHelp: 'Plain language help',
            translate: 'Translate',
            translateAgain: 'Translate again',
            howLong: 'How long has this been happening?',
            discomfort: 'Rate your discomfort',
            discomfortHelp: '1 = very mild, 5 = very uncomfortable',
            urgentSymptoms: 'Do you have urgent symptoms?',
            urgentSymptomsExamples: 'Examples: chest pain, trouble breathing, heavy bleeding, sudden weakness',
            careSummary: 'Care Summary',
            summaryReady: 'Summary ready',
            prepareSummary: 'Prepare summary',
            summaryOfConcern: 'Summary of concern',
            suggestedNextStep: 'Suggested next step',
            whyThisMayHelp: 'Why this may help',
            safetyNote: 'Safety note',
            shareSave: 'Share / Save',
            healthDiary: 'Health Diary',
            entriesStoredLocally: 'Entries are stored locally in app state for the demo. This supports review, sharing, and follow-up without a database.',
            appointmentSupport: 'Appointment Support',
            helpWhileAtDoctorAppointment: 'Help while you are at a doctor appointment',
            startTranscription: 'Start transcription',
            addDoctorNotesManually: 'Add doctor notes manually',
            showPreviousCareSummary: 'Show previous care summary',
            previousCareSummary: 'Previous care summary',
            liveUnderstanding: 'Live Understanding',
            doctorSaid: 'Doctor said',
            englishTranscript: 'English transcript',
            translationIntoSelectedLanguage: 'Translation into selected language',
            plainLanguageExplanation: 'Plain language explanation',
            keyInformation: 'Key information',
            generateReport: 'Generate report',
            generatedAppointmentReport: 'Generated Appointment Report',
            whatDoctorSaid: 'What the doctor said',
            medicationOrTreatmentInstructions: 'Medication or treatment instructions',
            followUpActions: 'Follow-up actions',
            questionsToAsk: 'Questions to ask',
            whenToSeekUrgentHelp: 'When to seek urgent help',
            saveReportToHealthDiary: 'Save report to Health Diary',
            aftercareDashboard: 'Aftercare Dashboard',
            reviewWhatHappenedAndNext: 'Review what happened and what to do next',
            latestAppointmentReport: 'Latest appointment report',
            medicationSchedule: 'Medication schedule',
            followUpReminders: 'Follow-up reminders',
            shareInformation: 'Share information',
            downloadAsTextFile: 'Download as text file',
            noSavedEntriesYet: 'No saved entries yet. Save a symptom summary, appointment report, or medication plan to see it here.',
            featurePanel: 'Feature panel',
            designedForDigitalInclusion: 'Designed for digital inclusion',
            currentJourney: 'Current journey',
            whatThisScreenHighlights: 'What this screen highlights',
            journeyIntent: 'Journey intent',
            apiReadiness: 'API readiness',
            currentDemoState: 'Current demo state',
            homeDemo: 'Home',
            unwellDemo: 'Unwell',
            appointmentDemo: 'Appointment',
            aftercareDemo: 'Aftercare',
            back: 'Back',
            start: 'Start',
            continue: 'Continue',
            home: 'Home',
            selectedLanguageTitle: 'Current language',
            accessibilityPrototype: 'Accessibility-first prototype',
            featurePanelIntro: 'What this screen highlights',
            apiReadyCopy: 'The /api/assist route supports structured modes and falls back to mock outputs when the OpenAI key is not ready.',
            demoStateHome: 'Three journey options, searchable language selection, and safety notices are visible up front.',
            demoStateUnwell: 'Voice, text, and photo entry lead into translation, simple questions, a care summary, and sharing.',
            demoStateAppointment: 'The appointment journey focuses on transcription, translation, plain language support, and report generation.',
            demoStateAftercare: 'Aftercare keeps the plan visible with medication schedules, diary entries, and share/download actions.',
        };
    const query = homeSearch.trim().toLowerCase();
    const filteredLanguages = useMemo(
        () => supportedLanguages.filter((item) => languageLabels[item].toLowerCase().includes(query)),
        [query],
    );

    const currentCopy = journeyCopyByLanguage[language][journey];
    const currentScreenTitle = currentCopy.title;
    const currentStep = journey === 'unwell' ? unwellStep : journey === 'appointment' ? appointmentStep : aftercareStep;
    const totalSteps = journey === 'unwell' ? 5 : journey === 'appointment' ? 3 : journey === 'aftercare' ? 4 : 1;

    function addDiaryEntry(entry: Omit<DiaryEntry, 'id' | 'date'>) {
        setHealthDiary((current) => [
            {
                ...entry,
                id: createId('entry'),
                date: safeDate(),
            },
            ...current,
        ]);
    }

    function resetToHome() {
        setJourney('home');
        setUnwellStep(1);
        setAppointmentStep(1);
        setAftercareStep(1);
        setStatusMessage('');
    }

    async function useSampleVoiceInput() {
        setSymptomText(language === '中文' ? sampleSymptomChinese : sampleSymptomEnglish);
        setStatusMessage(copy.voiceStatus);
    }

    function fileToDataUrl(file: File) {
        return new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result));
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    async function handlePhotoUpload(file: File | undefined) {
        if (!file) {
            return;
        }

        const dataUrl = await fileToDataUrl(file);
        setPhotoDataUrl(dataUrl);
        setPhotoName(file.name);
        setStatusMessage(language === '中文' ? '图片已添加为辅助上下文。' : 'Photo added as supporting context.');
    }

    async function transcribeAudioBlob(blob: Blob, target: 'symptom' | 'appointment') {
        const audioDataUrl = await fileToDataUrl(new File([blob], 'symptom-voice.webm', { type: blob.type || 'audio/webm' }));
        setStatusMessage(language === '中文' ? '正在转写语音...' : 'Transcribing voice input...');

        const result = (await requestAssist({
            mode: 'transcribe',
            language,
            audioDataUrl,
        })) as TranscribeResult;

        const transcript = result.transcript.trim();
        if (transcript) {
            if (target === 'appointment') {
                setAppointmentNotes(transcript);
                setAppointmentStep(2);
                setStatusMessage(language === '中文' ? '就诊语音已转写。' : 'Appointment audio transcribed.');
                return;
            }

            setSymptomText((current) => [current.trim(), transcript].filter(Boolean).join('\n'));
            setStatusMessage(language === '中文' ? '语音已转写到输入框。' : 'Voice transcript added to the text box.');
            return;
        }

        setStatusMessage(language === '中文' ? '没有检测到可用语音内容。' : 'No usable speech was detected.');
    }

    async function toggleVoiceRecording(target: 'symptom' | 'appointment' = 'symptom') {
        if (isRecording) {
            mediaRecorderRef.current?.stop();
            setIsRecording(false);
            return;
        }

        if (!navigator.mediaDevices?.getUserMedia) {
            setStatusMessage(language === '中文' ? '当前浏览器不支持录音。' : 'Voice recording is not supported in this browser.');
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const recorder = new MediaRecorder(stream);
            recordingTargetRef.current = target;
            audioChunksRef.current = [];
            mediaRecorderRef.current = recorder;

            recorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            recorder.onstop = () => {
                stream.getTracks().forEach((track) => track.stop());
                const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
                void transcribeAudioBlob(blob, recordingTargetRef.current);
            };

            recorder.start();
            setIsRecording(true);
            setStatusMessage(language === '中文' ? '正在录音，再点一次停止。' : 'Recording. Tap again to stop.');
        } catch {
            setIsRecording(false);
            setStatusMessage(language === '中文' ? '无法使用麦克风，请检查浏览器权限。' : 'Could not access the microphone. Check browser permissions.');
        }
    }

    async function buildTranslation() {
        const result = (await requestAssist({
            mode: 'translate',
            language,
            text: symptomText,
            imageDataUrl: photoDataUrl,
            imageName: photoName,
        })) as TranslateResult;

        setTranslateResult(result);
        setOriginalDescription(result.originalText);
        setStatusMessage(copy.translationPrepared);
        return result;
    }

    async function buildCareSummary() {
        const result = (await requestAssist({
            mode: 'care_summary',
            language,
            text: symptomText,
            answers: unwellAnswers,
            note: translateResult?.englishText || buildEnglishFromInput(symptomText, language),
            imageDataUrl: photoDataUrl,
            imageName: photoName,
        })) as CareSummaryResult;

        setCareSummary(result);
        setStatusMessage(copy.careSummaryPrepared);
        return result;
    }

    async function buildAppointmentReport() {
        const result = (await requestAssist({
            mode: 'appointment_summary',
            language,
            text: appointmentNotes || sampleDoctorSentence,
        })) as AppointmentSummaryResult;

        setAppointmentResult(result);
        addDiaryEntry({
            type: 'Appointment report',
            title: 'Appointment report',
            summary: result.plainLanguageExplanation,
            details: `${result.transcript}\n\nKey information: ${result.keyInformation.join(', ')}`,
            shareText: formatAppointmentShareText(result),
        });
        setStatusMessage(language === '中文' ? '就诊报告已保存到健康日记。' : 'Appointment report saved to Health Diary.');
        return result;
    }

    async function buildAftercarePlan() {
        const result = (await requestAssist({
            mode: 'aftercare',
            language,
            text: '',
        })) as AftercareResult;

        setAftercareResult(result);
        addDiaryEntry({
            type: 'Medication plan',
            title: aftercareMedication.name,
            summary: result.medicationSchedule,
            details: result.shareableSummary,
            shareText: result.shareableSummary,
        });
        setStatusMessage(language === '中文' ? '用药计划已保存到健康日记。' : 'Medication plan saved to Health Diary.');
        return result;
    }

    function saveCareSummaryToDiary() {
        if (!careSummary) {
            setStatusMessage(language === '中文' ? '请先生成就医摘要。' : 'Generate a care summary first.');
            return;
        }

        addDiaryEntry({
            type: 'Symptom summary',
            title: 'Symptom summary',
            summary: careSummary.summary,
            details: careSummary.shareableSummary,
            shareText: careSummary.shareableSummary,
        });
        setStatusMessage(copy.savedToDiary);
    }

    async function copyText(text: string, message: string) {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setStatusMessage(message);
        window.setTimeout(() => setCopied(false), 1500);
    }

    function downloadTextFile(filename: string, content: string) {
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = filename;
        anchor.click();
        URL.revokeObjectURL(url);
        setStatusMessage(copy.downloadStarted);
    }

    const homeView = (
        <div className="space-y-4 animate-rise">
            <section className="rounded-[30px] bg-[#005EB8] p-4 text-white shadow-[0_16px_40px_rgba(0,94,184,0.24)]">
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-white/75">{copy.selectedLanguageLabel}</p>
                <p className="mt-2 text-lg font-bold">{languageLabels[language]}</p>
                <input
                    value={homeSearch}
                    onChange={(event: React.ChangeEvent<HTMLInputElement>) => setHomeSearch(event.target.value)}
                    placeholder={ui.searchLanguage}
                    className="mt-3 w-full rounded-[20px] border border-white/20 bg-white px-4 py-4 text-[17px] text-slate-900 outline-none placeholder:text-slate-400 focus:ring-4 focus:ring-white/30"
                />
                <div className="mt-3 flex flex-wrap gap-2">
                    {filteredLanguages.map((item) => (
                        <button
                            key={item}
                            type="button"
                            onClick={() => setLanguage(item)}
                            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${language === item ? 'border-white bg-white text-[#005EB8]' : 'border-white/25 bg-white/10 text-white hover:bg-white/15'}`}
                        >
                            {item}
                        </button>
                    ))}
                </div>
            </section>

            <div className="grid gap-3">
                <JourneyCard title={journeyCopyByLanguage[language].unwell.title} description={journeyCopyByLanguage[language].unwell.subtitle} icon="🩺" onClick={() => startJourney('unwell')} />
                <JourneyCard title={journeyCopyByLanguage[language].appointment.title} description={journeyCopyByLanguage[language].appointment.subtitle} icon="🗣️" onClick={() => startJourney('appointment')} />
                <JourneyCard title={journeyCopyByLanguage[language].aftercare.title} description={journeyCopyByLanguage[language].aftercare.subtitle} icon="🗂️" onClick={() => startJourney('aftercare')} />
            </div>

            <div className="rounded-[30px] border border-sky-200 bg-sky-50 p-4 text-slate-800">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#005EB8]">{copy.disclaimer}</p>
                <p className="mt-2 text-base leading-7">{copy.disclaimerBody}</p>
                <p className="mt-3 rounded-[20px] bg-white px-4 py-3 text-base font-semibold text-rose-700 ring-1 ring-rose-100">{copy.emergencyNotice}</p>
            </div>
        </div>
    );

    const unwellView = (
        <div className="space-y-4 animate-rise">
            {unwellStep === 1 && (
                <div className="space-y-4">
                    <div className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
                        <p className="nhs-screen-label">{journeyCopyByLanguage[language].unwell.title}</p>
                        <h2 className="mt-2 text-[26px] font-black leading-tight text-slate-900">{language === '中文' ? '你需要什么医疗帮助？' : 'What do you need medical support with?'}</h2>
                        <p className="mt-2 text-base leading-7 text-slate-500">{copy.typePrompt}</p>
                        <textarea
                            value={symptomText}
                            onChange={(event: React.ChangeEvent<HTMLTextAreaElement>) => setSymptomText(event.target.value)}
                            className="mt-4 min-h-[158px] w-full rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-4 text-[17px] leading-7 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-100"
                            placeholder={language === '中文' ? '用你自己的话描述你的感受。' : 'Type what you are feeling in your own words.'}
                        />
                        <div className="mt-4 grid gap-3">
                            <button type="button" onClick={() => void toggleVoiceRecording('symptom')} className={`nhs-secondary-button justify-center py-4 ${isRecording ? 'border-rose-300 bg-rose-50 text-rose-700' : ''}`}>
                                {isRecording ? (language === '中文' ? '停止录音并转写' : 'Stop and transcribe') : (language === '中文' ? '录音转文字' : 'Record voice to text')}
                            </button>
                            <button type="button" onClick={useSampleVoiceInput} className="nhs-secondary-button justify-center py-4">{copy.useSampleVoiceInput}</button>
                            <label className="nhs-secondary-button cursor-pointer justify-center py-4">
                                {photoName || copy.uploadPhoto}
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="sr-only"
                                    onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                                        void handlePhotoUpload(event.target.files?.[0]);
                                    }}
                                />
                            </label>
                        </div>
                        <div className="mt-4 rounded-[22px] border border-dashed border-sky-300 bg-sky-50 p-4 text-slate-700">
                            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#005EB8]">{copy.photoNoteTitle}</p>
                            <p className="mt-2 text-base leading-7">{language === '中文' ? '图片会和文字一起传给 API 做辅助理解，但不会用于医学图片诊断。' : 'The photo is sent with your text for supporting context, but it is not used for medical image diagnosis.'}</p>
                            {photoDataUrl && (
                                <img src={photoDataUrl} alt={photoName || 'Uploaded supporting context'} className="mt-3 max-h-36 w-full rounded-[18px] object-cover ring-1 ring-sky-100" />
                            )}
                        </div>
                    </div>
                </div>
            )}

            {unwellStep === 2 && (
                <div className="space-y-4">
                    <div className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
                        <p className="nhs-screen-label">{copy.convertToEnglish}</p>
                        <div className="mt-4 space-y-4 rounded-[24px] bg-slate-50 p-4">
                            <div>
                                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">{copy.originalUserDescription}</p>
                                <p className="mt-2 text-[17px] leading-8 text-slate-800">{translateResult?.originalText || originalDescription || symptomText}</p>
                            </div>
                            <div className="rounded-[20px] bg-white p-4 ring-1 ring-slate-200">
                                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#005EB8]">{copy.englishVersionForNHSStaff}</p>
                                <p className="mt-2 text-[17px] leading-8 text-slate-800">{translateResult?.englishText || buildEnglishFromInput(symptomText, language)}</p>
                            </div>
                            <div className="rounded-[20px] border border-sky-200 bg-sky-50 p-4 text-slate-700">
                                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#005EB8]">{copy.plainLanguageHelp}</p>
                                <p className="mt-2 text-base leading-7">{translateResult?.plainLanguageExplanation || (language === '中文' ? '清晰的英文版本可以帮助 NHS 工作人员快速理解主要问题。' : 'A clear English version helps NHS staff understand the main issue quickly.')}</p>
                            </div>
                            {translateResult?.imageContext && (
                                <div className="rounded-[20px] border border-slate-200 bg-white p-4 text-slate-700">
                                    <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">{language === '中文' ? '图片辅助信息' : 'Photo context'}</p>
                                    <p className="mt-2 text-base leading-7">{translateResult.imageContext}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <button type="button" onClick={buildTranslation} className="nhs-large-button w-full">{copy.translate}</button>
                </div>
            )}

            {unwellStep === 3 && (
                <div className="space-y-4">
                    <QuestionCard title={copy.howLong} options={language === '中文' ? ['不到一天', '几天', '几周', '几个月或几年'] : ['Less than a day', 'Several days', 'Weeks', 'Months or years']} value={unwellAnswers.duration} onChange={(value: string) => setUnwellAnswers((current) => ({ ...current, duration: value }))} />
                    <div className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
                        <p className="text-[22px] font-black leading-tight text-slate-900">{copy.discomfort}</p>
                        <p className="mt-2 text-base leading-7 text-slate-500">{copy.discomfortHelp}</p>
                        <div className="mt-4 grid grid-cols-5 gap-2">
                            {['1', '2', '3', '4', '5'].map((value) => (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() => setUnwellAnswers((current) => ({ ...current, discomfort: value }))}
                                    className={`rounded-2xl border px-3 py-4 text-lg font-black transition ${unwellAnswers.discomfort === value ? 'border-[#005EB8] bg-[#005EB8] text-white' : 'border-slate-200 bg-slate-50 text-slate-800'}`}
                                >
                                    {value}
                                </button>
                            ))}
                        </div>
                    </div>
                    <QuestionCard title={copy.urgentSymptoms} description={copy.urgentSymptomsExamples} options={language === '中文' ? ['是', '否'] : ['Yes', 'No']} value={unwellAnswers.urgent} onChange={(value: string) => setUnwellAnswers((current) => ({ ...current, urgent: value === '是' ? 'Yes' : value }))} />
                </div>
            )}

            {unwellStep === 4 && (
                <div className="space-y-4">
                    <div className="rounded-[32px] bg-[#005EB8] p-5 text-white shadow-[0_18px_50px_rgba(0,94,184,0.26)]">
                        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/70">{copy.careSummary}</p>
                        <h2 className="mt-3 text-3xl font-black tracking-tight">{careSummary?.suggestedNextStep ? copy.summaryReady : copy.prepareSummary}</h2>
                    </div>

                    <div className="grid gap-3">
                        <SummaryCard title={copy.originalUserDescription} value={translateResult?.originalText || symptomText || (language === '中文' ? '这里会显示用户原文。' : 'The original user description will appear here.')} />
                        <SummaryCard title={copy.englishVersionForNHSStaff} value={careSummary?.englishForNHSStaff || translateResult?.englishText || (language === '中文' ? '这里会显示供 NHS 工作人员查看的英文。' : 'The English version for NHS staff will appear here.')} />
                        <SummaryCard title={copy.summaryOfConcern} value={careSummary?.summary || (language === '中文' ? '继续后，这里会显示一段通俗摘要。' : 'A plain-language summary will appear here after you continue.')} />
                        <SummaryCard title={copy.suggestedNextStep} value={careSummary?.suggestedNextStep || (language === '中文' ? '根据你的回答，建议可能是药房、GP、NHS 111 或紧急 999。' : 'Pharmacy, GP, NHS 111, or Emergency 999 based on your answers.')} />
                        <SummaryCard title={copy.whyThisMayHelp} value={careSummary?.whyThisMayHelp || (language === '中文' ? '这可以帮助 NHS 工作人员快速了解问题，并帮助用户说清楚最重要的信息。' : 'It gives NHS staff a clear view of the problem and helps the user share the right information.')} />
                        <SummaryCard title={copy.safetyNote} value={careSummary?.safetyNote || (language === '中文' ? '本工具不能诊断。如果症状恶化或你感到明显不适，请使用 NHS 111，紧急情况拨打 999。' : 'This tool cannot diagnose you. If symptoms worsen or you feel seriously unwell, use NHS 111 or call 999 in an emergency.')} />
                    </div>

                    <button type="button" onClick={buildCareSummary} className="nhs-large-button w-full">{language === '中文' ? '获取就医摘要' : 'Get care summary'}</button>
                </div>
            )}

            {unwellStep === 5 && (
                <div className="space-y-4">
                    <div className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
                        <p className="nhs-screen-label">{copy.shareSave}</p>
                        <div className="mt-4 rounded-[24px] bg-slate-50 p-4 text-[16px] leading-7 text-slate-800">
                            {careSummary?.shareableSummary || (language === '中文' ? '先生成就医摘要，才能创建可分享版本。' : 'Generate a care summary to create a shareable version for GP or family.')}
                        </div>
                    </div>

                    <div className="grid gap-3">
                        <button type="button" onClick={() => careSummary && copyText(careSummary.shareableSummary, copy.summaryCopied)} className="nhs-action">{ui.copySummary}</button>
                        <button type="button" onClick={() => careSummary && downloadTextFile('nhs-access-summary.txt', careSummary.shareableSummary)} className="nhs-action">{ui.downloadSummary}</button>
                        <button type="button" onClick={() => careSummary && copyText(careSummary.shareableSummary, copy.sharedSummaryPrepared)} className="nhs-action">{ui.shareWith}</button>
                        <button type="button" onClick={saveCareSummaryToDiary} className="nhs-action">{ui.saveToDiary}</button>
                    </div>

                    <div className="rounded-[28px] border border-sky-200 bg-sky-50 p-4 text-slate-800">
                        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#005EB8]">{copy.healthDiary}</p>
                        <p className="mt-2 text-base leading-7">{copy.entriesStoredLocally}</p>
                    </div>
                </div>
            )}
        </div>
    );

    const appointmentView = (
        <div className="space-y-4 animate-rise">
            {appointmentStep === 1 && (
                <div className="space-y-4">
                    <div className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
                        <p className="nhs-screen-label">{copy.appointmentSupport}</p>
                        <h2 className="mt-2 text-[26px] font-black leading-tight text-slate-900">{copy.helpWhileAtDoctorAppointment}</h2>
                        <p className="mt-3 text-[17px] leading-7 text-slate-600">{language === '中文' ? '用于在就诊过程中提供翻译、转写和记忆支持。' : 'This is for translation, transcription, and memory support during the appointment.'}</p>
                    </div>

                    <div className="grid gap-3">
                        <button type="button" onClick={() => { void toggleVoiceRecording('appointment'); }} className="nhs-action">{isRecording ? (language === '中文' ? '停止转写' : 'Stop transcription') : copy.startTranscription}</button>
                        <button type="button" onClick={() => { setAppointmentNotes(language === '中文' ? '医生说明：每周使用两次药用洗发水，持续六周。' : 'Doctor noted: medicated shampoo twice a week for six weeks.'); setAppointmentStep(2); setStatusMessage(language === '中文' ? '已手动添加医生笔记。' : 'Manual notes added.'); }} className="nhs-action">{copy.addDoctorNotesManually}</button>
                        <button type="button" onClick={() => setAppointmentStep(2)} className="nhs-action">{copy.showPreviousCareSummary}</button>
                    </div>

                    {healthDiary.length > 0 && (
                        <div className="rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm">
                            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#005EB8]">{copy.previousCareSummary}</p>
                            <p className="mt-2 text-[16px] leading-7 text-slate-700">{healthDiary[0].summary}</p>
                        </div>
                    )}
                </div>
            )}

            {appointmentStep === 2 && (
                <div className="space-y-4">
                    <div className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
                        <p className="nhs-screen-label">{copy.liveUnderstanding}</p>
                        <div className="mt-4 space-y-4 rounded-[24px] bg-slate-50 p-4 text-[17px] leading-8 text-slate-800">
                            <div>
                                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">{copy.doctorSaid}</p>
                                <p className="mt-2">“{appointmentNotes || sampleDoctorSentence}”</p>
                            </div>
                            <SummaryCard title={copy.englishTranscript} value={appointmentResult?.transcript || appointmentNotes || sampleDoctorSentence} />
                            <SummaryCard title={copy.translationIntoSelectedLanguage} value={appointmentResult?.translation || mockTranslate(appointmentNotes || sampleDoctorSentence, language)} />
                            <SummaryCard title={copy.plainLanguageExplanation} value={appointmentResult?.plainLanguageExplanation || (language === '中文' ? '医生在给出治疗说明和后续计划。' : 'The doctor is giving a treatment instruction and follow-up plan.')} />
                            <div className="rounded-[20px] bg-white p-4 ring-1 ring-slate-200">
                                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#005EB8]">{copy.keyInformation}</p>
                                <ul className="mt-3 space-y-2 text-[16px] leading-7 text-slate-700">
                                    {(appointmentResult?.keyInformation || (language === '中文' ? ['使用药用洗发水', '每周两次', '持续六周', '若症状加重请寻求帮助'] : ['Use medicated shampoo', 'Twice a week', 'Continue for six weeks', 'Seek help if symptoms get worse'])).map((item) => (
                                        <li key={item} className="flex gap-3"><span className="mt-2 h-2 w-2 rounded-full bg-[#005EB8]" />{item}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                    <button type="button" onClick={async () => { const result = await buildAppointmentReport(); setStatusMessage(language === '中文' ? '已生成就诊报告。' : 'Appointment report generated.'); setAppointmentResult(result); setAppointmentStep(3); }} className="nhs-large-button w-full">{copy.generateReport}</button>
                </div>
            )}

            {appointmentStep === 3 && (
                <div className="space-y-4">
                    <div className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
                        <p className="nhs-screen-label">{copy.generatedAppointmentReport}</p>
                        <div className="mt-4 space-y-3 rounded-[24px] bg-slate-50 p-4 text-[16px] leading-7 text-slate-800">
                            <SummaryCard title={copy.whatDoctorSaid} value={appointmentResult?.transcript || appointmentNotes || sampleDoctorSentence} />
                            <SummaryCard title={copy.medicationOrTreatmentInstructions} value={appointmentResult?.plainLanguageExplanation || (language === '中文' ? '按照医生的说明使用该治疗。' : 'Use the treatment as explained by the doctor.')} />
                            <SummaryCard title={copy.followUpActions} value={(appointmentResult?.aftercareActions || (language === '中文' ? ['遵循治疗计划', '如果症状加重再回来复诊'] : ['Follow the treatment plan', 'Return if symptoms worsen'])).join(' • ')} />
                            <SummaryCard title={copy.questionsToAsk} value={language === '中文' ? '我需要注意哪些副作用？我什么时候回来复诊？如果漏了一次怎么办？' : 'What side effects should I watch for? When should I come back? What if I miss a dose?'} />
                            <SummaryCard title={copy.whenToSeekUrgentHelp} value={appointmentResult?.urgentHelpWarning || (language === '中文' ? '如果出现呼吸问题、大量出血、突然无力或明显加重，请立即寻求紧急帮助。' : 'If you develop breathing problems, heavy bleeding, sudden weakness, or severe worsening, seek urgent help.')} />
                        </div>
                    </div>

                    <button type="button" onClick={() => appointmentResult && copyText(formatAppointmentShareText(appointmentResult), language === '中文' ? '就诊报告已保存到健康日记并已复制。' : 'Appointment report saved to Health Diary and copied.')} className="nhs-action">{copy.saveReportToHealthDiary}</button>
                </div>
            )}
        </div>
    );

    const aftercareView = (
        <div className="space-y-4 animate-rise">
            {aftercareStep === 1 && (
                <div className="space-y-4">
                    <div className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
                        <p className="nhs-screen-label">{copy.aftercareDashboard}</p>
                        <h2 className="mt-2 text-[26px] font-black leading-tight text-slate-900">{copy.reviewWhatHappenedAndNext}</h2>
                    </div>

                    <div className="grid gap-3">
                        <JourneyCard title={copy.latestAppointmentReport} description={language === '中文' ? '回顾医生说了什么，并把它放在身边。' : 'Review what the doctor said and keep it nearby.'} icon="📄" onClick={() => setAftercareStep(3)} />
                        <JourneyCard title={copy.medicationSchedule} description={language === '中文' ? '把用药计划放在同一个清晰的位置。' : 'See the plan in one clear place.'} icon="💊" onClick={() => setAftercareStep(2)} />
                        <JourneyCard title={copy.followUpReminders} description={language === '中文' ? '记住复诊、笔记和下一步。' : 'Remember appointments, notes, and next steps.'} icon="⏰" onClick={() => setAftercareStep(3)} />
                        <JourneyCard title={copy.healthDiary} description={language === '中文' ? '打开已保存的症状摘要和报告。' : 'Open saved symptom summaries and reports.'} icon="🗃️" onClick={() => setAftercareStep(3)} />
                        <JourneyCard title={copy.shareInformation} description={language === '中文' ? '把细节复制或下载给家人和照护者。' : 'Copy or download details for family and carers.'} icon="🔗" onClick={() => setAftercareStep(4)} />
                    </div>
                </div>
            )}

            {aftercareStep === 2 && (
                <div className="space-y-4">
                    <div className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
                        <p className="nhs-screen-label">{copy.medicationSchedule}</p>
                        <div className="mt-4 space-y-3 rounded-[24px] bg-slate-50 p-4 text-[16px] leading-7 text-slate-800">
                            <SummaryCard title={language === '中文' ? '药物名称' : 'Medication name'} value={aftercareMedication.name} />
                            <SummaryCard title={language === '中文' ? '剂量 / 说明' : 'Dose / instruction'} value={aftercareMedication.instruction} />
                            <SummaryCard title={language === '中文' ? '频率' : 'Frequency'} value={aftercareMedication.frequency} />
                            <SummaryCard title={language === '中文' ? '时间或日期' : 'Time or day'} value={aftercareMedication.duration} />
                            <SummaryCard title={language === '中文' ? '翻译后的说明' : 'Translated instruction'} value={mockTranslate(`${aftercareMedication.instruction}. ${aftercareMedication.frequency}. ${aftercareMedication.duration}.`, language)} />
                        </div>
                    </div>

                    <button type="button" onClick={async () => { const result = await buildAftercarePlan(); setStatusMessage(language === '中文' ? '用药计划已保存。' : 'Medication plan saved.'); setAftercareResult(result); }} className="nhs-large-button w-full">{language === '中文' ? '保存用药计划' : 'Save medication plan'}</button>
                </div>
            )}

            {aftercareStep === 3 && (
                <div className="space-y-4">
                    <div className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
                        <p className="nhs-screen-label">{copy.healthDiary}</p>
                        <div className="mt-4 space-y-3">
                            {healthDiary.length === 0 && <p className="rounded-[24px] bg-slate-50 p-4 text-[16px] leading-7 text-slate-600">{copy.noSavedEntriesYet}</p>}
                            {healthDiary.map((entry) => (
                                <div key={entry.id} className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{entry.date} · {entry.type}</p>
                                    <p className="mt-2 text-lg font-bold text-slate-900">{entry.title}</p>
                                    <p className="mt-2 text-[16px] leading-7 text-slate-700">{entry.summary}</p>
                                    <div className="mt-4 flex flex-wrap gap-2">
                                        <button type="button" onClick={() => copyText(entry.shareText, `${entry.type} copied.`)} className="nhs-pill">{ui.viewDetails}</button>
                                        <button type="button" onClick={() => copyText(entry.shareText, `${entry.type} copied for sharing.`)} className="nhs-pill">{ui.shareSummary}</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {aftercareStep === 4 && (
                <div className="space-y-4">
                    <div className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
                        <p className="nhs-screen-label">{copy.shareSave}</p>
                        <div className="mt-4 rounded-[24px] bg-slate-50 p-4 text-[16px] leading-7 text-slate-800">
                            {(aftercareResult?.shareableSummary || formatJournalText(healthDiary) || (language === '中文' ? '先创建摘要，然后就可以与他人分享。' : 'Create a summary to share it with others.')).split('\n').map((line) => <p key={line}>{line}</p>)}
                        </div>
                    </div>

                    <div className="grid gap-3">
                        <button type="button" onClick={() => downloadTextFile('nhs-access-companion-summary.txt', aftercareResult?.shareableSummary || formatJournalText(healthDiary))} className="nhs-action">{copy.downloadAsTextFile}</button>
                        <button type="button" onClick={() => copyText(aftercareResult?.shareableSummary || formatJournalText(healthDiary), language === '中文' ? '已复制给家人。' : 'Copied for family.')} className="nhs-action">{ui.copyForFamily}</button>
                        <button type="button" onClick={() => copyText(aftercareResult?.shareableSummary || formatJournalText(healthDiary), language === '中文' ? '已复制给 GP。' : 'Copied for GP.')} className="nhs-action">{ui.copyForGP}</button>
                        <button type="button" onClick={() => copyText(aftercareResult?.shareableSummary || formatJournalText(healthDiary), language === '中文' ? '摘要已分享。' : 'Summary shared.')} className="nhs-action">{ui.shareSummary}</button>
                    </div>
                </div>
            )}
        </div>
    );

    return (
        <main className="min-h-screen overflow-hidden bg-transparent text-slate-900">
            <div className="mx-auto flex min-h-screen max-w-[760px] px-4 py-4 lg:items-center lg:px-8 lg:py-8">
                <section className="flex min-h-[calc(100vh-2rem)] w-full items-center justify-center">
                    <div className="relative flex w-full max-w-[440px] items-center justify-center">
                        <div className="absolute -inset-8 rounded-[42px] bg-sky-400/10 blur-3xl" />
                        <div className="relative h-[844px] w-[390px] overflow-hidden rounded-[44px] border-[10px] border-slate-900 bg-[#f5f9ff] shadow-[0_30px_90px_rgba(15,23,42,0.28)] ring-1 ring-white/60">
                            <div className="absolute left-1/2 top-0 z-20 h-7 w-40 -translate-x-1/2 rounded-b-[1.6rem] bg-slate-900" />
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.85),transparent_38%),linear-gradient(180deg,rgba(0,94,184,0.05),transparent_36%)]" />

                            <div className="relative z-10 flex h-full flex-col">
                                <header className="px-5 pb-3 pt-12">
                                    <div className="flex items-center justify-between gap-3 text-xs font-semibold text-slate-500">
                                        <span>NHS Access Companion</span>
                                        <div className="flex items-center gap-2">
                                            {journey !== 'home' && <button type="button" onClick={resetToHome} className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">{ui.home}</button>}
                                            <span>{currentScreenTitle}</span>
                                        </div>
                                    </div>
                                    <div className="mt-3 flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#005EB8] text-base font-black text-white shadow-lg shadow-sky-900/20">NHS</div>
                                            <div>
                                                <p className="text-sm font-medium text-slate-500">{copy.accessibilityPrototype}</p>
                                                <h1 className="text-xl font-black tracking-tight text-slate-900">{currentCopy.title}</h1>
                                            </div>
                                        </div>
                                        <div className="rounded-[18px] bg-slate-100 px-3 py-2 text-right text-xs font-semibold text-slate-600">
                                            <p>{languageLabels[language]}</p>
                                            <p>{currentStep}/{totalSteps}</p>
                                        </div>
                                    </div>
                                </header>

                                <div className="flex-1 overflow-y-auto px-5 pb-4 pt-1">
                                    {journey === 'home' && homeView}
                                    {journey === 'unwell' && unwellView}
                                    {journey === 'appointment' && appointmentView}
                                    {journey === 'aftercare' && aftercareView}
                                </div>

                                {journey !== 'home' && (
                                    <footer className="px-5 pb-5 pt-1">
                                        <div className="rounded-[28px] bg-white/95 px-4 py-4 shadow-[0_10px_30px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
                                            <div className="space-y-3">
                                                <div>
                                                    <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">{currentCopy.title}</p>
                                                    <p className="mt-1 text-base font-medium text-slate-700">{currentCopy.subtitle}</p>
                                                </div>
                                                {statusMessage && <div className="rounded-2xl bg-sky-50 px-4 py-3 text-sm font-medium text-sky-800">{statusMessage}</div>}
                                                <div className="flex gap-3">
                                                    <button type="button" onClick={goBack} className="nhs-secondary-button flex-1">{copy.back}</button>
                                                    {journey === 'unwell' && unwellStep < 5 ? (
                                                        <button type="button" onClick={goNext} className="nhs-large-button flex-1">{ui.continue}</button>
                                                    ) : journey === 'appointment' && appointmentStep < 3 ? (
                                                        <button type="button" onClick={goNext} className="nhs-large-button flex-1">{ui.continue}</button>
                                                    ) : journey === 'aftercare' && aftercareStep < 4 ? (
                                                        <button type="button" onClick={goNext} className="nhs-large-button flex-1">{ui.continue}</button>
                                                    ) : (
                                                        <button type="button" onClick={resetToHome} className="nhs-large-button flex-1">{ui.home}</button>
                                                    )}
                                                </div>
                                                {copied && <p className="text-center text-sm font-semibold text-emerald-700">{copy.copiedToClipboard}</p>}
                                            </div>
                                        </div>
                                    </footer>
                                )}
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );

    function goNext() {
        if (journey === 'unwell') {
            if (unwellStep === 1) {
                void buildTranslation();
                setUnwellStep(2);
                return;
            }
            if (unwellStep === 2) {
                setUnwellStep(3);
                return;
            }
            if (unwellStep === 3) {
                void buildCareSummary();
                setUnwellStep(4);
                return;
            }
            if (unwellStep === 4) {
                setUnwellStep(5);
                return;
            }
            resetToHome();
            return;
        }

        if (journey === 'appointment') {
            if (appointmentStep === 1) {
                setAppointmentStep(2);
                return;
            }
            if (appointmentStep === 2) {
                void buildAppointmentReport();
                setAppointmentStep(3);
                return;
            }
            resetToHome();
            return;
        }

        if (journey === 'aftercare') {
            if (aftercareStep === 1) {
                setAftercareStep(2);
                return;
            }
            if (aftercareStep === 2) {
                void buildAftercarePlan();
                setAftercareStep(3);
                return;
            }
            if (aftercareStep === 3) {
                setAftercareStep(4);
                return;
            }
            resetToHome();
        }
    }

    function goBack() {
        if (journey === 'unwell') {
            setUnwellStep((current) => Math.max(1, current - 1));
            if (unwellStep === 1) {
                resetToHome();
            }
            return;
        }

        if (journey === 'appointment') {
            setAppointmentStep((current) => Math.max(1, current - 1));
            if (appointmentStep === 1) {
                resetToHome();
            }
            return;
        }

        if (journey === 'aftercare') {
            setAftercareStep((current) => Math.max(1, current - 1));
            if (aftercareStep === 1) {
                resetToHome();
            }
        }
    }

    function startJourney(nextJourney: Journey) {
        setJourney(nextJourney);
        setStatusMessage('');
        if (nextJourney === 'unwell') {
            setUnwellStep(1);
            setAppointmentStep(1);
            setAftercareStep(1);
            setSymptomText(language === '中文' ? sampleSymptomChinese : sampleSymptomEnglish);
            setOriginalDescription(language === '中文' ? sampleSymptomChinese : sampleSymptomEnglish);
            setTranslateResult(null);
            setCareSummary(null);
            setPhotoDataUrl('');
            setPhotoName('');
            setIsRecording(false);
        }
        if (nextJourney === 'appointment') {
            setAppointmentStep(1);
            setAftercareStep(1);
            setAppointmentNotes('');
            setAppointmentResult(null);
        }
        if (nextJourney === 'aftercare') {
            setAftercareStep(1);
        }
    }

}

function formatAppointmentShareText(result: AppointmentSummaryResult) {
    return [
        `Transcript: ${result.transcript}`,
        `Translation: ${result.translation}`,
        `Plain language: ${result.plainLanguageExplanation}`,
        `Key information: ${result.keyInformation.join('; ')}`,
        `Aftercare actions: ${result.aftercareActions.join('; ')}`,
        `Urgent help: ${result.urgentHelpWarning}`,
    ].join('\n');
}

function JourneyCard({ title, description, icon, onClick }: { title: string; description: string; icon: string; onClick: () => void; }) {
    return (
        <button type="button" onClick={onClick} className="nhs-action items-start gap-4 text-left">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-2xl">{icon}</span>
            <span className="flex-1">
                <span className="block text-[18px] font-black text-slate-900">{title}</span>
                <span className="mt-1 block text-base font-medium leading-7 text-slate-600">{description}</span>
            </span>
            <span className="pt-1 text-slate-400">›</span>
        </button>
    );
}

function SummaryCard({ title, value }: { title: string; value: string; }) {
    return (
        <div className="rounded-[20px] bg-white p-4 ring-1 ring-slate-200">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#005EB8]">{title}</p>
            <p className="mt-2 text-[16px] leading-7 text-slate-800">{value}</p>
        </div>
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
        <section className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
            <p className="text-[22px] font-black leading-tight text-slate-900">{title}</p>
            {description && <p className="mt-2 text-base leading-7 text-slate-500">{description}</p>}
            <div className="mt-4 grid gap-2">
                {options.map((option) => (
                    <button
                        key={option}
                        type="button"
                        onClick={() => onChange(option)}
                        className={`rounded-2xl border px-4 py-4 text-left text-[16px] font-semibold transition focus:outline-none focus:ring-4 focus:ring-sky-100 ${value === option ? 'border-[#005EB8] bg-[#005EB8] text-white shadow-lg shadow-sky-900/15' : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-sky-300 hover:bg-white'
                            }`}
                    >
                        {option}
                    </button>
                ))}
            </div>
        </section>
    );
}

export default App;
