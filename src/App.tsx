import { useMemo, useState } from 'react';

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

type AssistMode = 'translate' | 'care_summary' | 'appointment_summary' | 'simplify' | 'aftercare';

type AssistPayload = {
    mode: AssistMode;
    language: Language;
    text?: string;
    answers?: Record<string, string | number | boolean>;
    note?: string;
};

type TranslateResult = {
    originalText: string;
    englishText: string;
    translatedText: string;
    plainLanguageExplanation: string;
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

type AssistResult = TranslateResult | CareSummaryResult | AppointmentSummaryResult | AftercareResult;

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
    const [appointmentNotes, setAppointmentNotes] = useState('');
    const [appointmentResult, setAppointmentResult] = useState<AppointmentSummaryResult | null>(null);
    const [aftercareResult, setAftercareResult] = useState<AftercareResult | null>(null);
    const [healthDiary, setHealthDiary] = useState<DiaryEntry[]>([]);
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

    const featurePanel = useMemo(() => {
        if (journey === 'home') {
            return currentCopy.features;
        }

        if (journey === 'unwell' && unwellStep === 1) {
            return currentCopy.features;
        }

        if (journey === 'unwell' && unwellStep === 2) {
            return language === '中文'
                ? ['原始语言输入', '供 NHS 工作人员查看的英文转换', '模拟翻译兜底']
                : ['Original language input', 'English conversion for NHS staff', 'Mock translation fallback'];
        }

        if (journey === 'unwell' && unwellStep === 3) {
            return language === '中文'
                ? ['简单问题', '1–5 不适程度量表', '紧急症状检查']
                : ['Simple questions', '1–5 discomfort scale', 'Urgent symptoms check'];
        }

        if (journey === 'unwell' && unwellStep >= 4) {
            return language === '中文'
                ? ['就医摘要', '安全分流', '分享并保存']
                : ['Care summary', 'Safe routing', 'Share and save'];
        }

        if (journey === 'appointment' && appointmentStep === 1) {
            return currentCopy.features;
        }

        if (journey === 'appointment' && appointmentStep === 2) {
            return language === '中文'
                ? ['语音转文字支持', '翻译', '通俗解释', '关键信息提取']
                : ['Speech-to-text support', 'Translation', 'Plain language explanation', 'Key information extraction'];
        }

        if (journey === 'appointment' && appointmentStep === 3) {
            return language === '中文'
                ? ['生成报告', '保存到健康日记', '与照护者分享']
                : ['Generate report', 'Save to Health Diary', 'Share with carers'];
        }

        if (journey === 'aftercare' && aftercareStep === 1) {
            return currentCopy.features;
        }

        if (journey === 'aftercare' && aftercareStep === 2) {
            return language === '中文'
                ? ['药物名称', '剂量与时间', '翻译后的说明']
                : ['Medication name', 'Dose and timing', 'Translated instruction'];
        }

        if (journey === 'aftercare' && aftercareStep === 3) {
            return language === '中文'
                ? ['健康日记条目', '查看详情', '分享已保存的笔记']
                : ['Health Diary entries', 'View details', 'Share saved notes'];
        }

        return language === '中文'
            ? ['下载摘要', '复制给家人或 GP', '分享摘要']
            : ['Download summary', 'Copy for family or GP', 'Share summary'];
    }, [aftercareStep, appointmentStep, currentCopy.features, journey, language, unwellStep]);

    const currentEntriesByType = useMemo(() => ({
        symptom: healthDiary.filter((entry) => entry.type === 'Symptom summary'),
        report: healthDiary.filter((entry) => entry.type === 'Appointment report'),
        medication: healthDiary.filter((entry) => entry.type === 'Medication plan'),
    }), [healthDiary]);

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

    async function buildTranslation() {
        const result = (await requestAssist({
            mode: 'translate',
            language,
            text: symptomText,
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
            text: translateResult?.englishText || buildEnglishFromInput(symptomText, language),
            answers: unwellAnswers,
        })) as CareSummaryResult;

        setCareSummary(result);
        addDiaryEntry({
            type: 'Symptom summary',
            title: 'Symptom summary',
            summary: result.summary,
            details: result.shareableSummary,
            shareText: result.shareableSummary,
        });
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
            <div className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
                <p className="nhs-screen-label">{copy.welcome}</p>
                <h2 className="mt-2 text-[26px] font-black leading-tight text-slate-900">{copy.typePrompt}</h2>
                <p className="mt-3 text-base leading-7 text-slate-600">{copy.unwellDemo}</p>
            </div>

            <div className="rounded-[30px] border border-sky-200 bg-sky-50 p-4 text-slate-800">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#005EB8]">{copy.disclaimer}</p>
                <p className="mt-2 text-base leading-7">{copy.disclaimerBody}</p>
                <p className="mt-3 rounded-[20px] bg-white px-4 py-3 text-base font-semibold text-rose-700 ring-1 ring-rose-100">{copy.emergencyNotice}</p>
                <p className="mt-3 text-sm leading-6 text-slate-500">{copy.photoNoteBody}</p>
            </div>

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
                <button type="button" onClick={() => setStatusMessage(copy.changeLanguage)} className="nhs-secondary-button mt-3 justify-center py-4 text-[#005EB8]">{ui.changeLanguage}</button>
            </section>

            <div className="grid gap-3">
                <JourneyCard title={journeyCopyByLanguage[language].unwell.title} description={journeyCopyByLanguage[language].unwell.subtitle} icon="🩺" onClick={() => startJourney('unwell')} />
                <JourneyCard title={journeyCopyByLanguage[language].appointment.title} description={journeyCopyByLanguage[language].appointment.subtitle} icon="🗣️" onClick={() => startJourney('appointment')} />
                <JourneyCard title={journeyCopyByLanguage[language].aftercare.title} description={journeyCopyByLanguage[language].aftercare.subtitle} icon="🗂️" onClick={() => startJourney('aftercare')} />
            </div>
        </div>
    );
    <button type="button" onClick={buildTranslation} className="nhs-large-button w-full">{copy.translate}</button>
    const unwellView = (
        <div className="space-y-4 animate-rise">
            {unwellStep === 1 && (
                <div className="space-y-4">
                    <div className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
                        <QuestionCard title={copy.howLong} options={language === '中文' ? ['不到一天', '几天', '几周', '几个月或几年'] : ['Less than a day', 'Several days', 'Weeks', 'Months or years']} value={unwellAnswers.duration} onChange={(value: string) => setUnwellAnswers((current) => ({ ...current, duration: value }))} />
                        <h2 className="mt-2 text-[26px] font-black leading-tight text-slate-900">{language === '中文' ? '你需要什么医疗帮助？' : 'What do you need medical support with?'}</h2>
                        <p className="text-[22px] font-black leading-tight text-slate-900">{copy.discomfort}</p>
                        <p className="mt-2 text-base leading-7 text-slate-500">{copy.discomfortHelp}</p>
                        <textarea
                            value={symptomText}
                            onChange={(event: React.ChangeEvent<HTMLTextAreaElement>) => setSymptomText(event.target.value)}
                            className="mt-4 min-h-[158px] w-full rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-4 text-[17px] leading-7 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-100"
                            placeholder={language === '中文' ? '用你自己的话描述你的感受。' : 'Type what you are feeling in your own words.'}
                        />
                        <p className="mt-3 text-sm leading-6 text-slate-500">{language === '中文' ? '照片可以帮助你解释问题，但这个工具不会根据图片做诊断。' : 'Photos can help you explain the problem, but this tool does not diagnose from images.'}</p>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                        <button type="button" onClick={() => setStatusMessage(copy.typingStatus)} className="nhs-secondary-button justify-center py-4">{copy.type}</button>
                        <button type="button" onClick={useSampleVoiceInput} className="nhs-secondary-button justify-center py-4">{copy.useSampleVoiceInput}</button>
                        <button type="button" onClick={() => setStatusMessage(copy.photoStatus)} className="nhs-secondary-button justify-center py-4">{copy.uploadPhoto}</button>
                    </div>

                    <div className="rounded-[26px] border border-dashed border-sky-300 bg-sky-50 p-4 text-slate-700">
                        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#005EB8]">{copy.mockPhotoUploader}</p>
                        <p className="mt-2 text-base leading-7">{copy.photoSupportOnly}</p>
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
                        <button type="button" onClick={() => careSummary && copyText(careSummary.shareableSummary, copy.savedToDiary)} className="nhs-action">{ui.saveToDiary}</button>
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
                        <button type="button" onClick={() => { setAppointmentNotes(sampleDoctorSentence); setAppointmentStep(2); setStatusMessage(language === '中文' ? '转写已开始。' : 'Transcription started.'); }} className="nhs-action">{copy.startTranscription}</button>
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
                    <button type="button" onClick={async () => { const result = await buildAppointmentReport(); setStatusMessage(language === '中文' ? '已生成就诊报告。' : 'Appointment report generated.'); setAppointmentResult(result); }} className="nhs-large-button w-full">{copy.generateReport}</button>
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
            <div className="mx-auto flex min-h-screen max-w-[1600px] flex-col gap-8 px-4 py-4 lg:flex-row lg:items-center lg:px-8 lg:py-8">
                <section className="flex min-h-[calc(100vh-2rem)] flex-1 items-center justify-center">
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
                                            <p>{journey === 'home' ? '1/1' : `${journey === 'unwell' ? unwellStep : journey === 'appointment' ? appointmentStep : aftercareStep}/4`}</p>
                                        </div>
                                    </div>
                                </header>

                                <div className="flex-1 overflow-y-auto px-5 pb-4 pt-1">
                                    {journey === 'home' && homeView}
                                    {journey === 'unwell' && unwellView}
                                    {journey === 'appointment' && appointmentView}
                                    {journey === 'aftercare' && aftercareView}
                                </div>

                                <footer className="px-5 pb-5 pt-1">
                                    <div className="rounded-[28px] bg-white/95 px-4 py-4 shadow-[0_10px_30px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
                                        <div className="space-y-3">
                                            <div>
                                                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">{currentCopy.title}</p>
                                                <p className="mt-1 text-base font-medium text-slate-700">{currentCopy.subtitle}</p>
                                            </div>
                                            {statusMessage && <div className="rounded-2xl bg-sky-50 px-4 py-3 text-sm font-medium text-sky-800">{statusMessage}</div>}
                                            <div className="flex gap-3">
                                                {journey !== 'home' && <button type="button" onClick={goBack} className="nhs-secondary-button flex-1">{copy.back}</button>}
                                                {journey === 'home' ? (
                                                    <button type="button" onClick={() => startJourney('unwell')} className="nhs-large-button flex-1">{ui.start}</button>
                                                ) : journey === 'unwell' && unwellStep < 5 ? (
                                                    <button type="button" onClick={goNext} className="nhs-large-button flex-1">{ui.continue}</button>
                                                ) : journey === 'appointment' && appointmentStep < 3 ? (
                                                    <button type="button" onClick={goNext} className="nhs-large-button flex-1">{ui.continue}</button>
                                                ) : journey === 'aftercare' && aftercareStep < 4 ? (
                                                    <button type="button" onClick={goNext} className="nhs-large-button flex-1">{ui.continue}</button>
                                                ) : (
                                                    <button type="button" onClick={resetToHome} className="nhs-large-button flex-1">{ui.start}</button>
                                                )}
                                            </div>
                                            {copied && <p className="text-center text-sm font-semibold text-emerald-700">{copy.copiedToClipboard}</p>}
                                        </div>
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
                                <p className="nhs-screen-label">{copy.featurePanel}</p>
                                <h2 className="mt-2 text-4xl font-black tracking-tight text-slate-900">{journey === 'home' ? copy.designedForDigitalInclusion : currentCopy.title}</h2>
                            </div>
                            <div className="hidden rounded-[24px] bg-[#005EB8] px-4 py-3 text-right text-white md:block">
                                <p className="text-xs uppercase tracking-[0.2em] text-white/70">{copy.currentJourney}</p>
                                <p className="mt-1 text-2xl font-black">{journey === 'home' ? copy.homeDemo : journey === 'unwell' ? copy.unwellDemo : journey === 'appointment' ? copy.appointmentDemo : copy.aftercareDemo}</p>
                            </div>
                        </div>

                        <div className="mt-6 rounded-[28px] bg-slate-950 p-5 text-white shadow-[0_18px_48px_rgba(15,23,42,0.22)]">
                            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-white/60">{copy.whatThisScreenHighlights}</p>
                            <ul className="mt-4 space-y-3">
                                {featurePanel.map((item) => (
                                    <li key={item} className="flex items-start gap-3 text-lg leading-8 text-slate-100">
                                        <span className="mt-2 inline-flex h-3 w-3 rounded-full bg-[#84C7FF]" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="mt-6 grid gap-4 md:grid-cols-2">
                            <div className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm">
                                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">{copy.journeyIntent}</p>
                                <p className="mt-2 text-lg leading-8 text-slate-700">{language === '中文' ? '这是一个为在 NHS 就医前、就医中和就医后需要简单、低门槛支持的人设计的引导式健康助手。' : 'A guided healthcare companion for people who need simple, low-friction support before, during, and after NHS care.'}</p>
                            </div>
                            <div className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm">
                                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">{copy.apiReadiness}</p>
                                <p className="mt-2 text-lg leading-8 text-slate-700">{copy.apiReadyCopy}</p>
                            </div>
                        </div>

                        <div className="mt-6 rounded-[28px] border border-dashed border-sky-300 bg-sky-50 p-5">
                            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#005EB8]">{copy.currentDemoState}</p>
                            <p className="mt-3 text-xl font-bold text-slate-900">{journey === 'home' ? copy.homeDemo : currentCopy.title}</p>
                            <p className="mt-2 text-[16px] leading-7 text-slate-700">
                                {journey === 'home' && copy.demoStateHome}
                                {journey === 'unwell' && copy.demoStateUnwell}
                                {journey === 'appointment' && copy.demoStateAppointment}
                                {journey === 'aftercare' && copy.demoStateAftercare}
                            </p>
                        </div>
                    </div>
                </aside>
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
        }
        if (nextJourney === 'appointment') {
            setAppointmentStep(1);
            setAftercareStep(1);
            setAppointmentNotes('');
            setAppointmentResult(null);
        }
        if (nextJourney === 'aftercare') {
            setAftercareStep(1);
            setAftercareResult(null);
        }
    }

    return (
        <main className="min-h-screen overflow-hidden bg-transparent text-slate-900">
            {renderLayout()}
        </main>
    );

    function renderLayout() {
        return (
            <div className="mx-auto flex min-h-screen max-w-[1600px] flex-col gap-8 px-4 py-4 lg:flex-row lg:items-center lg:px-8 lg:py-8">
                <section className="flex min-h-[calc(100vh-2rem)] flex-1 items-center justify-center">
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
                                            <p>{journey === 'home' ? '1/1' : `${journey === 'unwell' ? unwellStep : journey === 'appointment' ? appointmentStep : aftercareStep}/4`}</p>
                                        </div>
                                    </div>
                                </header>

                                <div className="flex-1 overflow-y-auto px-5 pb-4 pt-1">
                                    {journey === 'home' && homeView}
                                    {journey === 'unwell' && unwellView}
                                    {journey === 'appointment' && appointmentView}
                                    {journey === 'aftercare' && aftercareView}
                                </div>

                                <footer className="px-5 pb-5 pt-1">
                                    <div className="rounded-[28px] bg-white/95 px-4 py-4 shadow-[0_10px_30px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
                                        <div className="space-y-3">
                                            <div>
                                                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">{currentCopy.title}</p>
                                                <p className="mt-1 text-base font-medium text-slate-700">{currentCopy.subtitle}</p>
                                            </div>
                                            {statusMessage && <div className="rounded-2xl bg-sky-50 px-4 py-3 text-sm font-medium text-sky-800">{statusMessage}</div>}
                                            <div className="flex gap-3">
                                                {journey !== 'home' && <button type="button" onClick={goBack} className="nhs-secondary-button flex-1">{copy.back}</button>}
                                                {journey === 'home' ? (
                                                    <button type="button" onClick={() => startJourney('unwell')} className="nhs-large-button flex-1">{ui.start}</button>
                                                ) : journey === 'unwell' && unwellStep < 5 ? (
                                                    <button type="button" onClick={goNext} className="nhs-large-button flex-1">{ui.continue}</button>
                                                ) : journey === 'appointment' && appointmentStep < 3 ? (
                                                    <button type="button" onClick={goNext} className="nhs-large-button flex-1">{ui.continue}</button>
                                                ) : journey === 'aftercare' && aftercareStep < 4 ? (
                                                    <button type="button" onClick={goNext} className="nhs-large-button flex-1">{ui.continue}</button>
                                                ) : (
                                                    <button type="button" onClick={resetToHome} className="nhs-large-button flex-1">{ui.start}</button>
                                                )}
                                            </div>
                                            {copied && <p className="text-center text-sm font-semibold text-emerald-700">{copy.copiedToClipboard}</p>}
                                        </div>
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
                                <p className="nhs-screen-label">{copy.featurePanel}</p>
                                <h2 className="mt-2 text-4xl font-black tracking-tight text-slate-900">{journey === 'home' ? copy.designedForDigitalInclusion : currentCopy.title}</h2>
                            </div>
                            <div className="hidden rounded-[24px] bg-[#005EB8] px-4 py-3 text-right text-white md:block">
                                <p className="text-xs uppercase tracking-[0.2em] text-white/70">{copy.currentJourney}</p>
                                <p className="mt-1 text-2xl font-black">{journey === 'home' ? ui.home : journey === 'unwell' ? copy.unwellDemo : journey === 'appointment' ? copy.appointmentDemo : copy.aftercareDemo}</p>
                            </div>
                        </div>

                        <div className="mt-6 rounded-[28px] bg-slate-950 p-5 text-white shadow-[0_18px_48px_rgba(15,23,42,0.22)]">
                            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-white/60">{copy.whatThisScreenHighlights}</p>
                            <ul className="mt-4 space-y-3">
                                {featurePanel.map((item) => (
                                    <li key={item} className="flex items-start gap-3 text-lg leading-8 text-slate-100">
                                        <span className="mt-2 inline-flex h-3 w-3 rounded-full bg-[#84C7FF]" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="mt-6 grid gap-4 md:grid-cols-2">
                            <div className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm">
                                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">{copy.journeyIntent}</p>
                                <p className="mt-2 text-lg leading-8 text-slate-700">{language === '中文' ? '这是一个为需要简单、低门槛 NHS 支持的人设计的引导式健康陪伴工具，可覆盖就医前、就医中和就医后。' : 'A guided healthcare companion for people who need simple, low-friction support before, during, and after NHS care.'}</p>
                            </div>
                            <div className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm">
                                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">{copy.apiReadiness}</p>
                                <p className="mt-2 text-lg leading-8 text-slate-700">{language === '中文' ? '这个 /api/assist 路由支持结构化模式，如果 OpenAI 密钥还没准备好，就会回退到模拟输出。' : 'The /api/assist route supports structured modes and falls back to mock outputs when the OpenAI key is not ready.'}</p>
                            </div>
                        </div>

                        <div className="mt-6 rounded-[28px] border border-dashed border-sky-300 bg-sky-50 p-5">
                            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#005EB8]">{copy.currentDemoState}</p>
                            <p className="mt-3 text-xl font-bold text-slate-900">{journey === 'home' ? ui.home : currentCopy.title}</p>
                            <p className="mt-2 text-[16px] leading-7 text-slate-700">
                                {journey === 'home' && copy.demoStateHome}
                                {journey === 'unwell' && copy.demoStateUnwell}
                                {journey === 'appointment' && copy.demoStateAppointment}
                                {journey === 'aftercare' && copy.demoStateAftercare}
                            </p>
                        </div>
                    </div>
                </aside>
            </div>
        );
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

export default App; /*

type Language = 'English' | '中文' | 'العربية' | 'اردو' | 'Polski' | 'Bengali' | 'Somali' | 'Romanian';
type Journey = 'home' | 'unwell' | 'appointment' | 'aftercare';

type JourneyKey = Exclude<Journey, 'home'>;

type DiaryEntry = {
  id: string;
  date: string;
  type: 'Symptom summary' | 'Appointment report' | 'Medication plan';
  title: string;
  summary: string;
  details: string;
  shareText: string;
};

type UnwellSummary = {
  summary: string;
  suggestedNextStep: 'Pharmacy' | 'GP' | 'NHS 111' | 'Emergency 999';
  whyThisMayHelp: string;
  safetyNote: string;
  englishForNHSStaff: string;
  shareableSummary: string;
};

type AppointmentReport = {
  transcript: string;
  translation: string;
  plainLanguageExplanation: string;
  keyInformation: string[];
  aftercareActions: string[];
  urgentHelpWarning: string;
};

type AftercarePlan = {
  medicationName: string;
  doseInstruction: string;
  frequency: string;
  timeOrDay: string;
  translatedInstruction: string;
  followUpReminder: string;
  urgentHelpReminder: string;
};

type AssistMode = 'translate' | 'care_summary' | 'appointment_summary' | 'simplify' | 'aftercare';

type AssistResponse =
  | {
      mode: 'translate';
      originalText: string;
      englishText: string;
      translation: string;
      plainLanguageExplanation: string;
      keyInformation: string[];
    }
  | {
      mode: 'care_summary';
      summary: string;
      suggestedNextStep: 'Pharmacy' | 'GP' | 'NHS 111' | 'Emergency 999';
      whyThisMayHelp: string;
      safetyNote: string;
      englishForNHSStaff: string;
      shareableSummary: string;
    }
  | {
      mode: 'appointment_summary';
      transcript: string;
      translation: string;
      plainLanguageExplanation: string;
      keyInformation: string[];
      aftercareActions: string[];
      urgentHelpWarning: string;
    }
  | {
      mode: 'simplify';
      plainLanguageExplanation: string;
      keyInformation: string[];
    }
  | {
      mode: 'aftercare';
      summary: string;
      medicationPlan: string;
      reminders: string[];
      shareableSummary: string;
    };

type ScreenCopy = {
  title: string;
  subtitle: string;
  features: string[];
};

const languages: Language[] = ['English', '中文', 'العربية', 'اردو', 'Polski', 'Bengali', 'Somali', 'Romanian'];

const languageLabels: Record<Language, { searchLanguage: string; selected: string; change: string; start: string; continue: string; copySummary: string; downloadSummary: string; shareWith: string; saveToDiary: string; generateReport: string; copyForFamily: string; copyForGP: string; shareSummary: string; viewDetails: string; back: string; home: string }> = {
  English: {
    searchLanguage: 'Search language',
    selected: 'Selected language',
    change: 'Change language',
    start: 'Start',
    continue: 'Continue',
    copySummary: 'Copy summary',
    downloadSummary: 'Download summary',
    shareWith: 'Share with GP or family',
    saveToDiary: 'Save to Health Diary',
    generateReport: 'Generate report',
    copyForFamily: 'Copy for family',
    copyForGP: 'Copy for GP',
    shareSummary: 'Share summary',
    viewDetails: 'View details',
    back: 'Back',
    home: 'Home',
  },
  中文: {
    searchLanguage: '搜索语言',
    selected: '已选语言',
    change: '更换语言',
    start: '开始',
    continue: '继续',
    copySummary: '复制摘要',
    downloadSummary: '下载摘要',
    shareWith: '分享给医生或家人',
    saveToDiary: '保存到健康日记',
    generateReport: '生成报告',
    copyForFamily: '复制给家人',
    copyForGP: '复制给 GP',
    shareSummary: '分享摘要',
    viewDetails: '查看详情',
    back: '返回',
    home: '首页',
  },
  العربية: {
    searchLanguage: 'ابحث عن اللغة',
    selected: 'اللغة المحددة',
    change: 'تغيير اللغة',
    start: 'ابدأ',
    continue: 'متابعة',
    copySummary: 'نسخ الملخص',
    downloadSummary: 'تنزيل الملخص',
    shareWith: 'مشاركة مع الطبيب أو العائلة',
    saveToDiary: 'حفظ في المفكرة الصحية',
    generateReport: 'إنشاء التقرير',
    copyForFamily: 'نسخ للعائلة',
    copyForGP: 'نسخ للطبيب',
    shareSummary: 'مشاركة الملخص',
    viewDetails: 'عرض التفاصيل',
    back: 'رجوع',
    home: 'الرئيسية',
  },
  اردو: {
    searchLanguage: 'زبان تلاش کریں',
    selected: 'منتخب زبان',
    change: 'زبان بدلیں',
    start: 'شروع کریں',
    continue: 'جاری رکھیں',
    copySummary: 'خلاصہ کاپی کریں',
    downloadSummary: 'خلاصہ ڈاؤن لوڈ کریں',
    shareWith: 'جی پی یا گھر والوں کے ساتھ شیئر کریں',
    saveToDiary: 'ہیلتھ ڈائری میں محفوظ کریں',
    generateReport: 'رپورٹ بنائیں',
    copyForFamily: 'گھر والوں کے لیے کاپی کریں',
    copyForGP: 'جی پی کے لیے کاپی کریں',
    shareSummary: 'خلاصہ شیئر کریں',
    viewDetails: 'تفصیل دیکھیں',
    back: 'واپس',
    home: 'ہوم',
  },
  Polski: {
    searchLanguage: 'Wyszukaj język',
    selected: 'Wybrany język',
    change: 'Zmień język',
    start: 'Start',
    continue: 'Dalej',
    copySummary: 'Kopiuj podsumowanie',
    downloadSummary: 'Pobierz podsumowanie',
    shareWith: 'Udostępnij lekarzowi lub rodzinie',
    saveToDiary: 'Zapisz w dzienniku zdrowia',
    generateReport: 'Generuj raport',
    copyForFamily: 'Kopiuj dla rodziny',
    copyForGP: 'Kopiuj dla GP',
    shareSummary: 'Udostępnij podsumowanie',
    viewDetails: 'Zobacz szczegóły',
    back: 'Wstecz',
    home: 'Strona główna',
  },
  Bengali: {
    searchLanguage: 'ভাষা খুঁজুন',
    selected: 'নির্বাচিত ভাষা',
    change: 'ভাষা বদলান',
    start: 'শুরু করুন',
    continue: 'চালিয়ে যান',
    copySummary: 'সারসংক্ষেপ কপি করুন',
    downloadSummary: 'সারসংক্ষেপ ডাউনলোড করুন',
    shareWith: 'ডাক্তার বা পরিবারের সাথে শেয়ার করুন',
    saveToDiary: 'স্বাস্থ্য ডায়েরিতে সংরক্ষণ করুন',
    generateReport: 'রিপোর্ট তৈরি করুন',
    copyForFamily: 'পরিবারের জন্য কপি করুন',
    copyForGP: 'GP-এর জন্য কপি করুন',
    shareSummary: 'সারসংক্ষেপ শেয়ার করুন',
    viewDetails: 'বিস্তারিত দেখুন',
    back: 'ফিরে যান',
    home: 'হোম',
  },
  Somali: {
    searchLanguage: 'Raadi luqad',
    selected: 'Luqadda la doortay',
    change: 'Beddel luqadda',
    start: 'Bilow',
    continue: 'Sii wad',
    copySummary: 'Nuqul ka samee soo koobidda',
    downloadSummary: 'Soo dejiso soo koobidda',
    shareWith: 'La wadaag GP ama qoyska',
    saveToDiary: 'Ku kaydi Diiwaanka Caafimaadka',
    generateReport: 'Samee warbixin',
    copyForFamily: 'Qoyska u nuqul ka samee',
    copyForGP: 'GP-ga u nuqul ka samee',
    shareSummary: 'La wadaag soo koobidda',
    viewDetails: 'Faahfaahin arag',
    back: 'Dib',
    home: 'Hoy',
  },
  Romanian: {
    searchLanguage: 'Caută limba',
    selected: 'Limba selectată',
    change: 'Schimbă limba',
    start: 'Începe',
    continue: 'Continuă',
    copySummary: 'Copiază rezumatul',
    downloadSummary: 'Descarcă rezumatul',
    shareWith: 'Partajează cu medicul sau familia',
    saveToDiary: 'Salvează în jurnalul de sănătate',
    generateReport: 'Generează raportul',
    copyForFamily: 'Copiază pentru familie',
    copyForGP: 'Copiază pentru medic',
    shareSummary: 'Partajează rezumatul',
    viewDetails: 'Vezi detalii',
    back: 'Înapoi',
    home: 'Acasă',
  },
};

const journeyCopy: Record<Journey, ScreenCopy> = {
  home: {
    title: 'NHS Access Companion',
    subtitle: 'An accessibility layer for digital inclusion before, during, and after NHS care.',
    features: ['Three-stage healthcare journey', 'Designed for digital inclusion', 'Not a diagnosis tool'],
  },
  unwell: {
    title: "I’m feeling unwell",
    subtitle: 'Help describe symptoms, prepare information, and decide which NHS service to contact.',
    features: ['Voice, text, and photo entry', 'Translation into English', 'Simple 1–5 discomfort scale', 'Shareable care summary'],
  },
  appointment: {
    title: "I’m at a doctor appointment",
    subtitle: 'Translate, transcribe, and summarise key medical information during the appointment.',
    features: ['Speech-to-text support', 'Translation', 'Plain language explanation', 'Key information extraction'],
  },
  aftercare: {
    title: 'After my appointment',
    subtitle: 'Review instructions, medication schedules, reminders, and share information with others.',
    features: ['Medication schedule', 'Health diary', 'Share/download information', 'Support for family and carers'],
  },
};

const journeyOrder: JourneyKey[] = ['unwell', 'appointment', 'aftercare'];

const sampleVoiceInputs: Record<Language, string> = {
  English: 'I have had a red itchy patch on my scalp for several years. It gets worse when it is hot or when I sweat.',
  中文: '我头皮有一块地方一直痒，有红斑，很多年了。天气热或者出汗的时候会更严重。',
  العربية: 'لدي بقعة حمراء وحكة في فروة رأسي منذ سنوات، وتزداد عندما أكون حارًا أو أتعرق.',
  اردو: 'میرے سر کی جلد پر کئی سالوں سے ایک سرخ خارش والا حصہ ہے۔ گرمی یا پسینہ آنے پر یہ زیادہ خراب ہو جاتا ہے۔',
  Polski: 'Od kilku lat mam na skórze głowy czerwoną, swędzącą plamę. Pogarsza się, kiedy jest mi gorąco albo się pocę.',
  Bengali: 'বহু বছর ধরে আমার মাথার ত্বকে লালচে চুলকানিযুক্ত একটি দাগ আছে। গরম লাগলে বা ঘাম হলে এটি আরও খারাপ হয়।',
  Somali: 'Waxaan muddo sannado ah lahaa bar cas oo cuncun leh oo ku taal madaxa. Waxay ka sii daraysaa marka aan kululaado ama dhidido.',
  Romanian: 'Am de câțiva ani o pată roșie și pruriginoasă pe scalp. Se agravează când îmi este cald sau când transpir.',
};

const doctorQuote = 'You may need to use this medicated shampoo twice a week for six weeks.';

const translatedDoctorQuote: Record<Language, string> = {
  English: doctorQuote,
  中文: '您可能需要每周使用两次这种药用洗发水，持续六周。',
  العربية: 'قد تحتاج إلى استخدام هذا الشامبو العلاجي مرتين في الأسبوع لمدة ستة أسابيع.',
  اردو: 'آپ کو یہ دوائی والا شیمپو ہفتے میں دو بار چھ ہفتوں تک استعمال کرنے کی ضرورت ہو سکتی ہے۔',
  Polski: 'Może być konieczne używanie tego leczniczego szamponu dwa razy w tygodniu przez sześć tygodni.',
  Bengali: 'আপনাকে এই ওষুধযুক্ত শ্যাম্পু ছয় সপ্তাহ ধরে সপ্তাহে দুবার ব্যবহার করতে হতে পারে।',
  Somali: 'Waxaa laga yaabaa inaad u baahato inaad isticmaasho shaambo daawo ah laba jeer toddobaadkii muddo lix toddobaad ah.',
  Romanian: 'Este posibil să fie nevoie să folosiți acest șampon medicamentos de două ori pe săptămână, timp de șase săptămâni.',
};

const plainLanguageTranslation: Record<Language, string> = {
  English: 'Use the shampoo twice a week for six weeks. Ask for help if the symptoms get worse.',
  中文: '每周使用两次，持续六周。如果症状变严重，请寻求帮助。',
  العربية: 'استخدم الشامبو مرتين أسبوعيًا لمدة ستة أسابيع. اطلب المساعدة إذا ساءت الأعراض.',
  اردو: 'شیمپو ہفتے میں دو بار چھ ہفتوں تک استعمال کریں۔ اگر علامات بدتر ہوں تو مدد لیں۔',
  Polski: 'Używaj szamponu dwa razy w tygodniu przez sześć tygodni. Szukaj pomocy, jeśli objawy się nasilą.',
  Bengali: 'ছয় সপ্তাহ ধরে সপ্তাহে দুবার শ্যাম্পু ব্যবহার করুন। উপসর্গ খারাপ হলে সাহায্য নিন।',
  Somali: 'Isticmaal shaambada laba jeer toddobaadkii muddo lix toddobaad ah. Raadso caawimo haddii calaamaduhu ka sii daraan.',
  Romanian: 'Folosiți șamponul de două ori pe săptămână timp de șase săptămâni. Cereți ajutor dacă simptomele se agravează.',
};

const medicationPlan: AftercarePlan = {
  medicationName: 'Ketoconazole shampoo',
  doseInstruction: 'Use twice weekly',
  frequency: 'Tuesday and Friday',
  timeOrDay: 'For six weeks',
  translatedInstruction: 'Use the shampoo twice a week on Tuesday and Friday for six weeks.',
  followUpReminder: 'Book a follow-up if the scalp stays itchy or gets worse.',
  urgentHelpReminder: 'Seek urgent help if you have spreading rash, severe pain, or feel very unwell.',
};

const initialUnwellState = {
  originalText: '',
  photoContext: 'Photos can help you explain the problem, but this tool does not diagnose from images.',
  englishText: '',
  discomfort: '3',
  duration: 'Several days',
  urgent: 'No',
};

const initialAppointmentState = {
  manualNotes: '',
  transcript: '',
  translation: '',
  explanation: '',
  report: null as AppointmentReport | null,
};

function getTodayStamp() {
  return new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function buildUnwellSummary(input: typeof initialUnwellState, language: Language): UnwellSummary {
  const discomfort = Number(input.discomfort);
  const urgent = input.urgent === 'Yes';
  const longTerm = input.duration === 'Weeks' || input.duration === 'Months or years';

  let suggestedNextStep: UnwellSummary['suggestedNextStep'] = 'Pharmacy';
  if (urgent) {
    suggestedNextStep = 'Emergency 999';
  } else if (discomfort >= 4) {
    suggestedNextStep = 'NHS 111';
  } else if (longTerm) {
    suggestedNextStep = discomfort >= 3 ? 'GP' : 'Pharmacy';
  }

  const englishText = input.englishText || translateToEnglish(input.originalText, language);

  const summary = input.originalText
    ? `You described a symptom concern, a discomfort score of ${discomfort}/5, and symptoms that have been present for ${input.duration.toLowerCase()}.`
    : 'You have not entered a symptom description yet.';

  return {
    summary,
    suggestedNextStep,
    whyThisMayHelp: `It gives NHS staff a plain-language overview, which can help them decide whether GP, pharmacy, NHS 111, or emergency support is most appropriate.`,
    safetyNote:
      'This tool cannot diagnose you. Based on what you entered, this may be suitable for GP or pharmacy advice. If symptoms worsen or you feel seriously unwell, use NHS 111 or call 999 in an emergency.',
    englishForNHSStaff: englishText || 'No translation available yet.',
    shareableSummary: englishText
      ? `${englishText}\n\nDiscomfort: ${discomfort}/5. Duration: ${input.duration}. Urgent symptoms: ${input.urgent}.`
      : 'No shareable summary is ready yet.',
  };
}

function translateToEnglish(text: string, language: Language) {
  if (!text.trim()) {
    return '';
  }

  if (language === 'English') {
    return text;
  }

  if (language === '中文' && text.includes('我头皮有一块地方一直痒')) {
    return 'I have had a red itchy patch on my scalp for several years. It sometimes becomes worse when I am hot or sweating.';
  }

  const fallback =
    'I have had a red itchy patch on my scalp for several years. It sometimes becomes worse when I am hot or sweating.';

  return fallback;
}

function buildAppointmentReport(noteText: string, language: Language) {
  const translation = translatedDoctorQuote[language];

  return {
    transcript: doctorQuote,
    translation,
    plainLanguageExplanation: plainLanguageTranslation[language],
    keyInformation: [
      'Use medicated shampoo',
      'Twice a week',
      'Continue for six weeks',
      'Seek help if symptoms get worse',
    ],
    aftercareActions: [
      noteText.trim() ? 'Keep your handwritten notes with the appointment summary' : 'Save the advice so you can review it later',
      'Ask when to book a review if symptoms continue',
      'Share the summary with family or carers if useful',
    ],
    urgentHelpWarning: 'Seek urgent help if you get sudden breathing problems, heavy bleeding, chest pain, or severe worsening symptoms.',
  } satisfies AppointmentReport;
}

function buildAftercareSummary(report: AppointmentReport | null, language: Language) {
  const reportText = report?.plainLanguageExplanation || plainLanguageTranslation[language];

  return {
    summary: 'After your appointment, keep instructions, medication times, and follow-up advice in one place.',
    medicationPlan: `${medicationPlan.medicationName}. ${medicationPlan.doseInstruction}. ${medicationPlan.frequency}. ${medicationPlan.timeOrDay}.`,
    reminders: [
      medicationPlan.followUpReminder,
      medicationPlan.urgentHelpReminder,
      reportText,
    ],
    shareableSummary: report ? `${report.transcript}\n\n${report.plainLanguageExplanation}` : reportText,
  };
}

async function requestAssist(mode: AssistMode, payload: Record<string, unknown>) {
  try {
    const response = await fetch('/api/assist', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ mode, ...payload }),
    });

    const json = (await response.json()) as { ok?: boolean; data?: AssistResponse; fallback?: AssistResponse; mode?: AssistMode };
    return json.data || json.fallback || null;
  } catch {
    return null;
  }
}

function formatReportText(report: AppointmentReport) {
  return [
    'What the doctor said',
    report.transcript,
    '',
    'English transcript',
    report.transcript,
    '',
    'Translation',
    report.translation,
    '',
    'Plain language explanation',
    report.plainLanguageExplanation,
    '',
    'Key information',
    ...report.keyInformation.map((item) => `- ${item}`),
    '',
    'Follow-up actions',
    ...report.aftercareActions.map((item) => `- ${item}`),
    '',
    'Urgent help warning',
    report.urgentHelpWarning,
  ].join('\n');
}

function App() {
  const [journey, setJourney] = useState<Journey>('home');
  const [stage, setStage] = useState(1);
  const [language, setLanguage] = useState<Language>('English');
  const [languageQuery, setLanguageQuery] = useState('');
  const [unwell, setUnwell] = useState(initialUnwellState);
  const [appointment, setAppointment] = useState(initialAppointmentState);
  const [healthDiary, setHealthDiary] = useState<DiaryEntry[]>([]);
  const [copied, setCopied] = useState(false);
  const [selectedDiaryId, setSelectedDiaryId] = useState<string | null>(null);
  const [apiState, setApiState] = useState<'idle' | 'mock' | 'live'>('idle');

  const strings = languageLabels[language];
  const journeyInfo = journeyCopy[journey];
  const filteredLanguages = useMemo(() => {
    const query = languageQuery.trim().toLowerCase();
    if (!query) {
      return languages;
    }

    return languages.filter((entry) => entry.toLowerCase().includes(query));
  }, [languageQuery]);

  const unwellSummary = useMemo(() => buildUnwellSummary(unwell, language), [unwell, language]);
  const appointmentReport = useMemo(() => buildAppointmentReport(appointment.manualNotes || 'Doctor said: keep the current care plan and use the shampoo as instructed.', language), [appointment.manualNotes, language]);
  const aftercareSummary = useMemo(() => buildAftercareSummary(appointment.report || appointmentReport, language), [appointment.report, appointmentReport, language]);

  const currentFeaturePanel = useMemo(() => {
    switch (journey) {
      case 'home':
        return journeyCopy.home.features;
      case 'unwell':
        return journeyCopy.unwell.features;
      case 'appointment':
        return journeyCopy.appointment.features;
      case 'aftercare':
        return journeyCopy.aftercare.features;
    }
  }, [journey]);

  const currentActionLabel = useMemo(() => {
    if (journey === 'home') {
      return strings.start;
    }

    if (journey === 'unwell') {
      if (stage === 5) {
        return strings.home;
      }

      return strings.continue;
    }

    if (journey === 'appointment') {
      if (stage === 3) {
        return strings.home;
      }

      return strings.continue;
    }

    if (journey === 'aftercare') {
      if (stage === 4) {
        return strings.home;
      }

      return strings.continue;
    }

    return strings.continue;
  }, [journey, stage, strings]);

  const startJourney = (nextJourney: JourneyKey) => {
    setJourney(nextJourney);
    setStage(1);
    setSelectedDiaryId(null);
  };

  const goHome = () => {
    setJourney('home');
    setStage(1);
    setSelectedDiaryId(null);
  };

  const goBack = () => {
    if (journey === 'home') {
      return;
    }

    if (stage === 1) {
      goHome();
      return;
    }

    setStage((current) => Math.max(1, current - 1));
  };

  const copyText = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  const downloadTextFile = (filename: string, text: string) => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 250);
  };

  const shareText = async (text: string) => {
    if (navigator.share) {
      await navigator.share({ title: 'NHS Access Companion', text });
      return;
    }

    await copyText(text);
  };

  const saveDiaryEntry = (entry: Omit<DiaryEntry, 'id' | 'date'>) => {
    const record = {
      ...entry,
      id: crypto.randomUUID(),
      date: getTodayStamp(),
    };

    setHealthDiary((current) => [record, ...current]);
    return record;
  };

  const runUnwellTranslation = async () => {
    setApiState('idle');
    const live = await requestAssist('translate', {
      originalText: unwell.originalText,
      language,
      mode: 'translate',
    });

    const englishText =
      (live as Extract<AssistResponse, { mode: 'translate' }> | null)?.englishText ||
      translateToEnglish(unwell.originalText, language) ||
      sampleVoiceInputs[language];

    setUnwell((current) => ({
      ...current,
      englishText,
    }));

    setApiState(live ? 'live' : 'mock');
  };

  const generateCareSummary = async () => {
    const live = await requestAssist('care_summary', {
      originalText: unwell.originalText,
      englishText: unwell.englishText,
      discomfort: unwell.discomfort,
      duration: unwell.duration,
      urgent: unwell.urgent,
    });

    if (live && live.mode === 'care_summary') {
      setApiState('live');
      return live;
    }

    setApiState('mock');
    return unwellSummary;
  };

  const generateAppointment = async () => {
    const live = await requestAssist('appointment_summary', {
      noteText: appointment.manualNotes,
      language,
      transcript: doctorQuote,
    });

    if (live && live.mode === 'appointment_summary') {
      setApiState('live');
      return live;
    }

    setApiState('mock');
    return appointmentReport;
  };

  const renderHome = () => (
    <div className="animate-rise space-y-4">
      <section className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
        <span className="nhs-screen-label">Welcome</span>
        <h2 className="mt-2 text-[30px] font-black leading-tight tracking-tight text-slate-900">NHS Access Companion</h2>
        <p className="mt-3 text-lg leading-7 text-slate-600">{journeyInfo.subtitle}</p>
      </section>

      <section className="rounded-[28px] bg-[#005EB8] p-4 text-white shadow-[0_16px_40px_rgba(0,94,184,0.24)]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-white/75">{strings.selected}</p>
            <p className="mt-1 text-xl font-black">{language}</p>
          </div>
          <button type="button" onClick={() => setLanguageQuery('')} className="rounded-full bg-white/15 px-3 py-2 text-sm font-semibold text-white ring-1 ring-white/20">
            {strings.change}
          </button>
        </div>
        <div className="mt-4">
          <input
            value={languageQuery}
            onChange={(event) => setLanguageQuery(event.target.value)}
            placeholder={strings.searchLanguage}
            aria-label={strings.searchLanguage}
            className="w-full rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-base text-white placeholder:text-white/60 outline-none focus:border-white/60 focus:bg-white/15"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {filteredLanguages.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setLanguage(item)}
                className={`rounded-full border px-3 py-2 text-sm font-semibold transition ${item === language ? 'border-white bg-white text-[#005EB8]' : 'border-white/20 bg-white/10 text-white hover:bg-white/15'}`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-[28px] border border-red-200 bg-red-50 p-4 text-red-950">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-red-700">Emergency notice</p>
        <p className="mt-2 text-base leading-7">If this is a life-threatening emergency, call 999.</p>
      </section>

      <section className="rounded-[28px] border border-amber-200 bg-amber-50 p-4 text-amber-950">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-700">Disclaimer</p>
        <p className="mt-2 text-base leading-7">This tool helps you access NHS services. It does not provide medical diagnosis.</p>
      </section>

      <div className="space-y-3">
        {journeyOrder.map((entry) => (
          <button key={entry} type="button" onClick={() => startJourney(entry)} className="nhs-action">
            <span className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-100 text-2xl">
                {entry === 'unwell' ? '🩺' : entry === 'appointment' ? '🧾' : '📘'}
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900">{journeyCopy[entry].title}</span>
                <span className="block text-sm font-medium text-slate-500">{journeyCopy[entry].subtitle}</span>
              </span>
            </span>
            <span className="text-slate-400">›</span>
          </button>
        ))}
      </div>
    </div>
  );

  const renderUnwellJourney = () => {
    if (stage === 1) {
      return (
        <div className="animate-rise space-y-4">
          <section className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
            <span className="nhs-screen-label">What do you need medical support with?</span>
            <textarea
              value={unwell.originalText}
              onChange={(event) => setUnwell((current) => ({ ...current, originalText: event.target.value }))}
              className="mt-4 min-h-[160px] w-full rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-4 text-[17px] leading-7 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-100"
              placeholder="Type your symptoms or what you need help with."
            />

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <button type="button" className="nhs-pill justify-center" onClick={() => setUnwell((current) => ({ ...current, originalText: sampleVoiceInputs[language] }))}>
                Type
              </button>
              <button type="button" className="nhs-pill justify-center" onClick={() => setUnwell((current) => ({ ...current, originalText: sampleVoiceInputs[language] }))}>
                Speak
              </button>
              <button type="button" className="nhs-pill justify-center" onClick={() => setUnwell((current) => ({ ...current, photoContext: 'Photo added as supporting context only.' }))}>
                Upload photo
              </button>
            </div>
          </section>

          <section className="rounded-[26px] border border-sky-200 bg-sky-50 p-4 text-slate-800">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#005EB8]">Photo note</p>
            <p className="mt-2 text-[16px] leading-7">Photos can help you explain the problem, but this tool does not diagnose from images.</p>
          </section>

          <section className="rounded-[26px] border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Sample voice input</p>
            <p className="mt-2 text-[16px] leading-7 text-slate-700">{sampleVoiceInputs[language]}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className="nhs-secondary-button" onClick={() => setUnwell((current) => ({ ...current, originalText: sampleVoiceInputs[language] }))}>
                Use sample voice input
              </button>
              <button type="button" className="nhs-secondary-button" onClick={() => setStage(2)}>
                Translate
              </button>
            </div>
          </section>
        </div>
      );
    }

    if (stage === 2) {
      return (
        <div className="animate-rise space-y-4">
          <section className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
            <span className="nhs-screen-label">Convert to English</span>
            <div className="mt-4 space-y-4">
              <div className="rounded-[24px] bg-slate-50 p-4">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">Original user description</p>
                <p className="mt-2 text-[17px] leading-8 text-slate-800">{unwell.originalText || sampleVoiceInputs[language]}</p>
              </div>
              <div className="rounded-[24px] bg-[#f2f8ff] p-4">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#005EB8]">English version for NHS staff</p>
                <p className="mt-2 text-[17px] leading-8 text-slate-800">{unwell.englishText || translateToEnglish(unwell.originalText || sampleVoiceInputs[language], language)}</p>
              </div>
            </div>
          </section>

          <section className="rounded-[26px] border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Mock translation</p>
            <p className="mt-2 text-[16px] leading-7 text-slate-700">If the API is not connected yet, the app keeps using local mock translation so the demo still works.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                className="nhs-secondary-button"
                onClick={async () => {
                  await runUnwellTranslation();
                }}
              >
                Translate again
              </button>
            </div>
          </section>
        </div>
      );
    }

    if (stage === 3) {
      return (
        <div className="animate-rise space-y-4">
          <QuestionCard
            title="How long has this been happening?"
            options={['Less than a day', 'Several days', 'Weeks', 'Months or years']}
            value={unwell.duration}
            onChange={(value) => setUnwell((current) => ({ ...current, duration: value }))}
          />
          <QuestionCard
            title="Rate your discomfort"
            options={['1', '2', '3', '4', '5']}
            value={unwell.discomfort}
            onChange={(value) => setUnwell((current) => ({ ...current, discomfort: value }))}
          />
          <QuestionCard
            title="Do you have urgent symptoms?"
            description="Examples: chest pain, trouble breathing, heavy bleeding, sudden weakness"
            options={['Yes', 'No']}
            value={unwell.urgent}
            onChange={(value) => setUnwell((current) => ({ ...current, urgent: value }))}
          />
        </div>
      );
    }

    if (stage === 4) {
      return (
        <div className="animate-rise space-y-4">
          <section className="rounded-[32px] bg-[#005EB8] p-5 text-white shadow-[0_18px_50px_rgba(0,94,184,0.26)]">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/70">Care Summary</p>
            <h2 className="mt-3 text-4xl font-black tracking-tight">{unwellSummary.suggestedNextStep}</h2>
            <p className="mt-3 text-base leading-7 text-white/85">{unwellSummary.summary}</p>
          </section>

          <section className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Summary of concern</p>
            <p className="mt-2 text-[17px] leading-8 text-slate-700">{unwellSummary.summary}</p>

            <div className="mt-4 rounded-[24px] bg-slate-50 p-4">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Suggested next step</p>
              <p className="mt-2 text-[17px] leading-7 text-slate-800">{unwellSummary.suggestedNextStep}</p>
            </div>

            <div className="mt-4 rounded-[24px] bg-sky-50 p-4">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#005EB8]">Why this may help</p>
              <p className="mt-2 text-[16px] leading-7 text-slate-800">{unwellSummary.whyThisMayHelp}</p>
            </div>

            <div className="mt-4 rounded-[24px] bg-amber-50 p-4">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-700">Safety note</p>
              <p className="mt-2 text-[16px] leading-7 text-slate-800">{unwellSummary.safetyNote}</p>
            </div>

            <div className="mt-4 rounded-[24px] bg-white p-4 ring-1 ring-slate-200">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">English for NHS staff</p>
              <p className="mt-2 text-[16px] leading-7 text-slate-800">{unwellSummary.englishForNHSStaff}</p>
            </div>
          </section>
        </div>
      );
    }

    return (
      <div className="animate-rise space-y-4">
        <section className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
          <span className="nhs-screen-label">Share / Save</span>
          <p className="mt-2 text-2xl font-black text-slate-900">Save the care summary or share it with someone else.</p>
          <div className="mt-4 rounded-[24px] bg-[#f2f8ff] p-4">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#005EB8]">Shareable summary</p>
            <p className="mt-2 text-[16px] leading-7 text-slate-800">{unwellSummary.shareableSummary}</p>
          </div>
        </section>

        <div className="grid gap-3">
          <button type="button" className="nhs-secondary-button justify-between px-5 py-4 text-left text-lg" onClick={() => copyText(unwellSummary.shareableSummary)}>
            <span>{strings.copySummary}</span>
            <span className="text-slate-400">{copied ? 'Copied' : '↗'}</span>
          </button>
          <button type="button" className="nhs-secondary-button justify-between px-5 py-4 text-left text-lg" onClick={() => downloadTextFile('nhs-care-summary.txt', unwellSummary.shareableSummary)}>
            <span>{strings.downloadSummary}</span>
            <span className="text-slate-400">TXT</span>
          </button>
          <button type="button" className="nhs-secondary-button justify-between px-5 py-4 text-left text-lg" onClick={() => shareText(unwellSummary.shareableSummary)}>
            <span>{strings.shareWith}</span>
            <span className="text-slate-400">↗</span>
          </button>
          <button
            type="button"
            className="nhs-secondary-button justify-between px-5 py-4 text-left text-lg"
            onClick={() => {
              const record = saveDiaryEntry({
                type: 'Symptom summary',
                title: 'Symptom summary',
                summary: unwellSummary.summary,
                details: `${unwellSummary.whyThisMayHelp}\n\n${unwellSummary.safetyNote}\n\nEnglish for NHS staff:\n${unwellSummary.englishForNHSStaff}`,
                shareText: unwellSummary.shareableSummary,
              });

              setSelectedDiaryId(record.id);
            }}
          >
            <span>{strings.saveToDiary}</span>
            <span className="text-slate-400">★</span>
          </button>
        </div>
      </div>
    );
  };

  const renderAppointmentJourney = () => {
    if (stage === 1) {
      return (
        <div className="animate-rise space-y-4">
          <section className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
            <span className="nhs-screen-label">Appointment Support</span>
            <p className="mt-2 text-2xl font-black text-slate-900">Help with language, hearing, and memory during the appointment.</p>
            <div className="mt-4 grid gap-3">
              <button
                type="button"
                className="nhs-action"
                onClick={async () => {
                  setAppointment((current) => ({ ...current, transcript: doctorQuote, translation: translatedDoctorQuote[language], explanation: plainLanguageTranslation[language] }));
                  setStage(2);
                  setApiState('mock');
                }}
              >
                <span className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-100 text-2xl">🎙️</span>
                  <span>Start transcription</span>
                </span>
                <span className="text-slate-400">›</span>
              </button>
              <button
                type="button"
                className="nhs-action"
                onClick={() => {
                  setAppointment((current) => ({
                    ...current,
                    manualNotes: 'Doctor said: use medicated shampoo twice weekly for six weeks and come back if the scalp gets worse.',
                    transcript: doctorQuote,
                    translation: translatedDoctorQuote[language],
                    explanation: plainLanguageTranslation[language],
                  }));
                }}
              >
                <span className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-100 text-2xl">✍️</span>
                  <span>Add doctor notes manually</span>
                </span>
                <span className="text-slate-400">›</span>
              </button>
              <button
                type="button"
                className="nhs-action"
                onClick={() => {
                  const latestSummary = healthDiary.find((entry) => entry.type === 'Symptom summary');
                  if (latestSummary) {
                    setAppointment((current) => ({ ...current, manualNotes: latestSummary.shareText }));
                  }
                }}
              >
                <span className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-100 text-2xl">📘</span>
                  <span>Show previous care summary</span>
                </span>
                <span className="text-slate-400">›</span>
              </button>
            </div>
          </section>

          {appointment.manualNotes && (
            <section className="rounded-[26px] border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Manual notes</p>
              <p className="mt-2 text-[16px] leading-7 text-slate-700">{appointment.manualNotes}</p>
            </section>
          )}
        </div>
      );
    }

    if (stage === 2) {
      const transcript = appointment.transcript || doctorQuote;
      const translation = appointment.translation || translatedDoctorQuote[language];
      const explanation = appointment.explanation || plainLanguageTranslation[language];

      return (
        <div className="animate-rise space-y-4">
          <section className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
            <span className="nhs-screen-label">Live Understanding</span>
            <div className="mt-4 space-y-4">
              <div className="rounded-[24px] bg-slate-50 p-4">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">Doctor said</p>
                <p className="mt-2 text-[17px] leading-8 text-slate-800">“{transcript}”</p>
              </div>
              <div className="rounded-[24px] bg-[#f2f8ff] p-4">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#005EB8]">English transcript</p>
                <p className="mt-2 text-[17px] leading-8 text-slate-800">{transcript}</p>
              </div>
              <div className="rounded-[24px] bg-sky-50 p-4">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#005EB8]">Translation into selected language</p>
                <p className="mt-2 text-[17px] leading-8 text-slate-800">{translation}</p>
              </div>
              <div className="rounded-[24px] bg-amber-50 p-4">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-amber-700">Plain language explanation</p>
                <p className="mt-2 text-[16px] leading-7 text-slate-800">{explanation}</p>
              </div>
              <div className="rounded-[24px] bg-white p-4 ring-1 ring-slate-200">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">Key information</p>
                <ul className="mt-3 space-y-2 text-[16px] leading-7 text-slate-800">
                  {[
                    'Use medicated shampoo',
                    'Twice a week',
                    'Continue for six weeks',
                    'Seek help if symptoms get worse',
                  ].map((item) => (
                    <li key={item} className="flex gap-3">
                      <span className="mt-2 h-2.5 w-2.5 rounded-full bg-[#005EB8]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </div>
      );
    }

    return (
      <div className="animate-rise space-y-4">
        <section className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
          <span className="nhs-screen-label">Generate Appointment Report</span>
          <p className="mt-2 text-2xl font-black text-slate-900">Create a shareable summary from the appointment.</p>
          <button
            type="button"
            className="mt-4 nhs-large-button w-full"
            onClick={async () => {
              const live = await generateAppointment();
              const finalReport: AppointmentReport = live && live.mode === 'appointment_summary' ? live : appointmentReport;
              setAppointment((current) => ({ ...current, report: finalReport }));

              const diaryRecord = saveDiaryEntry({
                type: 'Appointment report',
                title: 'Appointment report',
                summary: finalReport.plainLanguageExplanation,
                details: formatReportText(finalReport),
                shareText: formatReportText(finalReport),
              });

              setSelectedDiaryId(diaryRecord.id);
            }}
          >
            {strings.generateReport}
          </button>
        </section>

        {appointment.report && (
          <section className="rounded-[30px] border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Report</p>
            <p className="mt-2 text-[16px] leading-7 text-slate-700">{appointment.report.plainLanguageExplanation}</p>
            <div className="mt-4 rounded-[24px] bg-slate-50 p-4">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">Follow-up actions</p>
              <ul className="mt-3 space-y-2 text-[16px] leading-7 text-slate-800">
                {appointment.report.aftercareActions.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span className="mt-2 h-2.5 w-2.5 rounded-full bg-[#005EB8]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-4 rounded-[24px] bg-amber-50 p-4">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-amber-700">Urgent help warning</p>
              <p className="mt-2 text-[16px] leading-7 text-slate-800">{appointment.report.urgentHelpWarning}</p>
            </div>
          </section>
        )}
      </div>
    );
  };

  const renderAftercareJourney = () => {
    if (stage === 1) {
      return (
        <div className="animate-rise space-y-4">
          <section className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
            <span className="nhs-screen-label">Aftercare Dashboard</span>
            <p className="mt-2 text-2xl font-black text-slate-900">Keep instructions, reminders, and support in one place.</p>
          </section>

          <div className="grid gap-3">
            <button type="button" className="nhs-action" onClick={() => setStage(2)}>
              <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-100 text-2xl">🗂️</span>
                <span>Latest appointment report</span>
              </span>
              <span className="text-slate-400">›</span>
            </button>
            <button type="button" className="nhs-action" onClick={() => setStage(2)}>
              <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-100 text-2xl">💊</span>
                <span>Medication schedule</span>
              </span>
              <span className="text-slate-400">›</span>
            </button>
            <button type="button" className="nhs-action" onClick={() => setStage(3)}>
              <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-100 text-2xl">⏰</span>
                <span>Follow-up reminders</span>
              </span>
              <span className="text-slate-400">›</span>
            </button>
            <button type="button" className="nhs-action" onClick={() => setStage(3)}>
              <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-100 text-2xl">📒</span>
                <span>Health Diary</span>
              </span>
              <span className="text-slate-400">›</span>
            </button>
            <button type="button" className="nhs-action" onClick={() => setStage(4)}>
              <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-100 text-2xl">↗</span>
                <span>Share information</span>
              </span>
              <span className="text-slate-400">›</span>
            </button>
          </div>
        </div>
      );
    }

    if (stage === 2) {
      return (
        <div className="animate-rise space-y-4">
          <section className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
            <span className="nhs-screen-label">Medication Schedule</span>
            <div className="mt-4 rounded-[24px] bg-slate-50 p-4">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">Medication name</p>
              <p className="mt-2 text-[17px] leading-7 text-slate-800">{medicationPlan.medicationName}</p>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <InfoCard label="Dose / instruction" value={medicationPlan.doseInstruction} />
              <InfoCard label="Frequency" value={medicationPlan.frequency} />
              <InfoCard label="Time or day" value={medicationPlan.timeOrDay} />
              <InfoCard label="Translated instruction" value={medicationPlan.translatedInstruction} />
            </div>
          </section>
        </div>
      );
    }

    if (stage === 3) {
      return (
        <div className="animate-rise space-y-4">
          <section className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
            <span className="nhs-screen-label">Health Diary</span>
            <p className="mt-2 text-2xl font-black text-slate-900">Saved entries</p>
            <div className="mt-4 space-y-3">
              {healthDiary.length === 0 && <p className="text-[16px] leading-7 text-slate-600">No saved entries yet. Save a symptom summary or appointment report first.</p>}
              {healthDiary.map((entry) => (
                <div key={entry.id} className="rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">{entry.date}</p>
                      <p className="mt-1 text-lg font-bold text-slate-900">{entry.type}</p>
                    </div>
                    <button type="button" className="nhs-pill" onClick={() => setSelectedDiaryId(entry.id)}>
                      {strings.viewDetails}
                    </button>
                  </div>
                  <p className="mt-3 text-[16px] leading-7 text-slate-700">{entry.summary}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" className="nhs-secondary-button text-sm" onClick={() => copyText(entry.shareText)}>
                      {strings.shareSummary}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {selectedDiaryId && (
            <section className="rounded-[26px] border border-sky-200 bg-sky-50 p-4 text-slate-800">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#005EB8]">Details</p>
              <p className="mt-2 text-[16px] leading-7">{healthDiary.find((entry) => entry.id === selectedDiaryId)?.details}</p>
            </section>
          )}
        </div>
      );
    }

    const latestReport = appointment.report || appointmentReport;
    const shareable = latestReport ? formatReportText(latestReport) : aftercareSummary.shareableSummary;

    return (
      <div className="animate-rise space-y-4">
        <section className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
          <span className="nhs-screen-label">Share / Download</span>
          <p className="mt-2 text-2xl font-black text-slate-900">Share information with family, carers, or your GP.</p>
        </section>

        <div className="grid gap-3">
          <button type="button" className="nhs-secondary-button justify-between px-5 py-4 text-left text-lg" onClick={() => downloadTextFile('nhs-access-companion-summary.txt', shareable)}>
            <span>{strings.downloadSummary}</span>
            <span className="text-slate-400">TXT</span>
          </button>
          <button type="button" className="nhs-secondary-button justify-between px-5 py-4 text-left text-lg" onClick={() => copyText(shareable)}>
            <span>{strings.copyForFamily}</span>
            <span className="text-slate-400">↗</span>
          </button>
          <button type="button" className="nhs-secondary-button justify-between px-5 py-4 text-left text-lg" onClick={() => copyText(shareable)}>
            <span>{strings.copyForGP}</span>
            <span className="text-slate-400">↗</span>
          </button>
          <button type="button" className="nhs-secondary-button justify-between px-5 py-4 text-left text-lg" onClick={() => shareText(shareable)}>
            <span>{strings.shareSummary}</span>
            <span className="text-slate-400">↗</span>
          </button>
        </div>

        <section className="rounded-[26px] border border-sky-200 bg-sky-50 p-4 text-slate-800">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#005EB8]">Medication schedule</p>
          <p className="mt-2 text-[16px] leading-7">{medicationPlan.medicationName}</p>
          <p className="mt-1 text-[16px] leading-7">{medicationPlan.translatedInstruction}</p>
        </section>

        <section className="rounded-[26px] border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Latest appointment report</p>
          <p className="mt-2 text-[16px] leading-7 text-slate-700">{latestReport.plainLanguageExplanation}</p>
        </section>
      </div>
    );
  };

  const screenContent = journey === 'home' ? renderHome() : journey === 'unwell' ? renderUnwellJourney() : journey === 'appointment' ? renderAppointmentJourney() : renderAftercareJourney();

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
                <header className="px-6 pb-3 pt-12">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>NHS Access Companion</span>
                    <div className="flex items-center gap-2">
                      {journey !== 'home' && (
                        <button type="button" className="rounded-full bg-white px-3 py-1 text-slate-600 shadow-sm ring-1 ring-slate-200" onClick={goHome}>
                          {strings.home}
                        </button>
                      )}
                      <span>
                        {journey === 'home' ? '1/4' : `${stage}/4`}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#005EB8] text-base font-black text-white shadow-lg shadow-sky-900/20">
                      NHS
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500">Accessibility-first prototype</p>
                      <h1 className="text-2xl font-black tracking-tight text-slate-900">{journeyInfo.title}</h1>
                    </div>
                  </div>
                </header>

                <div className="flex-1 overflow-y-auto px-5 pb-4 pt-1">
                  <div className="mx-auto flex max-w-[340px] flex-col gap-4">
                    <section className="rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm">
                      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">{strings.selected}</p>
                      <div className="mt-2 flex items-center justify-between gap-3">
                        <p className="text-base font-semibold text-slate-800">{language}</p>
                        <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-[#005EB8]">{apiState === 'live' ? 'API ready' : apiState === 'mock' ? 'Mock fallback' : 'Local state'}</span>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {languages.slice(0, 4).map((item) => (
                          <button key={item} type="button" onClick={() => setLanguage(item)} className={`rounded-full px-3 py-2 text-sm font-semibold ${item === language ? 'bg-[#005EB8] text-white' : 'bg-slate-50 text-slate-700 ring-1 ring-slate-200'}`}>
                            {item}
                          </button>
                        ))}
                      </div>
                    </section>

                    {screenContent}
                  </div>
                </div>

                <footer className="px-5 pb-5 pt-1">
                  <div className="rounded-[28px] bg-white/95 px-4 py-4 shadow-[0_10px_30px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
                    <div className="flex items-center gap-3">
                      {journey !== 'home' && (
                        <button type="button" onClick={goBack} className="nhs-secondary-button whitespace-nowrap">
                          {strings.back}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          if (journey === 'home') {
                            return;
                          }

                          if (journey === 'unwell') {
                            if (stage === 1) {
                              await runUnwellTranslation();
                              setStage(2);
                              return;
                            }

                            if (stage === 2) {
                              setStage(3);
                              return;
                            }

                            if (stage === 3) {
                              await generateCareSummary();
                              setStage(4);
                              return;
                            }

                            if (stage === 4) {
                              setStage(5);
                              return;
                            }

                            if (stage === 5) {
                              goHome();
                            }
                          }

                          if (journey === 'appointment') {
                            if (stage === 1) {
                              await generateAppointment();
                              setStage(2);
                              return;
                            }

                            if (stage === 2) {
                              setStage(3);
                              return;
                            }

                            if (stage === 3) {
                              goHome();
                            }
                          }

                          if (journey === 'aftercare') {
                            if (stage === 1) {
                              setStage(2);
                              return;
                            }

                            if (stage === 2) {
                              setStage(3);
                              return;
                            }

                            if (stage === 3) {
                              setStage(4);
                              return;
                            }

                            if (stage === 4) {
                              goHome();
                            }
                          }
                        }}
                        className="nhs-large-button flex-1"
                      >
                        {currentActionLabel}
                      </button>
                    </div>
                    {copied && <div className="mt-3 rounded-2xl bg-sky-50 px-4 py-3 text-sm font-medium text-sky-800">Copied to clipboard.</div>}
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
                <h2 className="mt-2 text-4xl font-black tracking-tight text-slate-900">{journeyInfo.title}</h2>
              </div>
              <div className="hidden rounded-[24px] bg-[#005EB8] px-4 py-3 text-right text-white md:block">
                <p className="text-xs uppercase tracking-[0.2em] text-white/70">Current screen</p>
                <p className="mt-1 text-2xl font-black">{journey === 'home' ? 'Welcome' : `Step ${stage}`}</p>
              </div>
            </div>

            <div className="mt-6 rounded-[28px] bg-slate-950 p-5 text-white shadow-[0_18px_48px_rgba(15,23,42,0.22)]">
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-white/60">What this screen highlights</p>
              <ul className="mt-4 space-y-3">
                {currentFeaturePanel.map((item) => (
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
                <p className="mt-2 text-lg leading-8 text-slate-700">{journey === 'home' ? 'Three-stage healthcare journey with simple entry points.' : journeyInfo.subtitle}</p>
              </div>
              <div className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">API readiness</p>
                <p className="mt-2 text-lg leading-8 text-slate-700">The app stays functional with local mock data, and the /api/assist route is ready for structured OpenAI outputs later.</p>
              </div>
            </div>

            <div className="mt-6 rounded-[28px] border border-dashed border-sky-300 bg-sky-50 p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#005EB8]">Current demo state</p>
              <p className="mt-3 text-xl font-bold text-slate-900">{journeyCopy[journey].title}</p>
              <p className="mt-2 text-[16px] leading-7 text-slate-700">
                {journey === 'home' && 'Three journey options designed for digital inclusion and safe NHS access.'}
                {journey === 'unwell' && 'Voice, text, and photo input with translation, simple questions, and a shareable care summary.'}
                {journey === 'appointment' && 'Speech-to-text, translation, plain language explanation, and key information extraction.'}
                {journey === 'aftercare' && 'Medication schedule, health diary, share/download support, and help for family or carers.'}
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
    <section className="rounded-[30px] bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
      <p className="text-[22px] font-black leading-tight text-slate-900">{title}</p>
      {description && <p className="mt-2 text-base leading-7 text-slate-500">{description}</p>}
      <div className="mt-4 grid gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            className={`rounded-2xl border px-4 py-4 text-left text-[16px] font-semibold transition focus:outline-none focus:ring-4 focus:ring-sky-100 ${
              value === option ? 'border-[#005EB8] bg-[#005EB8] text-white shadow-lg shadow-sky-900/15' : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-sky-300 hover:bg-white'
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </section>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[24px] bg-slate-50 p-4">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p className="mt-2 text-[16px] leading-7 text-slate-800">{value}</p>
    </div>
  );
}

export default App;
*/