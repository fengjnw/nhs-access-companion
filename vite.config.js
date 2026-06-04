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
import { defineConfig } from 'vite';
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
            englishForNHSStaff: text,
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
    return {
        mode: 'simplify',
        plainLanguageExplanation: 'Simplified plain-language output is available in the fallback mode.',
        keyInformation: ['Use medicated shampoo', 'Twice a week', 'Continue for six weeks'],
    };
}
export default defineConfig({
    plugins: [
        react(),
        {
            name: 'nhs-access-companion-api',
            configureServer: function (server) {
                var _this = this;
                server.middlewares.use('/api/assist', function (request, response, next) { return __awaiter(_this, void 0, void 0, function () {
                    var body, _a, apiKey, fallbackData, controller, completion, rawText, error_1;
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
                                apiKey = process.env.OPENAI_API_KEY;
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
                                _b.trys.push([2, 5, , 6]);
                                return [4 /*yield*/, fetch('https://api.openai.com/v1/responses', {
                                        method: 'POST',
                                        signal: controller.signal,
                                        headers: {
                                            Authorization: "Bearer ".concat(apiKey),
                                            'Content-Type': 'application/json',
                                        },
                                        body: JSON.stringify({
                                            model: 'gpt-4.1-mini',
                                            input: [
                                                {
                                                    role: 'system',
                                                    content: 'You support NHS access guidance. Do not diagnose. Return short, plain-language help as JSON.',
                                                },
                                                {
                                                    role: 'user',
                                                    content: JSON.stringify(body),
                                                },
                                            ],
                                        }),
                                    })];
                            case 3:
                                completion = _b.sent();
                                return [4 /*yield*/, completion.text()];
                            case 4:
                                rawText = _b.sent();
                                response.statusCode = completion.ok ? 200 : completion.status;
                                response.setHeader('Content-Type', 'application/json');
                                response.end(JSON.stringify({
                                    ok: completion.ok,
                                    mode: 'openai',
                                    data: fallbackData,
                                    rawText: rawText,
                                }));
                                return [3 /*break*/, 6];
                            case 5:
                                error_1 = _b.sent();
                                response.statusCode = 200;
                                response.setHeader('Content-Type', 'application/json');
                                response.end(JSON.stringify({
                                    ok: true,
                                    mode: 'fallback',
                                    error: error_1 instanceof Error ? error_1.message : 'Unknown error',
                                    data: fallbackData,
                                }));
                                return [3 /*break*/, 6];
                            case 6: return [2 /*return*/];
                        }
                    });
                }); });
            },
        },
    ],
});
