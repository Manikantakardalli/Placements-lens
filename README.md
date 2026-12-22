# PlacementLens

PlacementLens helps students compare a resume with a job description, find relevant strengths and gaps, refine resume bullets without inventing experience, and practice role-specific interview questions.

## Architecture

```mermaid
flowchart LR
  Student[Student browser] -->|Resume text or PDF + job description| UI[Next.js App Router UI]
  UI -->|POST /api/analyze| Analyze[Analyze route]
  Analyze -->|PDF bytes| PDF[pdf-parse text extraction]
  Analyze -->|Prompt| AI[Gemini or OpenAI API]
  AI -->|Generated JSON| Validate[Zod schema validation]
  Validate -->|Analysis result| UI
  UI -->|POST /api/feedback| Feedback[Interview feedback route]
  Feedback --> AI
  UI -->|Analysis results only| Local[Browser localStorage: last 5]
```

The browser sends resume content to the configured AI provider through a server-side route. Provider keys remain on the server. PDF extraction also happens server-side. Zod validates all generated results before they reach the UI. Resume text is not written to a database or saved in browser history; the last five result summaries and job descriptions are kept in localStorage on the current browser.

## Setup

Requirements: Node.js 20.9 or newer and an API key from either Google AI Studio (Gemini) or OpenAI.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and add at least one API key:

   ```dotenv
   GEMINI_API_KEY=your-gemini-api-key
   # Or use OPENAI_API_KEY instead.
   ```

   If both are set, Gemini is used. API keys are read only in server routes and must not use a `NEXT_PUBLIC_` prefix.

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000), use **Load sample resume & JD** for a demo, or add your own resume and role.

5. Before deployment, run:

   ```bash
   npm run typecheck
   npm run build
   ```

## Screenshot placeholders

Replace these placeholders with current captures when preparing a deployment or portfolio page:

- **Workspace:** `[Screenshot placeholder — resume and job description inputs]`
- **Match report:** `[Screenshot placeholder — fit score, skills, and bullet suggestions]`
- **Interview practice:** `[Screenshot placeholder — tailored questions and answer feedback]`

## Privacy and safety

- Resume content is sent to the configured AI provider to produce the requested analysis; review that provider's data practices before use.
- PlacementLens does not persist resume text to a public database. Analysis results and job descriptions for the last five runs are stored locally in the browser until history is cleared.
- Generated match scores are guidance, not hiring predictions. Check every suggestion and only use bullets that accurately describe your experience.

## Current limitations and future improvements

1. **Scanned PDFs:** the MVP extracts embedded text only; image-only or poorly encoded PDFs need OCR or pasted text.
2. **No accounts or synchronized history:** saved results are browser-local and can be lost when browser storage is cleared. A consent-based account and encrypted storage could make history portable.
3. **No distributed abuse controls:** the MVP limits input sizes and request duration, but a public deployment should add authentication, provider-spend safeguards, and shared rate limiting.

## Scripts

- `npm run dev` — local development
- `npm run typecheck` — TypeScript check
- `npm run build` — production build
- `npm start` — serve the production build
