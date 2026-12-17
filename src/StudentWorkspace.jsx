import { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  createLocalizedUtterance,
  detectSpeechLanguage,
  loadSpeechVoices,
  speechVoiceUnavailableMessage
} from "./speech.js";
import {
  Activity, ArrowRight, BookOpen, Check, ChevronDown, CircleHelp,
  Clock3, FileText, GraduationCap, Headphones, Languages, Lightbulb,
  Menu, Mic, MicOff, MessageCircle, Plus, Send, Sparkles, Target,
  Volume2, VolumeX, X
} from "lucide-react";

const languages = [
  { code: "en-IN", label: "English", short: "EN" },
  { code: "te-IN", label: "తెలుగు", short: "TE" },
  { code: "hi-IN", label: "हिन्दी", short: "HI" },
  { code: "ta-IN", label: "தமிழ்", short: "TA" }
];

const initialMessages = [
  {
    role: "assistant",
    title: "Welcome to VoiceLearn!",
    text: "Hi there! I'm your learning companion. Ask about physics, chemistry, biology, mathematics, programming, or computer science. You can type your question or use the microphone.",
    tip: "Try asking: “Explain photosynthesis in simple words.”"
  }
];

function quizRequestErrorMessage(error, fallback) {
  if (error instanceof SyntaxError) return "The quiz service returned an invalid response. Please retry.";
  if (error instanceof TypeError) return "Couldn't reach the quiz service. Check your connection and try again.";
  return typeof error?.message === "string" && error.message ? error.message : fallback;
}

function StudentWorkspace({ student, onLogout }) {
  const [language, setLanguage] = useState("en-IN");
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState(initialMessages);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [listening, setListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const speechRequestId = useRef(0);
  const [busy, setBusy] = useState(false);
  const [notes, setNotes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(`voicelearn-notes-${student?.id || "demo"}`) || "[]");
    } catch {
      return [];
    }
  });
  const [stats, setStats] = useState({ questionsAsked: 0, quizzesCompleted: 0, averageQuizScore: null, recentActivity: [] });
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [quizTopic, setQuizTopic] = useState("programming");
  const [quiz, setQuiz] = useState([]);
  const [answers, setAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [quizError, setQuizError] = useState("");
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizSubmitting, setQuizSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    setSpeechSupported(Boolean(window.SpeechRecognition || window.webkitSpeechRecognition));
  }, []);

  useEffect(() => {
    localStorage.setItem(`voicelearn-notes-${student?.id || "demo"}`, JSON.stringify(notes));
  }, [notes, student?.id]);

  async function refreshStats() {
    try {
      const response = await fetch(`/api/student/stats?studentId=${encodeURIComponent(student?.id || "guest")}`);
      if (!response.ok) throw new Error("Unable to load learning statistics.");
      setStats(await response.json());
    } catch (error) {
      showToast(error.message);
    }
  }

  useEffect(() => {
    refreshStats();
  }, [student?.id]);

  const latestAnswer = useMemo(
    () => [...messages].reverse().find((message) => message.role === "assistant" && message.text),
    [messages]
  );
  const activityDays = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - index));
      const count = stats.recentActivity.filter(
        (item) => new Date(item.createdAt).toDateString() === date.toDateString()
      ).length;
      return { label: date.toLocaleDateString(undefined, { weekday: "short" }), count };
    });
  }, [stats.recentActivity]);
  const activityPeak = Math.max(1, ...activityDays.map((day) => day.count));
  const recentActivityTotal = activityDays.reduce((total, day) => total + day.count, 0);

  const showToast = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  };

  async function askTutor(text = question) {
    const clean = text.trim();
    if (!clean || busy) return;
    setQuestion("");
    setMessages((current) => [...current, { role: "user", text: clean }]);
    setBusy(true);
    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: clean, language, studentId: student?.id })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Tutor service is not available.");
      setMessages((current) => [...current, { role: "assistant", ...data }]);
      refreshStats();
    } catch (error) {
      setMessages((current) => [
        ...current,
        { role: "assistant", title: "Tutor service issue", text: error.message || "I couldn't reach the tutor service. Please check that the app is running and try again." }
      ]);
    } finally {
      setBusy(false);
    }
  }

  function startListening() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      showToast("Voice input is not supported in this browser. Please type your question.");
      return;
    }
    const recognition = new Recognition();
    recognition.lang = language;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => setListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setQuestion(transcript);
      setListening(false);
    };
    recognition.onerror = () => {
      setListening(false);
      showToast("Couldn't hear that clearly. Please try again.");
    };
    recognition.onend = () => setListening(false);
    recognition.start();
  }

  async function speak(text) {
    const synthesis = window.speechSynthesis;
    const UtteranceConstructor = window.SpeechSynthesisUtterance;
    if (!synthesis || typeof synthesis.speak !== "function" || typeof UtteranceConstructor !== "function") {
      showToast("Text-to-speech is not supported in this browser.");
      return;
    }
    const requestId = ++speechRequestId.current;
    synthesis.cancel();
    setSpeaking(true);
    try {
      const responseLanguage = detectSpeechLanguage(text);
      let voices;
      try {
        voices = await loadSpeechVoices(synthesis);
      } catch {
        if (requestId !== speechRequestId.current) return;
        if (responseLanguage !== "en-IN") {
          setSpeaking(false);
          showToast(speechVoiceUnavailableMessage(responseLanguage));
          return;
        }
        voices = [];
      }
      if (requestId !== speechRequestId.current) return;
      const utterance = createLocalizedUtterance(
        text,
        responseLanguage,
        voices,
        UtteranceConstructor
      );
      if (!utterance) {
        setSpeaking(false);
        showToast(speechVoiceUnavailableMessage(responseLanguage));
        return;
      }
      utterance.rate = 0.94;
      utterance.onstart = () => {
        if (requestId === speechRequestId.current) setSpeaking(true);
      };
      utterance.onend = () => {
        if (requestId === speechRequestId.current) setSpeaking(false);
      };
      utterance.onerror = (event) => {
        if (requestId !== speechRequestId.current) return;
        setSpeaking(false);
        if (event.error !== "canceled" && event.error !== "interrupted") {
          showToast("Speech playback failed. Check your browser and device speech settings and try again.");
        }
      };
      synthesis.speak(utterance);
    } catch {
      if (requestId === speechRequestId.current) {
        setSpeaking(false);
        showToast("Speech playback failed to start. Check your browser and device speech settings and try again.");
      }
    }
  }

  function stopSpeaking() {
    speechRequestId.current += 1;
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }

  function saveLatestNote() {
    if (!latestAnswer) {
      showToast("Ask a question first to create a note.");
      return;
    }
    setNoteTitle(latestAnswer.title || "My study note");
    setNoteBody(`${latestAnswer.text}\n\nRemember: ${latestAnswer.tip || "Revise this concept."}`);
    setActiveTab("notes");
  }

  function addNote() {
    if (!noteTitle.trim() || !noteBody.trim()) {
      showToast("Add a title and note content first.");
      return;
    }
    fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId: student?.id, title: noteTitle, body: noteBody })
    }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to save this note.");
      setNotes((current) => [data.note, ...current]);
      setNoteTitle("");
      setNoteBody("");
      showToast("Study note saved in this browser.");
    }).catch((error) => showToast(error.message));
  }

  async function loadQuiz() {
    setQuizLoading(true);
    setQuizError("");
    try {
      const response = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: quizTopic, studentId: student?.id })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to load quiz. Please try again.");
      if (!Array.isArray(data.questions) || !data.questions.length) {
        throw new Error("The quiz did not return any questions. Please try again.");
      }
      setQuiz(data.questions);
      setAnswers({});
      setQuizResult(null);
      setSubmitted(false);
    } catch (error) {
      setQuiz([]);
      setAnswers({});
      setQuizResult(null);
      setSubmitted(false);
      setQuizError(quizRequestErrorMessage(error, "Unable to load quiz. Please try again."));
    } finally {
      setQuizLoading(false);
    }
  }

  async function submitQuiz() {
    if (quizSubmitting || submitted || quiz.length === 0 || Object.keys(answers).length !== quiz.length) return;
    setQuizSubmitting(true);
    try {
      const response = await fetch("/api/quiz/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: quizTopic, answers: quiz.map((_, index) => answers[index]), studentId: student?.id })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to save your quiz result.");
      }
      if (
        !data.result
        || !Number.isInteger(data.result.correct)
        || !Number.isInteger(data.result.total)
        || !Number.isFinite(data.result.percent)
        || !Array.isArray(data.feedback)
        || data.feedback.length !== quiz.length
        || !data.feedback.every((item) => Number.isInteger(item.correctAnswerIndex)
          && typeof item.correctAnswer === "string"
          && typeof item.isCorrect === "boolean"
          && typeof item.explanation === "string")
      ) {
        throw new Error("The quiz result was incomplete. Please try submitting again.");
      }
      setQuizResult(data);
      setSubmitted(true);
      refreshStats();
    } catch (error) {
      showToast(quizRequestErrorMessage(error, "Unable to save your quiz result."));
    } finally {
      setQuizSubmitting(false);
    }
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><GraduationCap size={23} /></div>
          <div><strong>VoiceLearn</strong><span>AI learning companion</span></div>
          <button className="icon-button close-menu" onClick={() => setMobileMenu(false)} aria-label="Close menu"><X size={18} /></button>
        </div>

        <div className="workspace-label">WORKSPACE</div>
        <nav className="nav-list">
          <button className={`nav-item ${activeTab === "dashboard" ? "active" : ""}`} onClick={() => { setActiveTab("dashboard"); setMobileMenu(false); }}>
            <Activity size={18} /> <span>Overview</span>
          </button>
          <button className={`nav-item ${activeTab === "learn" ? "active" : ""}`} onClick={() => { setActiveTab("learn"); setMobileMenu(false); }}>
            <MessageCircle size={18} /> <span>AI Tutor</span>
          </button>
          <button className={`nav-item ${activeTab === "quiz" ? "active" : ""}`} onClick={() => { setActiveTab("quiz"); setMobileMenu(false); }}>
            <Target size={18} /> <span>Practice & quizzes</span>
          </button>
          <button className={`nav-item ${activeTab === "notes" ? "active" : ""}`} onClick={() => { setActiveTab("notes"); setMobileMenu(false); }}>
            <FileText size={18} /> <span>My study notes</span><span className="nav-count">{notes.length}</span>
          </button>
          <button className={`nav-item ${activeTab === "progress" ? "active" : ""}`} onClick={() => { setActiveTab("progress"); setMobileMenu(false); }}>
            <Activity size={18} /> <span>My progress</span>
          </button>
        </nav>

        <div className="sidebar-spacer" />
        <div className="sidebar-card">
          <div className="sidebar-card-icon"><Sparkles size={17} /></div>
          <strong>Small steps. Big progress.</strong>
          <p>Learn a little every day and build confidence one question at a time.</p>
          <div className="mini-progress"><span /></div>
          <small>Your learning journey starts here</small>
        </div>
        <div className="profile">
          <div className="avatar">{(student?.name || "Student").slice(0, 1).toUpperCase()}</div>
          <div><strong>{student?.name || "Demo student"}</strong><span>Demo learner account</span></div>
          <button className="icon-button profile-chevron" onClick={onLogout} aria-label="Log out">Log out</button>
        </div>
      </aside>

      {mobileMenu && <button className="mobile-scrim" onClick={() => setMobileMenu(false)} aria-label="Close navigation" />}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu-button" onClick={() => setMobileMenu(true)} aria-label="Open menu"><Menu size={20} /></button>
            <div className="breadcrumb">Workspace <span>/</span> <strong>{activeTab === "dashboard" ? "Overview" : activeTab === "learn" ? "AI Tutor" : activeTab === "quiz" ? "Practice & quizzes" : activeTab === "notes" ? "My study notes" : "My progress"}</strong></div>
          </div>
          <div className="topbar-actions">
            <div className="language-picker"><Languages size={16} />
              <select value={language} onChange={(event) => setLanguage(event.target.value)} aria-label="Choose language">
                {languages.map((item) => <option key={item.code} value={item.code}>{item.label}</option>)}
              </select>
              <ChevronDown size={14} />
            </div>
            <div className="status-pill"><span /> Demo mode</div>
          </div>
        </header>

        <div className="content-wrap">
          {activeTab === "dashboard" && (
            <section className="subpage">
              <div className="page-heading compact-heading"><div><div className="eyebrow"><Sparkles size={14} /> YOUR LEARNING SPACE</div><h1>Welcome back, <span>{student?.name?.split(" ")[0] || "learner"}.</span></h1><p>Your demo learning activity at a glance. Explore a tutor, practise, or save a useful idea.</p></div></div>
              <div className="stats-grid">
                <div className="panel stat-card"><div className="stat-icon violet"><MessageCircle size={19} /></div><span>Questions asked</span><strong>{stats.questionsAsked}</strong><small>Curiosity builds understanding</small></div>
                <div className="panel stat-card"><div className="stat-icon blue"><Target size={19} /></div><span>Quizzes completed</span><strong>{stats.quizzesCompleted}</strong><small>Practise at your own pace</small></div>
                <div className="panel stat-card"><div className="stat-icon green"><Activity size={19} /></div><span>Average quiz score</span><strong>{stats.averageQuizScore == null ? "—" : `${stats.averageQuizScore}%`}</strong><small>Based on your demo quizzes</small></div>
                <div className="panel stat-card"><div className="stat-icon orange"><FileText size={19} /></div><span>Study notes</span><strong>{notes.length}</strong><small>Saved in this browser</small></div>
              </div>
              <div className="dashboard-shortcuts">
                <button className="panel shortcut-card" onClick={() => setActiveTab("learn")}><span className="shortcut-icon"><MessageCircle size={20} /></span><strong>Ask your tutor</strong><small>Get a clear, local demo explanation</small><ArrowRight size={17} /></button>
                <button className="panel shortcut-card" onClick={() => setActiveTab("quiz")}><span className="shortcut-icon quiz-shortcut"><Target size={20} /></span><strong>Take a quick quiz</strong><small>Practise what you have learned</small><ArrowRight size={17} /></button>
                <button className="panel shortcut-card" onClick={() => setActiveTab("notes")}><span className="shortcut-icon notes-shortcut"><BookOpen size={20} /></span><strong>Review your notes</strong><small>{notes.length ? `${notes.length} saved for this browser` : "Keep useful ideas close"}</small><ArrowRight size={17} /></button>
              </div>
              <div className="dashboard-insights">
                <section className="panel activity-chart-card">
                  <div className="insight-heading"><div><h3>Learning activity</h3><p>Recent questions and quizzes from your session</p></div><strong className="chart-total">{recentActivityTotal}</strong></div>
                  <div className="weekly-chart" aria-label="Recent learning activity by day">
                    {activityDays.map((day, index) => <div className="chart-day" key={`${day.label}-${index}`} title={`${day.count} activities`}>
                      <div className="chart-track"><span className="chart-bar" style={{ height: `${day.count ? Math.max(12, day.count / activityPeak * 100) : 4}%` }} /></div>
                      <small>{day.label}</small>
                    </div>)}
                  </div>
                </section>
                <section className="panel quiz-insight-card">
                  <div className="insight-heading"><div><h3>Quiz performance</h3><p>Your average across completed quizzes</p></div></div>
                  <div className="quiz-score-layout">
                    <div className="score-ring" style={{ "--score": `${stats.averageQuizScore ?? 0}%` }} aria-label={stats.averageQuizScore == null ? "No quiz score yet" : `Average quiz score ${stats.averageQuizScore}%`}><span>{stats.averageQuizScore == null ? "—" : `${stats.averageQuizScore}%`}</span></div>
                    <div className="quiz-score-copy"><strong>{stats.quizzesCompleted ? `${stats.quizzesCompleted} quiz${stats.quizzesCompleted === 1 ? "" : "zes"} completed` : "Ready when you are"}</strong><p>{stats.quizzesCompleted ? "Every attempt helps you see what is sticking." : "Try a short quiz to start tracking your progress."}</p></div>
                  </div>
                </section>
              </div>
              <section className="panel dashboard-recommendations">
                <div className="insight-heading"><div><h3>Recommended topics</h3><p>Start with a clear, structured lesson</p></div><Sparkles size={17} /></div>
                <div className="recommendation-list">
                  <button className="recommendation-card" onClick={() => { setActiveTab("learn"); askTutor("Explain photosynthesis in simple words"); }}><span className="recommendation-icon"><Sparkles size={17} /></span><span><strong>Photosynthesis</strong><small>Biology · how plants make food</small></span></button>
                  <button className="recommendation-card" onClick={() => { setActiveTab("learn"); askTutor("How do Python functions work?"); }}><span className="recommendation-icon"><Activity size={17} /></span><span><strong>Python functions</strong><small>Programming · reusable instructions</small></span></button>
                  <button className="recommendation-card" onClick={() => { setActiveTab("learn"); askTutor("Solve 2x + 3 = 11"); }}><span className="recommendation-icon"><BookOpen size={17} /></span><span><strong>Linear equations</strong><small>Mathematics · solve step by step</small></span></button>
                </div>
              </section>
              <div className="panel dashboard-activity"><div className="section-heading"><div><h3>Recent learning activity</h3><p>Recorded during this demo server session</p></div><button className="subtle-button" onClick={refreshStats}>Refresh</button></div>{stats.recentActivity.length ? stats.recentActivity.map((item, index) => <div className="dashboard-activity-row" key={`${item.createdAt}-${index}`}><span>{item.type === "quiz" ? <Target size={16} /> : <MessageCircle size={16} />}</span><div><strong>{item.type === "quiz" ? "Quiz completed" : "Tutor question"}</strong><small>{item.label}</small></div><time>{new Date(item.createdAt).toLocaleDateString()}</time></div>) : <div className="dashboard-activity-empty">Your questions and quiz results will appear here as you learn.</div>}</div>
            </section>
          )}

          {activeTab === "learn" && (
            <section className="learn-page">
              <div className="page-heading">
                <div><div className="eyebrow"><Sparkles size={14} /> YOUR PERSONAL LEARNING SPACE</div><h1>What would you like to <span>learn today?</span></h1>
                  <p>Ask anything. Learn at your pace, in the language you're comfortable with.</p></div>
                <div className="heading-art"><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><div className="art-cap"><GraduationCap size={39} /></div><Sparkles className="art-sparkle" size={20} /></div>
              </div>

              <div className="learning-grid">
                <div className="chat-panel panel">
                  <div className="panel-header">
                    <div className="panel-title"><div className="tutor-avatar"><Sparkles size={17} /></div><div><strong>Your tutor</strong><span><i /> Offline knowledge base · optional AI provider</span></div></div>
                    <button className="subtle-button" onClick={() => setMessages(initialMessages)}><Plus size={15} /> New chat</button>
                  </div>
                  <div className="chat-messages">
                    {messages.map((message, index) => (
                      <div className={`message-row ${message.role}`} key={index}>
                        {message.role === "assistant" && <div className="message-avatar"><Sparkles size={15} /></div>}
                        <div className="message-content">
                          {message.role === "assistant" && message.title && <strong className="answer-title">{message.title}</strong>}
                          <div className="message-bubble">
                            {message.role === "assistant" ? (
                              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                {message.text || ""}
                              </ReactMarkdown>
                            ) : (
                              message.text
                            )}
                          </div>
                          {message.tip && <div className="learning-tip"><Lightbulb size={15} /><span>{message.tip}</span></div>}
                          {message.role === "assistant" && message.text && <button className="listen-button" onClick={() => speaking ? stopSpeaking() : speak(message.text)}>{speaking ? <VolumeX size={14} /> : <Volume2 size={14} />}{speaking ? "Stop audio" : "Listen to answer"}</button>}
                        </div>
                        {message.role === "user" && <div className="user-avatar">S</div>}
                      </div>
                    ))}
                    {busy && <div className="typing-indicator"><span /><span /><span /> Preparing a simple explanation...</div>}
                  </div>
                  <div className="composer">
                    <div className="composer-box">
                      <textarea value={question} onChange={(event) => setQuestion(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); askTutor(); } }} placeholder="Ask your question here..." rows={2} />
                      <div className="composer-actions">
                        <span className="composer-hint">Press Enter to send · Shift + Enter for a new line</span>
                        <div className="composer-buttons">
                          <button className={`mic-button ${listening ? "recording" : ""}`} onClick={startListening} title="Speak your question">{listening ? <MicOff size={17} /> : <Mic size={17} />}</button>
                          <button className="send-button" onClick={() => askTutor()} disabled={!question.trim() || busy}><Send size={16} /> <span>Ask tutor</span></button>
                        </div>
                      </div>
                    </div>
                    <div className="voice-caption"><Headphones size={13} /> {speechSupported ? "Voice input available in supported browsers" : "Voice input unavailable here — typing still works"} <span>•</span> Your questions stay in this session</div>
                  </div>
                </div>

                <div className="right-column">
                  <div className="panel quick-panel">
                    <div className="section-heading"><div><h3>Explore topics</h3><p>Pick a subject to get started</p></div><BookOpen size={19} /></div>
                    <div className="topic-list">
                      <button onClick={() => askTutor("Explain JavaScript basics with an example")}><span className="topic-icon purple">{"{ }"}</span><span><strong>Programming</strong><small>JavaScript, variables, functions</small></span><ArrowRight size={16} /></button>
                      <button onClick={() => askTutor("Explain algorithms and time complexity")}><span className="topic-icon blue"><Activity size={18} /></span><span><strong>Algorithms</strong><small>Problem solving, DAA, complexity</small></span><ArrowRight size={16} /></button>
                      <button onClick={() => askTutor("Explain database and SQL basics")}><span className="topic-icon green"><BookOpen size={18} /></span><span><strong>Databases</strong><small>DBMS, SQL, tables, keys</small></span><ArrowRight size={16} /></button>
                      <button onClick={() => askTutor("Help me understand mathematics step by step")}><span className="topic-icon orange">∑</span><span><strong>Mathematics</strong><small>Statistics, formulas, examples</small></span><ArrowRight size={16} /></button>
                    </div>
                  </div>
                  <div className="tip-card">
                    <div className="tip-card-top"><span><Lightbulb size={16} /> LEARNING TIP</span><span className="tip-number">01 / 04</span></div>
                    <h3>Don't just memorize.<br />Understand the <em>why.</em></h3>
                    <p>Ask for a real-life example whenever a concept feels difficult. Connecting ideas to daily life makes them easier to remember.</p>
                    <div className="tip-dots"><i className="selected" /><i /><i /><i /></div>
                  </div>
                  <div className="save-card"><div className="save-card-icon"><FileText size={18} /></div><div><strong>Keep what you learn</strong><p>Turn your latest explanation into a study note.</p></div><button onClick={saveLatestNote} aria-label="Create study note"><ArrowRight size={17} /></button></div>
                </div>
              </div>
            </section>
          )}

          {activeTab === "quiz" && (
            <section className="subpage">
              <div className="page-heading compact-heading"><div><div className="eyebrow"><Target size={14} /> CHECK YOUR UNDERSTANDING</div><h1>Practice makes <span>progress.</span></h1><p>Take a quick quiz and learn from every answer.</p></div></div>
              <div className="panel quiz-panel">
                <div className="quiz-toolbar"><div><h2>Quick knowledge check</h2><p>Three questions · Instant feedback</p></div><select value={quizTopic} disabled={quizLoading || quizSubmitting} onChange={(event) => { setQuizTopic(event.target.value); setQuiz([]); setAnswers({}); setQuizResult(null); setQuizError(""); setSubmitted(false); }}><option value="programming">Programming</option><option value="web">Web development</option></select></div>
                {quiz.length === 0 ? <div className="quiz-empty"><div className="quiz-empty-icon"><Target size={30} /></div><h3>Ready to test what you know?</h3><p>Choose a topic and start a short practice session.</p>{quizError && <div className="form-error" role="alert">{quizError}</div>}<button className="primary-button" disabled={quizLoading} onClick={loadQuiz}>{quizLoading ? "Loading quiz..." : quizError ? "Retry" : "Start quiz"} {!quizLoading && <ArrowRight size={16} />}</button></div> : <div className="quiz-content">
                  {quiz.map((item, index) => {
                    const feedback = quizResult?.feedback[index];
                    return <div className="question-card" key={index}><div className="question-label">QUESTION {index + 1} OF {quiz.length}</div><h3>{item.q}</h3><div className="answer-options">{item.options.map((option, optionIndex) => <button key={optionIndex} disabled={submitted || quizSubmitting} className={`answer-option ${answers[index] === optionIndex ? "chosen" : ""} ${submitted && feedback?.correctAnswerIndex === optionIndex ? "correct" : ""} ${submitted && answers[index] === optionIndex && !feedback?.isCorrect ? "wrong" : ""}`} onClick={() => setAnswers((current) => ({ ...current, [index]: optionIndex }))}><span className="option-letter">{String.fromCharCode(65 + optionIndex)}</span>{option}{submitted && feedback?.correctAnswerIndex === optionIndex && <Check size={16} />}</button>)}</div>{submitted && feedback && <div className="answer-explanation"><Lightbulb size={15} /><span><strong>{feedback.isCorrect ? "Correct." : `Incorrect. Correct answer: ${feedback.correctAnswer}`}</strong> {feedback.explanation}</span></div>}</div>;
                  })}
                  {submitted ? <div className="score-panel"><div><strong>Your score</strong><p>{quizResult.result.correct} out of {quizResult.result.total} correct</p></div><div className="score-number">{quizResult.result.percent}%</div><button className="primary-button" disabled={quizLoading} onClick={loadQuiz}>{quizLoading ? "Loading..." : "Try again"}</button></div> : <button className="primary-button" disabled={Object.keys(answers).length !== quiz.length || quizSubmitting} onClick={submitQuiz}>{quizSubmitting ? "Submitting..." : "Submit answers"} {!quizSubmitting && <ArrowRight size={16} />}</button>}
                </div>}
              </div>
            </section>
          )}

          {activeTab === "notes" && (
            <section className="subpage">
              <div className="page-heading compact-heading"><div><div className="eyebrow"><FileText size={14} /> YOUR PERSONAL LIBRARY</div><h1>Your learning, <span>organized.</span></h1><p>Save useful explanations and revisit them whenever you need.</p></div></div>
              <div className="notes-layout">
                <div className="panel note-editor"><div className="section-heading"><div><h3>Create a study note</h3><p>Write down the ideas you want to remember.</p></div><Plus size={18} /></div><label>NOTE TITLE</label><input value={noteTitle} onChange={(event) => setNoteTitle(event.target.value)} placeholder="e.g. Understanding loops" /><label>NOTE CONTENT</label><textarea value={noteBody} onChange={(event) => setNoteBody(event.target.value)} placeholder="Write your key points here..." rows={8} /><button className="primary-button" onClick={addNote}>Save note <Check size={16} /></button></div>
                <div className="notes-list"><div className="section-heading"><div><h3>Saved notes <span className="count-badge">{notes.length}</span></h3><p>Notes are saved in this browser's local storage.</p></div></div>{notes.length === 0 ? <div className="panel empty-state"><div className="empty-icon"><FileText size={25} /></div><h3>No notes yet</h3><p>Your saved notes will appear here. Ask the tutor a question and use “Save as note” to get started.</p><button className="secondary-button" onClick={() => setActiveTab("learn")}>Go to AI tutor</button></div> : notes.map((note) => <article className="panel saved-note" key={note.id}><div className="saved-note-top"><div className="note-file-icon"><FileText size={17} /></div><span>{note.date}</span><button className="icon-button" onClick={async () => { try { const response = await fetch(`/api/notes/${note.id}`, { method: "DELETE" }); if (!response.ok && response.status !== 404) throw new Error("Unable to delete this note."); setNotes((current) => current.filter((item) => item.id !== note.id)); } catch (error) { showToast(error.message); } }} aria-label="Delete note"><X size={16} /></button></div><h3>{note.title}</h3><p>{note.body}</p><button className="subtle-button" onClick={async () => { try { await navigator.clipboard.writeText(`${note.title}\n\n${note.body}`); showToast("Note copied to clipboard."); } catch { showToast("Clipboard access is unavailable in this browser."); } }}>Copy note</button></article>)}</div>
              </div>
            </section>
          )}

          {activeTab === "progress" && (
            <section className="subpage">
              <div className="page-heading compact-heading"><div><div className="eyebrow"><Activity size={14} /> YOUR LEARNING JOURNEY</div><h1>Every step <span>counts.</span></h1><p>A snapshot of your activity in this learning session.</p></div></div>
              <div className="stats-grid"><div className="panel stat-card"><div className="stat-icon violet"><MessageCircle size={19} /></div><span>Questions asked</span><strong>{stats.questionsAsked}</strong><small>Keep being curious</small></div><div className="panel stat-card"><div className="stat-icon blue"><FileText size={19} /></div><span>Notes saved</span><strong>{notes.length}</strong><small>Your personal knowledge bank</small></div><div className="panel stat-card"><div className="stat-icon green"><Target size={19} /></div><span>Quizzes completed</span><strong>{stats.quizzesCompleted}</strong><small>{stats.averageQuizScore == null ? "Complete a quiz to see your score" : `Average score ${stats.averageQuizScore}%`}</small></div><div className="panel stat-card"><div className="stat-icon orange"><Clock3 size={19} /></div><span>Learning status</span><strong>Active</strong><small>One question at a time</small></div></div>
              <div className="panel progress-message"><div className="progress-illustration"><GraduationCap size={35} /></div><div><h2>You're building a learning habit.</h2><p>Questions and quiz results use demo API data for the current server session. Notes are saved in this browser's local storage.</p><button className="primary-button" onClick={() => setActiveTab("learn")}>Continue learning <ArrowRight size={16} /></button></div></div>
            </section>
          )}

          <footer className="footer"><span>© 2026 VoiceLearn AI</span><span>Made for learners, in every language.</span><span className="footer-help"><CircleHelp size={13} /> Help & feedback</span></footer>
        </div>
      </main>
      {toast && <div className="toast"><Check size={16} />{toast}</div>}
    </div>
  );
}

export default StudentWorkspace;
