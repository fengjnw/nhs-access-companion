# NHS Access Companion

Mobile app prototype for helping patients communicate before, during, and after NHS care.

The current version is still an MVP. It is meant to be easy to read, run, and extend afterward.

## Run Locally

```bash
npm install
npm run dev
```

Open the local Vite URL shown in the terminal.

The app works without an OpenAI key. If no key is configured, it uses mock responses from `server/assist/mockAssist.ts`.

## What To Look At First

```text
src/app/App.tsx
```

This is the main app screen. It controls:

- selected journey tab: before care, during appointment, after care
- selected language
- local health diary entries
- status messages shown in the phone preview

```text
src/features/
```

Each user journey lives here:

- `unwell/UnwellFlow.tsx`: symptom description and care summary
- `appointment/AppointmentFlow.tsx`: appointment notes and plain-language report
- `aftercare/AftercareFlow.tsx`: medication or follow-up plan
- `diary/HealthDiary.tsx`: local saved summaries
- `language/LanguageSelector.tsx`: language picker

```text
server/assist/
```

This is the local AI/API layer:

- `mockAssist.ts`: fallback demo responses
- `prompt.ts`: prompt instructions and safety boundaries
- `openaiAssist.ts`: OpenAI API calls
- `middleware.ts`: Vite dev-server endpoint for `/api/assist`
- `types.ts`: server-side payload types

## Common Development Tasks

To change the phone app layout:

```text
src/components/AppShell.tsx
src/app/App.tsx
```

To change shared UI styles:

```text
src/components/Button.tsx
src/components/Panel.tsx
src/components/Notice.tsx
src/index.css
```

To add or edit supported languages:

```text
src/data/languages.ts
```

To change demo text, sample appointment notes, or seeded diary entries:

```text
src/data/demoData.ts
```

To change AI output shape:

```text
src/types/assist.ts
server/assist/mockAssist.ts
server/assist/prompt.ts
```

When changing AI output fields, update both frontend types and mock responses. The mock path should stay working because not everyone will have an API key.

## Optional OpenAI Setup

Create `.env`:

```bash
OPENAI_API_KEY=your_api_key_here
OPENAI_RESPONSES_MODEL=gpt-4o-mini
OPENAI_TRANSCRIPTION_MODEL=gpt-4o-mini-transcribe
```

Restart `npm run dev` after editing `.env`.

## Safety Boundary

This project is a communication aid only.

- Do not present it as diagnosis, prescribing, or emergency triage.
- Keep 999 / NHS 111 / GP / pharmacy wording cautious and visible.
- Do not infer medical conditions from images.
- Current diary data is stored only in local React state.

## Useful Scripts

```bash
npm run dev      # Start development server
npm run build    # Type-check and build
npm run preview  # Preview production build
```

Run `npm run build` before sharing major changes.
