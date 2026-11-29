import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { answerStudentQuestion } from "./tutor.js";

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const languages = new Set(["en-IN", "te-IN", "hi-IN", "ta-IN"]);
const students = new Map();
const questions = [];
const quizResults = [];
const notes = [];
const topics = [
  { id: "programming", name: "Programming", description: "Variables, functions, and coding basics" },
  { id: "web", name: "Web development", description: "HTML, CSS, and JavaScript" }
];
let nextNoteId = 1;

app.disable("x-powered-by");
app.use(cors());
app.use(express.json({ limit: "1mb" }));

function isText(value, maxLength) {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= maxLength;
}

function studentStats(studentId) {
  const studentQuestions = questions.filter((item) => item.studentId === studentId);
  const studentResults = quizResults.filter((item) => item.studentId === studentId);
  return {
    questionsAsked: studentQuestions.length,
    quizzesCompleted: studentResults.length,
    averageQuizScore: studentResults.length
      ? Math.round(studentResults.reduce((sum, item) => sum + item.percent, 0) / studentResults.length)
      : null,
    recentActivity: [
      ...studentQuestions.map(({ question, createdAt }) => ({ type: "question", label: question, createdAt })),
      ...studentResults.map(({ topic, percent, createdAt }) => ({ type: "quiz", label: `${topic} quiz · ${percent}%`, createdAt }))
    ].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8)
  };
}

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", app: "VoiceLearn AI", mode: "local-demo" });
});

app.post("/api/auth/demo", (req, res) => {
  const { action, name, email, username, password } = req.body || {};
  if (action === "admin") {
    if (username !== "admin" || password !== "voicelearn-demo") {
      return res.status(401).json({ error: "Demo admin credentials were not accepted." });
    }
    return res.json({ role: "admin", name: "Demo administrator", mode: "demo" });
  }
  if (!["login", "signup"].includes(action)) {
    return res.status(400).json({ error: "Choose a valid demo sign-in action." });
  }
  if (!isText(email, 254) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ error: "Enter a valid email address for your demo profile." });
  }
  const normalizedEmail = email.trim().toLowerCase();
  let student = [...students.values()].find((item) => item.email === normalizedEmail);
  if (!student && action === "login") {
    student = { id: `student-${students.size + 1}`, name: name?.trim() || "Demo student", email: normalizedEmail, status: "active", createdAt: new Date().toISOString() };
    students.set(student.id, student);
  } else if (action === "signup") {
    if (!isText(name, 80)) return res.status(400).json({ error: "Enter your name (up to 80 characters)." });
    if (student) return res.status(409).json({ error: "A demo profile already exists for this email. Use student login." });
    student = { id: `student-${students.size + 1}`, name: name.trim(), email: normalizedEmail, status: "active", createdAt: new Date().toISOString() };
    students.set(student.id, student);
  }
  return res.json({ role: "student", student: { id: student.id, name: student.name, email: student.email }, mode: "demo" });
});

app.post("/api/ask", async (req, res) => {
  const { question, language = "en-IN", studentId = "guest" } = req.body || {};
  if (!isText(question, 1000)) {
    return res.status(400).json({ error: "Enter a question of 1–1000 characters." });
  }
  if (!languages.has(language)) return res.status(400).json({ error: "Choose a supported language." });
  const answer = await answerStudentQuestion(question.trim(), language);
  questions.push({ studentId: String(studentId).slice(0, 100), question: question.trim(), createdAt: new Date().toISOString() });
  res.json({ title: answer.title, text: answer.answer, tip: answer.tip, mode: answer.mode });
});

const quizzes = {
  programming: [
    { q: "What is the main purpose of a variable?", options: ["Store a value", "Repeat code", "Design a page"], answer: 0, why: "A variable stores data that a program can use." },
    { q: "Which one repeats instructions?", options: ["Array", "Loop", "String"], answer: 1, why: "A loop repeats a block of instructions." },
    { q: "What is an algorithm?", options: ["A computer brand", "A sequence of problem-solving steps", "A type of keyboard"], answer: 1, why: "An algorithm is a step-by-step method to solve a problem." }
  ],
  web: [
    { q: "What does HTML mainly define?", options: ["Page structure", "Database storage", "Internet speed"], answer: 0, why: "HTML describes the structure and content of a web page." },
    { q: "Which language adds interactivity to web pages?", options: ["SQL", "JavaScript", "Markdown"], answer: 1, why: "JavaScript is commonly used for web page interactivity." },
    { q: "What does CSS control?", options: ["Visual styling", "Server memory", "User passwords"], answer: 0, why: "CSS controls layout, colors, typography, and other visual styles." }
  ]
};

app.post("/api/quiz", (req, res) => {
  const topic = req.body?.topic || "programming";
  if (typeof topic !== "string" || !Object.hasOwn(quizzes, topic)) {
    return res.status(400).json({ error: "Choose a supported quiz topic." });
  }
  res.json({ questions: quizzes[topic].map(({ q, options }) => ({ q, options })) });
});

app.post("/api/quiz/results", (req, res) => {
  const { topic, answers, studentId = "guest" } = req.body || {};
  if (typeof topic !== "string" || !Object.hasOwn(quizzes, topic) || !Array.isArray(answers) || answers.length !== quizzes[topic].length || answers.some((answer, index) => !Number.isInteger(answer) || answer < 0 || answer >= quizzes[topic][index].options.length)) {
    return res.status(400).json({ error: "Submit one valid answer for each quiz question." });
  }
  const correct = quizzes[topic].reduce((count, item, index) => count + (answers[index] === item.answer ? 1 : 0), 0);
  const result = { studentId: String(studentId).slice(0, 100), topic, correct, total: answers.length, percent: Math.round(correct / answers.length * 100), createdAt: new Date().toISOString() };
  const feedback = quizzes[topic].map((item, index) => ({
    selectedAnswer: item.options[answers[index]],
    correctAnswer: item.options[item.answer],
    correctAnswerIndex: item.answer,
    isCorrect: answers[index] === item.answer,
    explanation: item.why
  }));
  quizResults.push(result);
  res.status(201).json({ result, feedback });
});

app.get("/api/student/stats", (req, res) => {
  const studentId = typeof req.query.studentId === "string" ? req.query.studentId : "guest";
  res.json(studentStats(studentId));
});

app.get("/api/notes", (req, res) => {
  const studentId = typeof req.query.studentId === "string" ? req.query.studentId : "guest";
  res.json({ notes: notes.filter((note) => note.studentId === studentId) });
});

app.post("/api/notes", (req, res) => {
  const { studentId = "guest", title, body } = req.body || {};
  if (!isText(title, 120) || !isText(body, 10000)) {
    return res.status(400).json({ error: "A title (up to 120 characters) and note content (up to 10,000 characters) are required." });
  }
  const note = { id: nextNoteId++, studentId: String(studentId).slice(0, 100), title: title.trim(), body: body.trim(), date: new Date().toLocaleDateString() };
  notes.unshift(note);
  res.status(201).json({ note });
});

app.delete("/api/notes/:id", (req, res) => {
  const noteId = Number(req.params.id);
  const index = notes.findIndex((note) => note.id === noteId);
  if (!Number.isInteger(noteId) || index < 0) return res.status(404).json({ error: "Note not found." });
  notes.splice(index, 1);
  res.status(204).end();
});

app.get("/api/admin/stats", (_req, res) => {
  const average = quizResults.length
    ? Math.round(quizResults.reduce((sum, result) => sum + result.percent, 0) / quizResults.length)
    : null;
  const recentActivity = [
    ...questions.map((item) => ({ studentId: item.studentId, type: "question", label: item.question, createdAt: item.createdAt })),
    ...quizResults.map((item) => ({ studentId: item.studentId, type: "quiz", label: `${item.topic} quiz · ${item.percent}%`, createdAt: item.createdAt }))
  ].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10).map((activity) => ({
    ...activity,
    studentName: students.get(activity.studentId)?.name || "Demo learner"
  }));
  res.json({
    registeredStudents: students.size,
    activeLearners: [...students.values()].filter((student) => student.status === "active").length,
    questionsAsked: questions.length,
    quizzesCompleted: quizResults.length,
    averageQuizScore: average,
    recentActivity
  });
});

app.get("/api/admin/students", (_req, res) => {
  res.json({ students: [...students.values()].map(({ id, name, email, status, createdAt }) => ({ id, name, email, status, createdAt, ...studentStats(id) })) });
});

app.patch("/api/admin/students/:id", (req, res) => {
  const student = students.get(req.params.id);
  if (!student) return res.status(404).json({ error: "Student not found." });
  if (!["active", "paused"].includes(req.body?.status)) return res.status(400).json({ error: "Status must be active or paused." });
  student.status = req.body.status;
  res.json({ student: { id: student.id, name: student.name, email: student.email, status: student.status } });
});

app.get("/api/admin/topics", (_req, res) => res.json({ topics }));

app.post("/api/admin/topics", (req, res) => {
  const { name, description } = req.body || {};
  if (!isText(name, 80) || !isText(description, 240)) {
    return res.status(400).json({ error: "Enter a topic name and description." });
  }
  const topic = { id: `topic-${Date.now()}`, name: name.trim(), description: description.trim() };
  topics.push(topic);
  res.status(201).json({ topic });
});

app.delete("/api/admin/topics/:id", (req, res) => {
  const index = topics.findIndex((topic) => topic.id === req.params.id);
  if (index < 0) return res.status(404).json({ error: "Topic not found." });
  topics.splice(index, 1);
  res.status(204).end();
});

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "API route not found." });
});

if (process.env.NODE_ENV === "production") {
  const distPath = path.resolve(__dirname, "../dist");
  app.use(express.static(distPath));
  app.get("*", (_req, res) => res.sendFile(path.join(distPath, "index.html")));
}

app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);
  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500 ? error.status : 500;
  if (status >= 500) console.error("Request failed:", error);
  res.status(status).json({
    error: status === 400 ? "Request body must be valid JSON." : "An unexpected server error occurred."
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`VoiceLearn AI server running on port ${PORT}`);
});
