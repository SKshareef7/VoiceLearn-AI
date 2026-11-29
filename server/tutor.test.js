import assert from "node:assert/strict";
import test from "node:test";
import { answerOfflineQuestion, answerStudentQuestion, answerWithGemini, describeGeminiError } from "./tutor.js";

test("answers the requested photosynthesis question with a structured lesson", () => {
  const result = answerOfflineQuestion("Explain photosynthesis in simple words");
  assert.equal(result.title, "Biology: Photosynthesis");
  assert.match(result.answer, /Simple explanation/);
  assert.match(result.answer, /Example/);
  assert.match(result.answer, /Key points/);
  assert.match(result.answer, /Try it/);
  assert.match(result.answer, /glucose/);
  assert.equal(result.mode, "offline-kb");
});

test("matches representative questions across all included subject areas", () => {
  const cases = [
    ["How do speed and acceleration differ?", "Physics:"],
    ["How do I balance N2 + H2 -> NH3?", "Chemistry:"],
    ["What is the nucleus in a cell?", "Biology:"],
    ["Solve 2x + 3 = 11", "Mathematics:"],
    ["How do Java classes and objects work?", "Java:"],
    ["What does a JavaScript function return?", "JavaScript:"],
    ["Explain Python functions simply", "Python:"],
    ["What is an array in C programming?", "C programming:"],
    ["Explain binary search in DSA", "Data Structures and Algorithms:"],
    ["What does a primary key do in a DBMS?", "Database Management Systems:"],
    ["Describe the CPU fetch decode execute cycle", "Computer Organization:"],
    ["What is a process in an operating system?", "Operating Systems:"]
  ];

  for (const [question, expectedTitle] of cases) {
    assert.ok(answerOfflineQuestion(question).title.startsWith(expectedTitle), question);
  }
});

test("provides Telugu and Hindi photosynthesis explanations", () => {
  assert.match(answerOfflineQuestion("Explain photosynthesis", "te-IN").answer, /కిరణజన్య సంయోగక్రియ/);
  assert.match(answerOfflineQuestion("Explain photosynthesis", "hi-IN").answer, /प्रकाश संश्लेषण/);
});

test("does not invent a generic answer for topics outside the offline library", () => {
  const result = answerOfflineQuestion("Explain quantum entanglement in detail");
  assert.match(result.title, /isn't in my offline library/);
  assert.match(result.answer, /I won't guess with a generic answer/);
  assert.doesNotMatch(result.answer, /Start by identifying the key terms/);
});

test("sends the student's question, language, and learning structure through Gemini", async () => {
  const previousModel = process.env.GEMINI_MODEL;
  process.env.GEMINI_MODEL = "gemini-test-model";
  let generationRequest;
  const fakeClient = {
    models: {
      generateContent: async (request) => {
        generationRequest = request;
        return { text: "Simple explanation\nLa fotosíntesis usa la luz del sol." };
      }
    }
  };

  try {
    const result = await answerWithGemini("Explain photosynthesis", "hi-IN", fakeClient);
    assert.equal(generationRequest.model, "gemini-test-model");
    assert.equal(generationRequest.contents, "Explain photosynthesis");
    assert.match(generationRequest.config.systemInstruction, /Hindi/);
    assert.match(generationRequest.config.systemInstruction, /Step-by-step/);
    assert.match(generationRequest.config.systemInstruction, /Follow-up question/);
    assert.equal(result.mode, "gemini");
    assert.match(result.answer, /La fotosíntesis/);
    assert.doesNotMatch(JSON.stringify(result), /GEMINI_API_KEY/);
  } finally {
    if (previousModel === undefined) delete process.env.GEMINI_MODEL;
    else process.env.GEMINI_MODEL = previousModel;
  }
});

test("retries HTTP 503 and 504 once, then succeeds", async () => {
  const previousModel = process.env.GEMINI_MODEL;
  process.env.GEMINI_MODEL = "gemini-3.5-flash-lite";
  try {
    for (const status of [503, 504]) {
      let calls = 0;
      const fakeClient = {
        models: {
          generateContent: async () => {
            calls += 1;
            if (calls === 1) throw Object.assign(new Error("Temporary provider error"), { status });
            return { text: "A successful Gemini response." };
          }
        }
      };

      const result = await answerWithGemini("Explain photosynthesis", "en-IN", fakeClient);
      assert.equal(result.mode, "gemini");
      assert.equal(calls, 2);
    }
  } finally {
    if (previousModel === undefined) delete process.env.GEMINI_MODEL;
    else process.env.GEMINI_MODEL = previousModel;
  }
});

test("does not retry non-temporary errors or retry a temporary error more than once", async () => {
  for (const [status, expectedCalls] of [[429, 1], [503, 2]]) {
    let calls = 0;
    const fakeClient = {
      models: {
        generateContent: async () => {
          calls += 1;
          throw Object.assign(new Error("Temporary provider error"), { status });
        }
      }
    };

    await assert.rejects(answerWithGemini("Explain photosynthesis", "en-IN", fakeClient));
    assert.equal(calls, expectedCalls);
  }
});

test("explains Gemini quota and access errors before using the offline fallback", () => {
  assert.match(describeGeminiError({ status: 429 }), /rate limit or free quota/);
  assert.match(describeGeminiError({ status: 401, message: "API_KEY_INVALID" }), /rejected the API key/);
  assert.match(describeGeminiError({ status: 403 }), /denied access/);
  assert.match(describeGeminiError({ status: 404 }), /GEMINI_MODEL/);
  assert.match(describeGeminiError({ status: 400, message: "Model is not supported for generateContent" }), /GEMINI_MODEL/);
  assert.match(describeGeminiError(new Error("network timeout")), /timed out/);
  assert.match(describeGeminiError(Object.assign(new Error("socket hang up"), { code: "ECONNRESET" })), /network error/);
  assert.match(describeGeminiError({ status: 503 }), /overloaded/);
  assert.match(describeGeminiError(new Error(JSON.stringify({ error: { code: 404, message: "Unknown model" } }))), /GEMINI_MODEL/);
});

test("uses offline lessons without a key and clearly falls back on Gemini quota errors", async () => {
  const previousKey = process.env.GEMINI_API_KEY;
  const originalWarn = console.warn;
  let geminiCalled = false;
  try {
    delete process.env.GEMINI_API_KEY;
    const offline = await answerStudentQuestion("Explain photosynthesis");
    assert.equal(offline.mode, "offline-kb");

    process.env.GEMINI_API_KEY = "test-key-not-a-real-secret";
    console.warn = () => {};
    const fallback = await answerStudentQuestion("Explain photosynthesis", "en-IN", async () => {
      geminiCalled = true;
      throw Object.assign(new Error("RESOURCE_EXHAUSTED"), { status: 429 });
    });
    assert.equal(geminiCalled, true);
    assert.equal(fallback.mode, "offline-fallback");
    assert.match(fallback.tip, /rate limit or free quota/);
    assert.match(fallback.answer, /photosynthesis/i);
    assert.doesNotMatch(JSON.stringify(fallback), /test-key-not-a-real-secret/);
  } finally {
    console.warn = originalWarn;
    if (previousKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousKey;
  }
});

test("logs Gemini's HTTP status and safe provider message without exposing its key", async () => {
  const previousKey = process.env.GEMINI_API_KEY;
  const originalWarn = console.warn;
  const apiKey = "test-key-not-a-real-secret";
  let warning = "";
  try {
    process.env.GEMINI_API_KEY = apiKey;
    console.warn = (...args) => { warning = args.join(" "); };
    const fallback = await answerStudentQuestion("Explain photosynthesis", "en-IN", async () => {
      throw Object.assign(new Error(JSON.stringify({
        error: { code: 503, message: `Temporary provider overload: ${apiKey}`, status: "UNAVAILABLE" }
      })), { status: 503 });
    });

    assert.equal(fallback.mode, "offline-fallback");
    assert.match(warning, /model=gemini-3\.5-flash-lite/);
    assert.match(warning, /HTTP 503/);
    assert.match(warning, /Temporary provider overload/);
    assert.doesNotMatch(warning, new RegExp(apiKey));
    assert.doesNotMatch(JSON.stringify(fallback), new RegExp(apiKey));
    assert.doesNotMatch(JSON.stringify(fallback), /Temporary provider overload/);
  } finally {
    console.warn = originalWarn;
    if (previousKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousKey;
  }
});
