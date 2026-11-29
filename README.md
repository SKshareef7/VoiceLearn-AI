# VoiceLearn AI

VoiceLearn AI is a voice-first learning app. Students can ask questions, practise with quizzes, save study notes, and review their demo progress. The tutor works offline without an API key and has structured lessons across science, mathematics, programming, and computer science.

> **Prototype disclosure:** Student/admin sign-in is demo authentication, not production security. With no Gemini key, tutor replies come from the offline knowledge base; uncovered topics are clearly identified rather than answered with a generic fallback. Gemini is optional and called only by the Express backend. Demo learner activity is held in server memory and resets when the server restarts; study notes are stored in the browser's local storage.

## Features

- Professional, responsive landing page and separate student and admin portals.
- Demo student login/signup with form validation and logout; no student passwords are collected.
- Demo admin dashboard with learner management, topic management, and activity metrics.
- Chat-style tutor with typed input, browser speech recognition where supported, and text-to-speech.
- Offline structured lessons with explanations, examples, key points, and practice questions covering Physics, Chemistry, Biology, Mathematics, Java, JavaScript, Python, C, Data Structures and Algorithms, Database Management Systems, Computer Organization, and Operating Systems.
- Topic matching for natural-language questions, including the example “Explain photosynthesis in simple words”. English lessons are available throughout; photosynthesis and Python basics also have Telugu and Hindi lesson content. Other lessons use localized section headings and clearly state when their detailed text is in English.
- Optional Gemini tutor integration using Google's official `@google/genai` SDK. The API key remains on the backend; the app makes one request per question and falls back to the offline knowledge base on provider errors or quota limits.
- Gemini failures are classified on the backend; server logs include the HTTP status and a safely redacted provider message, while frontend responses contain only a safe explanation and the offline fallback.
- Multiple-choice quizzes with answer feedback, scoring, and retry.
- Save, copy, view, and delete study notes; notes persist in the current browser.
- Student progress and admin metrics based on actual interactions in the current demo server session.
- Express JSON API, Docker health checks, and Docker Compose startup without an `.env` file.

## Technology stack

- React 18, Vite 6, and `lucide-react`
- Node.js 22 and Express 4
- Google's official `@google/genai` SDK for optional Gemini responses
- Browser Web Speech API where available
- Docker and Docker Compose

## Run with Docker

Install Docker Desktop, open a terminal in the project folder, and run:

```bash
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000). To enable Gemini, copy `.env.example` to `.env` and replace the `GEMINI_API_KEY` placeholder with a key from [Google AI Studio](https://aistudio.google.com/apikey). Keep the key in `.env`; `.gitignore` excludes it, and it is used only by the backend. `GEMINI_MODEL` defaults to `gemini-3.5-flash-lite` and can be changed to another model available to your API key. The backend retries one time after HTTP 503 or 504, then uses the offline tutor if Gemini remains unavailable. Without a configured key, questions use the offline knowledge base. Gemini use is optional and subject to Google's available free-tier quota; this prototype does not configure or require billing. Stop the app with `Ctrl+C`; remove the container with:

```bash
docker compose down
```

Docker Compose passes these settings only to the backend container. Omit `.env` to stay offline.

## Local development

Requires Node.js 22 or newer and npm.

```bash
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Vite proxies `/api` requests to the Express server on port 3000. The backend loads an optional local `.env` using Node's `--env-file-if-exists` flag; no key is needed for offline use.

Build and validate:

```bash
npm run build
npm run check:server
npm run test:tutor
```

The production Docker image serves the built frontend and API on port 3000.

## Demo access

- **Student:** Select **Continue as demo student** on the student login page. Alternatively, log in with any valid email address; student demo login does not ask for a password. Signup asks for a display name and email only.
- **Admin:** Visit the **Admin login** link and use username `admin` and demo password `voicelearn-demo`.

These are public prototype credentials. Do not reuse real credentials or deploy the demo admin login as production authorization. The frontend demo session is stored in browser local storage and is not a secure identity system.

## API

- `GET /api/health` — health and demo-mode status
- `POST /api/auth/demo` — demo student login/signup or admin demo login
- `GET /api/student/stats?studentId=...` — questions, quiz results, and activity for the demo profile
- `POST /api/ask` — uses Gemini when `GEMINI_API_KEY` is configured, otherwise uses offline lessons; Gemini errors and quota limits trigger a clearly labelled offline fallback
- `POST /api/quiz` — quiz questions for `programming` or `web`
- `POST /api/quiz/results` — validate and record quiz answers
- `GET/POST /api/notes`, `DELETE /api/notes/:id` — prototype note endpoints
- `GET /api/admin/stats`, `GET /api/admin/students`, `PATCH /api/admin/students/:id` — demo admin data and learner status
- `GET/POST /api/admin/topics`, `DELETE /api/admin/topics/:id` — in-memory demo topic catalog

## Project structure

```text
voicelearn-ai/
├── src/
│   ├── App.jsx              # Route selection and local demo session
│   ├── PublicPages.jsx      # Landing, authentication, and admin portal
│   ├── StudentWorkspace.jsx # Student tutor, quiz, notes, and progress
│   ├── public.css           # Landing/auth/admin responsive styling
│   ├── styles.css           # Student workspace styling
│   └── main.jsx
├── server/
│   ├── index.js             # Express API and static production hosting
│   ├── tutor.js             # Offline knowledge base, topic matcher, Gemini SDK integration
│   └── tutor.test.js        # Offline tutor and topic-matching tests
├── Dockerfile
├── docker-compose.yml
├── .env.example
└── package.json
```

## Known limitations and future improvements

- Authentication is intentionally frontend/demo-only; the demo admin password is public and the API does not enforce production roles.
- Student profiles, quiz results, topics, and tutor activity use in-memory server data. Notes persist only in each browser's local storage.
- The offline knowledge base is curated content rather than a generative model and cannot answer every possible topic. Add lessons to `server/tutor.js` to expand coverage. Gemini answers require internet access and are subject to Google's current model availability and free-tier quotas. Provider failures fall back to offline lessons without retrying the request.
- Speech features depend on browser/device support and may use browser-managed services.
- Future work: add a persistent database, production identity and authorization, broader Telugu/Hindi/Tamil lesson coverage, and accessibility/user testing.
