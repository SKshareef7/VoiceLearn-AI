import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import net from "node:net";
import test from "node:test";
import { fileURLToPath } from "node:url";

const serverPath = fileURLToPath(new URL("./index.js", import.meta.url));

async function findAvailablePort() {
  const server = net.createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address();
  await new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
  return port;
}

async function startServer(t) {
  const port = await findAvailablePort();
  const child = spawn(process.execPath, [serverPath], {
    env: { ...process.env, PORT: String(port), GEMINI_API_KEY: "" },
    stdio: "ignore"
  });
  t.after(async () => {
    if (child.exitCode !== null) return;
    const exited = once(child, "exit");
    child.kill();
    await exited;
  });

  const baseUrl = `http://127.0.0.1:${port}`;
  for (let attempt = 0; attempt < 50; attempt += 1) {
    if (child.exitCode !== null) throw new Error("Quiz test server stopped before it became ready.");
    try {
      const response = await fetch(`${baseUrl}/api/health`);
      if (response.ok) return baseUrl;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  }
  throw new Error("Quiz test server did not become ready.");
}

async function postJson(baseUrl, route, body) {
  return fetch(`${baseUrl}${route}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
}

test("quiz API protects answer keys and validates/scorers submissions", async (t) => {
  const baseUrl = await startServer(t);

  await t.test("quiz fetch preserves both topics without answer keys or explanations", async () => {
    for (const topic of ["programming", "web"]) {
      const response = await postJson(baseUrl, "/api/quiz", { topic });
      const data = await response.json();
      assert.equal(response.status, 200);
      assert.equal(data.questions.length, 3);
      for (const question of data.questions) {
        assert.deepEqual(Object.keys(question).sort(), ["options", "q"]);
        assert.equal(Object.hasOwn(question, "answer"), false);
        assert.equal(Object.hasOwn(question, "why"), false);
      }
    }
  });

  await t.test("correct answers produce an authoritative score and post-submit feedback", async () => {
    const response = await postJson(baseUrl, "/api/quiz/results", {
      topic: "programming",
      answers: [0, 1, 1],
      studentId: "quiz-correct",
      correct: 0,
      percent: 0
    });
    const data = await response.json();
    assert.equal(response.status, 201);
    assert.deepEqual(
      { correct: data.result.correct, total: data.result.total, percent: data.result.percent },
      { correct: 3, total: 3, percent: 100 }
    );
    assert.equal(data.feedback.length, 3);
    assert.deepEqual(data.feedback.map(({ isCorrect }) => isCorrect), [true, true, true]);
    assert.equal(data.feedback[0].correctAnswer, "Store a value");
    assert.match(data.feedback[0].explanation, /stores data/i);

    const statsResponse = await fetch(`${baseUrl}/api/student/stats?studentId=quiz-correct`);
    const stats = await statsResponse.json();
    assert.equal(stats.quizzesCompleted, 1);
    assert.equal(stats.averageQuizScore, 100);
  });

  await t.test("incorrect answers are scored by the server", async () => {
    const response = await postJson(baseUrl, "/api/quiz/results", {
      topic: "programming",
      answers: [2, 0, 2],
      studentId: "quiz-incorrect",
      correct: 3,
      percent: 100
    });
    const data = await response.json();
    assert.equal(response.status, 201);
    assert.equal(data.result.correct, 0);
    assert.equal(data.result.percent, 0);
    assert.deepEqual(data.feedback.map(({ isCorrect }) => isCorrect), [false, false, false]);
    assert.equal(data.feedback[0].correctAnswer, "Store a value");
  });

  await t.test("server rejects invalid topics and answer submissions with clear API errors", async () => {
    const invalidTopicResponse = await postJson(baseUrl, "/api/quiz", { topic: "unknown" });
    assert.equal(invalidTopicResponse.status, 400);
    assert.match((await invalidTopicResponse.json()).error, /supported quiz topic/i);

    const invalidSubmissions = [
      { topic: "unknown", answers: [0, 1, 1] },
      { topic: "programming", answers: [0, 1] },
      { topic: "programming", answers: [0, 1, 1.5] },
      { topic: "programming", answers: [0, 1, 3] },
      { topic: "programming", answers: [0, 1, -1] },
      { topic: "programming", answers: "0,1,1" }
    ];

    for (const submission of invalidSubmissions) {
      const response = await postJson(baseUrl, "/api/quiz/results", submission);
      const data = await response.json();
      assert.equal(response.status, 400);
      assert.match(data.error, /valid answer/i);
      assert.equal(Object.hasOwn(data, "result"), false);
    }
  });

  await t.test("admin quiz statistics include completed results", async () => {
    const response = await fetch(`${baseUrl}/api/admin/stats`);
    const stats = await response.json();
    assert.equal(stats.quizzesCompleted, 2);
    assert.equal(typeof stats.averageQuizScore, "number");
  });
});
