var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
function readJsonBody(body) {
    try {
        return JSON.parse(body);
    }
    catch (_a) {
        return {};
    }
}
function readRequestBody(request) {
    return new Promise(function (resolve) {
        var chunks = [];
        request.on('data', function (chunk) { return chunks.push(Buffer.from(chunk)); });
        request.on('end', function () { return resolve(Buffer.concat(chunks).toString('utf8')); });
    });
}
function createAssistResponse(payload) {
    var _a, _b, _c, _d, _e;
    var text = ((_a = payload.text) === null || _a === void 0 ? void 0 : _a.trim()) || 'No free text provided.';
    if (payload.mode === 'translate') {
        return {
            mode: 'translate',
            originalText: text,
            englishText: payload.language === '中文'
                ? 'I have had a red itchy patch on my scalp for several years. It sometimes becomes worse when I am hot or sweating.'
                : text,
            translatedText: payload.language === '中文'
                ? '我有一块头皮发红发痒的地方，已经很多年了。天气热或出汗时会更严重。'
                : text,
            plainLanguageExplanation: 'This helps NHS staff see the issue in English and helps the user understand it in their chosen language.',
            imageContext: payload.imageDataUrl ? 'A photo was included as supporting context. This tool does not diagnose from images.' : '',
        };
    }
    if (payload.mode === 'care_summary') {
        var discomfort = Number((_c = (_b = payload.answers) === null || _b === void 0 ? void 0 : _b.discomfort) !== null && _c !== void 0 ? _c : 3);
        var urgent = String((_e = (_d = payload.answers) === null || _d === void 0 ? void 0 : _d.urgent) !== null && _e !== void 0 ? _e : 'No') === 'Yes';
        var suggestedNextStep = urgent ? 'Emergency 999' : discomfort >= 4 ? 'NHS 111' : 'GP';
        return {
            mode: 'care_summary',
            summary: "Concern: ".concat(text),
            suggestedNextStep: urgent
                ? 'If this feels life-threatening or suddenly severe, call 999 now.'
                : suggestedNextStep === 'NHS 111'
                    ? 'This may be suitable for NHS 111 urgent advice.'
                    : 'This may be suitable for GP advice or an appointment.',
            whyThisMayHelp: 'It gives NHS staff a short plain-language summary and helps the person explain the issue clearly.',
            safetyNote: 'This tool cannot diagnose you. If symptoms worsen or you feel seriously unwell, use NHS 111 or call 999 in an emergency.',
            englishForNHSStaff: payload.note || text,
            shareableSummary: "".concat(text, "\n\nSuggested next step: ").concat(suggestedNextStep),
        };
    }
    if (payload.mode === 'appointment_summary') {
        return {
            mode: 'appointment_summary',
            transcript: text,
            translation: text,
            plainLanguageExplanation: 'The doctor is recommending a treatment plan and follow-up advice.',
            keyInformation: ['Use medicated shampoo', 'Twice a week', 'Continue for six weeks', 'Seek help if symptoms get worse'],
            aftercareActions: ['Follow the shampoo schedule', 'Return if symptoms worsen', 'Keep a note of side effects or missed doses'],
            urgentHelpWarning: 'If you develop breathing problems, heavy bleeding, sudden weakness, or severe worsening, seek urgent help.',
        };
    }
    if (payload.mode === 'aftercare') {
        return {
            mode: 'aftercare',
            summary: 'Medication plan and aftercare support are ready.',
            medicationSchedule: 'Use twice weekly. Tuesday and Friday. For six weeks.',
            reminders: ['Set a reminder before each dose', 'Keep the diary entry for future appointments', 'Share the plan with a carer if needed'],
            shareableSummary: 'Medication: Ketoconazole shampoo\nInstruction: Use twice weekly\nTime: Tuesday and Friday\nDuration: For six weeks',
        };
    }
    if (payload.mode === 'transcribe') {
        return {
            mode: 'transcribe',
            transcript: payload.language === '中文'
                ? '我头皮有一块地方一直痒，有红斑，很多年了。'
                : 'I have had a red itchy patch on my scalp for several years.',
        };
    }
    return {
        mode: 'simplify',
        plainLanguageExplanation: 'Simplified plain-language output is available in the fallback mode.',
        keyInformation: ['Use medicated shampoo', 'Twice a week', 'Continue for six weeks'],
    };
}
function extractResponseText(data) {
    var _a;
    var response = data;
    if (typeof response.output_text === 'string') {
        return response.output_text;
    }
    var text = (_a = response.output) === null || _a === void 0 ? void 0 : _a.flatMap(function (item) { var _a; return (_a = item.content) !== null && _a !== void 0 ? _a : []; }).map(function (content) { return content.text; }).filter(function (item) { return typeof item === 'string'; }).join('\n');
    return text || '';
}
function parseJsonObject(text) {
    var _a;
    var trimmed = text.trim();
    var jsonText = trimmed.startsWith('{') ? trimmed : ((_a = trimmed.match(/\{[\s\S]*\}/)) === null || _a === void 0 ? void 0 : _a[0]) || '';
    if (!jsonText) {
        return {};
    }
    try {
        return JSON.parse(jsonText);
    }
    catch (_b) {
        return {};
    }
}
function dataUrlToBlob(dataUrl) {
    var _a;
    var _b = dataUrl.split(','), header = _b[0], base64 = _b[1];
    var type = ((_a = header.match(/data:(.*?);base64/)) === null || _a === void 0 ? void 0 : _a[1]) || 'application/octet-stream';
    return new Blob([Buffer.from(base64 || '', 'base64')], { type: type });
}
function transcribeAudio(payload, apiKey, transcriptionModel) {
    return __awaiter(this, void 0, void 0, function () {
        var form, transcription, _a, data;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    if (!payload.audioDataUrl) {
                        return [2 /*return*/, createAssistResponse(payload)];
                    }
                    form = new FormData();
                    form.append('model', transcriptionModel);
                    form.append('file', dataUrlToBlob(payload.audioDataUrl), 'symptom-voice.webm');
                    return [4 /*yield*/, fetch('https://api.openai.com/v1/audio/transcriptions', {
                            method: 'POST',
                            headers: {
                                Authorization: "Bearer ".concat(apiKey),
                            },
                            body: form,
                        })];
                case 1:
                    transcription = _b.sent();
                    if (!!transcription.ok) return [3 /*break*/, 3];
                    _a = Error.bind;
                    return [4 /*yield*/, transcription.text()];
                case 2: throw new (_a.apply(Error, [void 0, _b.sent()]))();
                case 3: return [4 /*yield*/, transcription.json()];
                case 4:
                    data = (_b.sent());
                    return [2 /*return*/, {
                            mode: 'transcribe',
                            transcript: data.text || '',
                        }];
            }
        });
    });
}
function createPrompt(payload, fallbackData) {
    var mode = payload.mode || 'simplify';
    var selectedLanguage = payload.language || 'English';
    var fieldsByMode = {
        translate: 'originalText, englishText, translatedText, plainLanguageExplanation, imageContext',
        care_summary: 'summary, suggestedNextStep, whyThisMayHelp, safetyNote, englishForNHSStaff, shareableSummary',
        appointment_summary: 'transcript, translation, plainLanguageExplanation, keyInformation, aftercareActions, urgentHelpWarning',
        aftercare: 'summary, medicationSchedule, reminders, shareableSummary',
        simplify: 'plainLanguageExplanation, keyInformation',
    };
    var modeInstructions = {
        translate: [
            'Translate the user description into clear English for NHS staff.',
            'Also provide a translated version in the selected user language when useful.',
            'If an image is included, describe only observable non-diagnostic context that may help the user explain the issue.',
            'Do not infer a condition, risk level, or diagnosis from the image.',
        ].join(' '),
        care_summary: [
            'Create an accessibility-focused care summary, not a diagnosis.',
            'Use the original concern and any English translation already provided.',
            'Suggest a cautious next step from Pharmacy, GP, NHS 111, or Emergency 999 based only on the user answers.',
            'Include a clear safety note and avoid risk scores or clinical certainty.',
        ].join(' '),
        appointment_summary: [
            'Summarise what the doctor said in plain language.',
            'Extract treatment or medication instructions, follow-up actions, questions to ask, and when to seek urgent help.',
            'Translate into the selected user language where helpful.',
        ].join(' '),
        aftercare: [
            'Create a practical aftercare plan in simple language.',
            'Include medication schedule wording, reminders, and a shareable family or GP summary.',
            'Do not prescribe new medication or add clinical claims.',
        ].join(' '),
        simplify: 'Explain the supplied healthcare text in simple plain language and extract key information.',
    };
    return [
        'You are powering an NHS Access Companion prototype.',
        'Product role: an accessibility layer before, during, and after NHS care.',
        'Hard safety rule: this is not a diagnosis tool. Do not diagnose, prescribe, triage with clinical certainty, or claim clinical accuracy.',
        'Emergency rule: if user-provided information suggests a life-threatening emergency, advise calling 999 immediately.',
        'Image rule: photos are only supporting context to help the user explain their concern. Do not identify a condition from an image.',
        "Mode: ".concat(mode, ". Selected user language: ").concat(selectedLanguage, "."),
        "Return only one JSON object with these fields when applicable: ".concat(fieldsByMode[mode] || fieldsByMode.simplify, "."),
        "Mode instructions: ".concat(modeInstructions[mode] || modeInstructions.simplify),
        'Use simple, high-contrast, plain language suitable for digitally excluded NHS users.',
        'Keep answers concise enough for a mobile screen.',
        "User text: ".concat(payload.text || ''),
        "Known English translation or note: ".concat(payload.note || ''),
        "Image filename if present: ".concat(payload.imageName || ''),
        "Answers: ".concat(JSON.stringify(payload.answers || {})),
        "Fallback shape example: ".concat(JSON.stringify(fallbackData)),
    ].join('\n');
}
export default defineConfig(function (_a) {
    var mode = _a.mode;
    var env = loadEnv(mode, process.cwd(), '');
    return {
        plugins: [
            react(),
            {
                name: 'nhs-access-companion-api',
                configureServer: function (server) {
                    var _this = this;
                    server.middlewares.use('/api/assist', function (request, response, next) { return __awaiter(_this, void 0, void 0, function () {
                        var body, _a, apiKey, fallbackData, controller, data_1, content, completion, rawJson, parsed, data, error_1;
                        return __generator(this, function (_b) {
                            switch (_b.label) {
                                case 0:
                                    if (request.method !== 'POST') {
                                        next();
                                        return [2 /*return*/];
                                    }
                                    _a = readJsonBody;
                                    return [4 /*yield*/, readRequestBody(request)];
                                case 1:
                                    body = _a.apply(void 0, [_b.sent()]);
                                    apiKey = env.OPENAI_API_KEY || process.env.OPENAI_API_KEY;
                                    fallbackData = createAssistResponse(body);
                                    if (!apiKey) {
                                        response.statusCode = 200;
                                        response.setHeader('Content-Type', 'application/json');
                                        response.end(JSON.stringify({ ok: true, mode: 'placeholder', data: fallbackData }));
                                        return [2 /*return*/];
                                    }
                                    controller = new AbortController();
                                    request.on('close', function () { return controller.abort(); });
                                    _b.label = 2;
                                case 2:
                                    _b.trys.push([2, 7, , 8]);
                                    if (!(body.mode === 'transcribe')) return [3 /*break*/, 4];
                                    return [4 /*yield*/, transcribeAudio(body, apiKey, env.OPENAI_TRANSCRIPTION_MODEL || process.env.OPENAI_TRANSCRIPTION_MODEL || 'gpt-4o-mini-transcribe')];
                                case 3:
                                    data_1 = _b.sent();
                                    response.statusCode = 200;
                                    response.setHeader('Content-Type', 'application/json');
                                    response.end(JSON.stringify({ ok: true, mode: 'openai', data: data_1 }));
                                    return [2 /*return*/];
                                case 4:
                                    content = [
                                        {
                                            type: 'input_text',
                                            text: createPrompt(body, fallbackData),
                                        },
                                    ];
                                    if (body.imageDataUrl) {
                                        content.push({
                                            type: 'input_image',
                                            image_url: body.imageDataUrl,
                                            detail: 'low',
                                        });
                                    }
                                    return [4 /*yield*/, fetch('https://api.openai.com/v1/responses', {
                                            method: 'POST',
                                            signal: controller.signal,
                                            headers: {
                                                Authorization: "Bearer ".concat(apiKey),
                                                'Content-Type': 'application/json',
                                            },
                                            body: JSON.stringify({
                                                model: env.OPENAI_RESPONSES_MODEL || process.env.OPENAI_RESPONSES_MODEL || 'gpt-4o-mini',
                                                input: [
                                                    {
                                                        role: 'system',
                                                        content: 'Return only valid JSON. Support NHS access, translation, transcription summaries, and aftercare. Never diagnose.',
                                                    },
                                                    {
                                                        role: 'user',
                                                        content: content,
                                                    },
                                                ],
                                            }),
                                        })];
                                case 5:
                                    completion = _b.sent();
                                    return [4 /*yield*/, completion.json()];
                                case 6:
                                    rawJson = _b.sent();
                                    if (!completion.ok) {
                                        throw new Error(JSON.stringify(rawJson));
                                    }
                                    parsed = parseJsonObject(extractResponseText(rawJson));
                                    data = __assign(__assign({}, fallbackData), parsed);
                                    response.statusCode = 200;
                                    response.setHeader('Content-Type', 'application/json');
                                    response.end(JSON.stringify({
                                        ok: true,
                                        mode: 'openai',
                                        data: data,
                                    }));
                                    return [3 /*break*/, 8];
                                case 7:
                                    error_1 = _b.sent();
                                    response.statusCode = 200;
                                    response.setHeader('Content-Type', 'application/json');
                                    response.end(JSON.stringify({
                                        ok: true,
                                        mode: 'fallback',
                                        error: error_1 instanceof Error ? error_1.message : 'Unknown error',
                                        data: fallbackData,
                                    }));
                                    return [3 /*break*/, 8];
                                case 8: return [2 /*return*/];
                            }
                        });
                    }); });
                },
            },
        ],
    };
});
