import assert from "node:assert/strict";
import test from "node:test";
import {
  createLocalizedUtterance,
  detectSpeechLanguage,
  loadSpeechVoices,
  selectSpeechVoice,
  speechVoiceUnavailableMessage
} from "./speech.js";

const languageCases = [
  ["తెలుగు సమాధానం", "te-IN", "te-IN"],
  ["यह हिन्दी में उत्तर है", "hi-IN", "hi-IN"],
  ["இது தமிழ் பதில்", "ta-IN", "ta-IN"],
  ["This is an English answer", "en-IN", "en-IN"]
];

test("detects response language and creates utterances with matching voice languages", () => {
  class FakeUtterance {
    constructor(text) {
      this.text = text;
    }
  }
  const voices = languageCases.map(([, , lang]) => ({ lang, name: "Test voice" }));

  for (const [text, locale, voiceLanguage] of languageCases) {
    assert.equal(detectSpeechLanguage(text), locale);
    const utterance = createLocalizedUtterance(text, locale, voices, FakeUtterance);
    assert.equal(utterance.lang, locale);
    assert.equal(utterance.voice.lang, voiceLanguage);
  }
});

test("allows the browser default English voice when Android exposes no voices", () => {
  class FakeUtterance {
    constructor(text) {
      this.text = text;
    }
  }
  const utterance = createLocalizedUtterance(
    "This is an English answer",
    "en-IN",
    [],
    FakeUtterance
  );

  assert.ok(utterance);
  assert.equal(utterance.lang, "en-IN");
  assert.equal(utterance.voice, undefined);
});

test("speaks English with the browser default after an Android-style empty voice list", async () => {
  class FakeUtterance {
    constructor(text) {
      this.text = text;
    }
  }
  const synthesis = { getVoices: () => [] };
  const voices = await loadSpeechVoices(synthesis, 5);
  const utterance = createLocalizedUtterance(
    "This is an English answer",
    "en-IN",
    voices,
    FakeUtterance
  );
  let spokenUtterance;
  synthesis.speak = (value) => { spokenUtterance = value; };
  synthesis.speak(utterance);

  assert.equal(spokenUtterance.lang, "en-IN");
  assert.equal(spokenUtterance.voice, undefined);
});

test("matches voice using language code and accepts the closest regional variant", () => {
  const voices = [
    { name: "Telugu voice", lang: "en-US" },
    { name: "Hindi voice", lang: "hi-IN" },
    { name: "Tamil voice", lang: "ta" },
    { name: "English voice", lang: "en-US" }
  ];

  assert.equal(selectSpeechVoice(voices, "hi-IN"), voices[1]);
  assert.equal(selectSpeechVoice(voices, "ta-IN"), voices[2]);
  assert.equal(selectSpeechVoice(voices, "en-IN"), voices[0]);
});

test("does not choose an English voice for Telugu, Hindi, or Tamil when no matching voice exists", () => {
  const voices = [{ name: "English voice", lang: "en-US" }];
  const unavailable = [
    ["te-IN", /No Telugu speech voice/],
    ["hi-IN", /No Hindi speech voice/],
    ["ta-IN", /No Tamil speech voice/]
  ];
  for (const [locale, message] of unavailable) {
    assert.equal(selectSpeechVoice(voices, locale), null);
    assert.equal(createLocalizedUtterance("regional language", locale, voices, class {}), null);
    assert.match(speechVoiceUnavailableMessage(locale), message);
  }
});

test("waits for voiceschanged before returning available voices", async () => {
  let voices = [];
  let listener;
  const expectedVoice = { lang: "te-IN" };
  const synthesis = {
    getVoices: () => voices,
    addEventListener: (_event, callback) => { listener = callback; },
    removeEventListener: () => { listener = null; }
  };

  const pendingVoices = loadSpeechVoices(synthesis, 100);
  voices = [expectedVoice];
  listener();
  assert.deepEqual(await pendingVoices, [expectedVoice]);
  assert.equal(listener, null);
});

test("keeps waiting when voiceschanged fires before Android voices are ready", async () => {
  let voices = [];
  let listener;
  const expectedVoice = { lang: "hi-IN" };
  const synthesis = {
    getVoices: () => voices,
    addEventListener: (_event, callback) => { listener = callback; },
    removeEventListener: () => { listener = null; }
  };

  const pendingVoices = loadSpeechVoices(synthesis, 100);
  listener();
  assert.equal(listener !== null, true);
  voices = [expectedVoice];
  listener();
  assert.deepEqual(await pendingVoices, [expectedVoice]);
  assert.equal(listener, null);
});

test("uses the current voice list at timeout when voiceschanged is not emitted", async () => {
  let voices = [];
  const expectedVoice = { lang: "ta-IN" };
  const synthesis = { getVoices: () => voices };
  const pendingVoices = loadSpeechVoices(synthesis, 20);
  voices = [expectedVoice];
  assert.deepEqual(await pendingVoices, [expectedVoice]);
});
