# NHS Access Companion

NHS Access Companion is a post-hackathon MVP for helping digitally excluded patients communicate before, during, and after NHS care.

The project is intentionally small: a React/Vite frontend, a local Vite API middleware, mock AI responses by default, and an optional OpenAI-backed assist endpoint when environment variables are configured.

## What It Does

- **Before care**: turn a symptom description into a clear English summary for NHS staff.
- **During appointment**: turn clinician notes or transcript text into plain-language key points.
- **After care**: turn medication and follow-up instructions into a simple plan.
- **Health diary**: keep shareable summaries in local React state for the current demo session.

## Safety Boundary

This is a communication aid, not a clinical product.

- It does not diagnose.
- It does not prescribe medication.
- It does not replace GP, pharmacy, NHS 111, 999, or clinician advice.
- Demo diary data is stored only in local app state.
- Mock data and sample medical examples are for development only.

## Project Structure

```text
src/
  app/                 App shell and high-level state
  components/          Shared UI primitives
  data/                Demo content, language lists, product copy
  features/            Before-care, appointment, aftercare, diary flows
  lib/                 Client helpers and diary utilities
  types/               Shared TypeScript domain types
server/
  assist/              Local assist API, prompts, OpenAI adapter, mock fallback
```

## Getting Started

```bash
npm install
npm run dev
```

The app runs without an API key because `server/assist/mockAssist.ts` provides deterministic fallback responses.

## Optional OpenAI Setup

Create a local `.env` file:

```bash
OPENAI_API_KEY=your_api_key_here
OPENAI_RESPONSES_MODEL=gpt-4o-mini
OPENAI_TRANSCRIPTION_MODEL=gpt-4o-mini-transcribe
```

Then restart the dev server.

## Scripts

```bash
npm run dev      # Start the local Vite development server
npm run build    # Type-check and build production assets
npm run preview  # Preview the built app locally
```

## Development Notes

- Keep clinical safety text visible when adding new features.
- Put feature-specific UI in `src/features/<feature-name>/`.
- Keep reusable UI in `src/components/`.
- Keep AI prompt and mock behavior in `server/assist/`.
- Prefer small English comments that explain product or safety decisions.
