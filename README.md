# PlacementLens 🎯

An AI-powered resume analyzer and interview preparation tool built to help students and job seekers align their resumes with specific job descriptions.

**Live Demo:** [https://YOUR_VERCEL_URL.vercel.app](https://placements-lens.vercel.app)  
**Repository:** [https://github.com/Manikantakardalli/Placements-lens](https://github.com/Manikantakardalli/Placements-lens)

---

## ✨ Features

- **Resume & JD Input:** Upload a text-based PDF resume (up to 8 MB) or paste resume text directly alongside a target job description.
- **0–100 Fit Score:** Calculates a role alignment score with a concise summary of overall fit.
- **Keyword Gap Analysis:** Highlights skills already demonstrated on the resume versus requirements that are missing or need stronger evidence.
- **AI Bullet Rewriting:** Generates tailored suggestions to strengthen resume bullet points for the target role.
- **Interactive Mock Interviews:** Produces 5 role-specific interview practice questions to help candidates prepare for technical and behavioral rounds.
- **Sample Data Mode:** Includes a one-click **"Load sample resume & JD"** button for instant testing and demos.
- **Export & Print:** Download analysis results as a Markdown (`.md`) file or print directly from the browser.

---

## 🛠️ Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router) & [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **AI Integration:** Google Gemini API (`gemini-3.5-flash-lite` via `v1beta` `generateContent` endpoint)
- **Validation:** [Zod](https://zod.dev/) for structured response validation
- **Deployment:** [Vercel](https://vercel.com/) with automatic CI/CD from GitHub

---

## 🔒 Architecture & Security

All AI requests are routed through a server-side Next.js API endpoint (`/api/analyze`) rather than directly from the client. This keeps the `GEMINI_API_KEY` isolated on the server (via `.env.local` locally and Vercel Environment Variables in production) and prevents exposing secret keys in the browser.

Resume text is sent only for the active analysis and is not stored in a public database. Your last 5 results are saved locally in your browser.

---

## 🚀 Getting Started Locally

### Prerequisites
- Node.js 18+
- A Google Gemini API key from [Google AI Studio](https://aistudio.google.com/)

### Installation

1. **Clone the repository**
   ```bash
   git clone [https://github.com/Manikantakardalli/Placements-lens.git](https://github.com/Manikantakardalli/Placements-lens.git)
   cd Placements-lens
