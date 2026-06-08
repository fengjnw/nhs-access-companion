import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { createAssistMiddleware } from './server/assist/middleware';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');

    return {
        plugins: [
            react(),
            {
                name: 'nhs-access-companion-api',
                configureServer(server) {
                    server.middlewares.use('/api/assist', createAssistMiddleware({
                        apiKey: env.OPENAI_API_KEY || process.env.OPENAI_API_KEY,
                        responsesModel: env.OPENAI_RESPONSES_MODEL || process.env.OPENAI_RESPONSES_MODEL || 'gpt-4o-mini',
                        transcriptionModel: env.OPENAI_TRANSCRIPTION_MODEL || process.env.OPENAI_TRANSCRIPTION_MODEL || 'gpt-4o-mini-transcribe',
                    }));
                },
            },
        ],
    };
});
