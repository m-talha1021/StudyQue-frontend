# StudyQue — Frontend

StudyQue turns lectures, notes, and documents into summaries,
explanations, quizzes, flashcards, tests, oral exams, and an AI study
assistant. This repository is the **frontend** (React 19 + Vite 8 +
Firebase 12). The backend is a separate Flask service:
[`m-talha1021/StudyQue-backend`](https://github.com/m-talha1021/StudyQue-backend).

Live site: **https://studyque-ai.vercel.app**

## Features

- Email/password auth with enforced email verification, plus Google sign-in
- Lecture transcription (audio/video → text, with large-file chunking)
- Study material from pasted text, PDF, DOCX, PPTX, and images (OCR)
- AI Summary, Explanation, Quiz, Flashcards, Test Concepts, Oral Exam, and
  AI Chat over your material
- Study history (dashboard), shareable result links, PDF export
- Client-side file converters (Image→PDF, PDF→Image, Word→PDF, PDF→Word)
- Fun Zone games, feedback form, cookie consent
- Plans page (Free vs Pro “coming soon”), first-run onboarding with a
  built-in sample lecture, Privacy Policy and Terms pages, Settings page
  (profile, plan, sign-out, account deletion)
- Google Analytics 4, loaded only when `VITE_GA_MEASUREMENT_ID` is set

## Stack

- React 19, Vite 8, Firebase 12 (Auth + Firestore)
- `pdfjs-dist`, `mammoth`, `tesseract.js`, `jspdf`, `html2pdf.js`

## Plans

StudyQue is free for now. The Free plan allows 5 AI calls and 1
transcription (up to 2 minutes) per day. A Pro plan (150 AI calls / 150
transcriptions per day) is shown in the app as “coming soon” —
no payment flow is wired up yet. The backend reads a `plan` field on
`users/{uid}` (`"free"` by default; a missing field means free).

## License

MIT — see [LICENSE](LICENSE).
