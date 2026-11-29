const speechLanguages = [
  { locale: "te-IN", name: "Telugu", start: 0x0c00, end: 0x0c7f },
  { locale: "hi-IN", name: "Hindi", start: 0x0900, end: 0x097f },
  { locale: "ta-IN", name: "Tamil", start: 0x0b80, end: 0x0bff }
];

const languageNames = {
  "en-IN": "English",
  "te-IN": "Telugu",
  "hi-IN": "Hindi",
  "ta-IN": "Tamil"
};

export function detectSpeechLanguage(text) {
  const counts = new Map(speechLanguages.map(({ locale }) => [locale, 0]));
  for (const character of String(text)) {
    const codePoint = character.codePointAt(0);
    for (const { locale, start, end } of speechLanguages) {
      if (codePoint >= start && codePoint <= end) counts.set(locale, counts.get(locale) + 1);
    }
  }
  return [...counts].reduce((selected, [locale, count]) => (
    count > (counts.get(selected) || 0) ? locale : selected
  ), "en-IN");
}

export function selectSpeechVoice(voices, locale) {
  const requested = locale.toLowerCase();
  const languageCode = requested.split("-")[0];
  const matchingVoices = voices.filter((voice) => typeof voice.lang === "string")
    .map((voice) => ({ voice, code: voice.lang.toLowerCase() }));
  return matchingVoices.find(({ code }) => code === requested)?.voice
    || matchingVoices.find(({ code }) => code === languageCode)?.voice
    || matchingVoices.find(({ code }) => code.startsWith(`${languageCode}-`))?.voice
    || null;
}

export function createLocalizedUtterance(text, locale, voices, UtteranceConstructor) {
  const voice = selectSpeechVoice(voices, locale);
  if (!voice && locale !== "en-IN") return null;
  const utterance = new UtteranceConstructor(text);
  utterance.lang = locale;
  if (voice) utterance.voice = voice;
  return utterance;
}

export function speechVoiceUnavailableMessage(locale) {
  const languageName = languageNames[locale] || "requested language";
  return `No ${languageName} speech voice is available in this browser or device. Enable a ${languageName} voice in your speech settings and try again.`;
}

export function loadSpeechVoices(synthesis, timeoutMs = 3000) {
  const currentVoices = synthesis.getVoices();
  if (currentVoices.length) return Promise.resolve(currentVoices);

  return new Promise((resolve, reject) => {
    let timeout;
    let previousHandler;
    let installedHandler;
    let usingEventListener = false;
    let settled = false;
    const cleanup = () => {
      clearTimeout(timeout);
      if (usingEventListener) {
        synthesis.removeEventListener("voiceschanged", onVoicesChanged);
      } else if (synthesis.onvoiceschanged === installedHandler) {
        synthesis.onvoiceschanged = previousHandler;
      }
    };
    const finish = (voices) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(voices);
    };
    const fail = (error) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(error);
    };
    const onVoicesChanged = () => {
      try {
        const voices = synthesis.getVoices();
        if (voices.length) finish(voices);
      } catch (error) {
        fail(error);
      }
    };

    timeout = setTimeout(() => {
      try {
        finish(synthesis.getVoices());
      } catch (error) {
        fail(error);
      }
    }, timeoutMs);
    usingEventListener = typeof synthesis.addEventListener === "function"
      && typeof synthesis.removeEventListener === "function";
    if (usingEventListener) {
      synthesis.addEventListener("voiceschanged", onVoicesChanged);
    } else {
      previousHandler = synthesis.onvoiceschanged;
      installedHandler = (event) => {
        previousHandler?.call(synthesis, event);
        onVoicesChanged();
      };
      synthesis.onvoiceschanged = installedHandler;
    }
    onVoicesChanged();
  });
}
