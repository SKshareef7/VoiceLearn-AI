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
    assert.equal(utterance.lang, voiceLanguage);
    assert.equal(utterance.voice.lang, voiceLanguage);
  }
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

test("does not choose an English voice for Telugu when no Telugu voice exists", () => {
  const voices = [{ name: "English voice", lang: "en-US" }];
  assert.equal(selectSpeechVoice(voices, "te-IN"), null);
  assert.match(speechVoiceUnavailableMessage("te-IN"), /No Telugu speech voice/);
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
