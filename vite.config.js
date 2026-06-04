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
    var _a;
    var userText = ((_a = payload.userText) === null || _a === void 0 ? void 0 : _a.trim()) || 'No free text provided.';
    return {
        summary: 'Prototype response prepared. Connect your OpenAI key to return a live, user-specific explanation later.',
        safety: 'This tool supports access to NHS services and does not diagnose conditions.',
        nextSteps: [
            'Use plain-language guidance.',
            'Offer the safest appropriate NHS route.',
            'Translate or read aloud the message if needed.',
        ],
        generatedMessage: "".concat(userText, "\n\nI would like help understanding the next step and how to contact the right NHS service."),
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
                    var body, _a, apiKey, data, controller, completion, rawText, error_1;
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
                                if (!apiKey) {
                                    data = createAssistResponse(body);
                                    response.statusCode = 200;
                                    response.setHeader('Content-Type', 'application/json');
                                    response.end(JSON.stringify({ ok: true, mode: 'placeholder', data: data }));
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
                                    data: createAssistResponse(body),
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
