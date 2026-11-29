import { useEffect, useState } from "react";
import {
  Activity, ArrowRight, BookOpen, Check, ChevronRight, GraduationCap, Headphones,
  Languages, LockKeyhole, LogOut, Mic2, Plus, ShieldCheck, Sparkles, Target, Users, X
} from "lucide-react";

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers }
  });
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || "The demo service could not complete this request.");
  }
  return response.status === 204 ? null : response.json();
}

function Brand({ onClick }) {
  return <button className="public-brand" onClick={onClick}><span className="public-brand-mark"><GraduationCap size={23} /></span><span>VoiceLearn<span className="brand-ai">AI</span><small>Learning, in your language</small></span></button>;
}

export function LandingPage({ onNavigate }) {
  return (
    <div className="marketing-page">
      <header className="marketing-nav">
        <Brand onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} />
        <nav><a href="#features">Features</a><a href="#how-it-works">How it works</a><button className="text-link" onClick={() => onNavigate("/admin/login")}>Admin login</button><button className="button-outline" onClick={() => onNavigate("/login")}>Student login</button><button className="button-primary" onClick={() => onNavigate("/signup")}>Get started <ArrowRight size={16} /></button></nav>
      </header>
      <main>
        <section className="hero-section">
          <div className="hero-copy"><span className="eyebrow-pill"><Sparkles size={14} /> A voice-first learning companion</span><h1>Learn Without<br /><span>Language Barriers.</span></h1><p>Ask questions naturally, hear clear explanations, and build confidence one lesson at a time — in the language that feels like yours.</p><div className="hero-actions"><button className="button-primary button-large" onClick={() => onNavigate("/signup")}>Start learning for free <ArrowRight size={17} /></button><button className="button-outline button-large" onClick={() => onNavigate("/login")}>Explore the demo</button></div><div className="hero-proof"><span className="proof-avatars"><i>A</i><i>ర</i><i>ह</i></span><span>Made for curious learners, everywhere</span></div></div>
          <div className="hero-visual"><div className="visual-glow" /><div className="floating-label label-top"><span><span className="live-dot" /> Tutor is ready</span><strong>Ask in your language</strong></div><div className="demo-window"><div className="demo-window-head"><span className="window-dots"><i /><i /><i /></span><span>YOUR LEARNING SPACE</span><span className="demo-status">DEMO</span></div><div className="demo-tutor"><span className="demo-avatar"><Sparkles size={19} /></span><div><strong>Your AI tutor</strong><small>Offline lessons · optional AI support</small></div></div><div className="demo-question">Can you explain how plants make food?</div><div className="demo-answer"><strong>Photosynthesis, made simple</strong><p>Plants use sunlight, water, and air to make their own food. Think of a leaf as a tiny solar-powered kitchen.</p><span><Headphones size={14} /> Listen to answer</span></div><div className="demo-composer"><span>Ask anything you’re curious about...</span><span className="demo-mic"><Mic2 size={17} /></span></div></div><div className="floating-label label-bottom"><span className="language-bubbles"><i>తె</i><i>हि</i><i>த</i></span><strong>4 languages supported</strong></div></div>
        </section>
        <section className="language-strip"><span>LEARN IN THE LANGUAGE YOU LOVE</span><div><span>తెలుగు</span><i /><span>हिन्दी</span><i /><span>தமிழ்</span><i /><span>English</span></div></section>
        <section className="features-section" id="features"><div className="section-intro"><span className="eyebrow-pill">BUILT FOR BETTER LEARNING</span><h2>Every student deserves<br />a voice in their education.</h2><p>Thoughtful tools that make learning more personal, accessible, and engaging.</p></div><div className="feature-grid"><article className="feature-card"><span className="feature-icon blue-icon"><Mic2 size={21} /></span><h3>Speak or type</h3><p>Ask questions out loud or use the keyboard. Voice input works in supported browsers, with typing always available.</p></article><article className="feature-card"><span className="feature-icon violet-icon"><Languages size={21} /></span><h3>Learn your way</h3><p>Choose Telugu, Hindi, Tamil, or English for voice input and spoken explanations.</p></article><article className="feature-card"><span className="feature-icon green-icon"><Target size={21} /></span><h3>Practise with purpose</h3><p>Check your understanding with quick quizzes and instant, helpful feedback.</p></article><article className="feature-card"><span className="feature-icon amber-icon"><BookOpen size={21} /></span><h3>Keep what matters</h3><p>Save tutor explanations as study notes and revisit your learning progress.</p></article></div></section>
        <section className="how-section" id="how-it-works"><div className="how-copy"><span className="eyebrow-pill">SIMPLE BY DESIGN</span><h2>From question<br />to understanding.</h2><p>A friendly, low-friction way to explore new ideas — at your own pace.</p><button className="button-primary" onClick={() => onNavigate("/signup")}>Try the student demo <ArrowRight size={16} /></button></div><div className="steps-list"><article><span>01</span><div><h3>Choose a language</h3><p>Pick English, తెలుగు, हिन्दी, or தமிழ் to get comfortable.</p></div></article><article><span>02</span><div><h3>Ask your question</h3><p>Speak naturally or type what you want to understand.</p></div></article><article><span>03</span><div><h3>Learn, practise, remember</h3><p>Listen to an explanation, try a quiz, and save a useful note.</p></div></article></div></section>
        <section className="final-cta"><div><span>YOUR NEXT BIG IDEA STARTS WITH A QUESTION</span><h2>Curiosity sounds good<br />in every language.</h2></div><button className="button-primary button-large" onClick={() => onNavigate("/signup")}>Start learning <ArrowRight size={17} /></button></section>
      </main>
      <footer className="marketing-footer"><Brand onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} /><span>© 2026 VoiceLearn AI · A clearly labelled learning prototype</span><button className="text-link" onClick={() => onNavigate("/admin/login")}>Admin portal</button></footer>
    </div>
  );
}

export function AuthPage({ mode, onNavigate, onSignIn }) {
  const isAdmin = mode === "admin/login";
  const isSignup = mode === "signup";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event, action = isAdmin ? "admin" : isSignup ? "signup" : "login", credentials = {}) {
    event?.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = await request("/api/auth/demo", { method: "POST", body: JSON.stringify({ action, name, email, username, password, ...credentials }) });
      onSignIn(isAdmin ? { role: "admin", name: result.name } : { role: "student", student: result.student });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return <div className="auth-page"><header className="marketing-nav auth-nav"><Brand onClick={() => onNavigate("/")} /><button className="text-link" onClick={() => onNavigate("/")}>Back to home <ArrowRight size={15} /></button></header><main className="auth-layout"><section className="auth-aside"><span className="eyebrow-pill"><ShieldCheck size={14} /> DEMO ACCESS</span><h1>{isAdmin ? "A clearer view of learning." : "Your learning journey starts here."}</h1><p>{isAdmin ? "Review prototype activity, manage demo learners, and curate learning topics." : "A welcoming space to ask questions, practise, and learn in your language."}</p><div className="auth-benefits"><span><Check size={16} /> No real passwords or paid API keys</span><span><Check size={16} /> Demo profiles and activity only</span><span><Check size={16} /> Progress saved in this browser</span></div><div className="auth-side-note"><LockKeyhole size={16} /> Prototype demo authentication is not production security.</div></section><section className="auth-card"><span className="auth-card-icon">{isAdmin ? <ShieldCheck size={22} /> : <GraduationCap size={22} />}</span><div className="eyebrow">{isAdmin ? "SEPARATE ADMIN PORTAL" : "STUDENT WORKSPACE"}</div><h2>{isAdmin ? "Admin demo login" : isSignup ? "Create your demo profile" : "Welcome back"}</h2><p>{isAdmin ? "Use the documented demo credentials. This portal is for prototype review." : isSignup ? "No password required — this creates a local demo profile." : "Continue with your demo learner profile."}</p><form onSubmit={submit}>{isAdmin ? <><label htmlFor="admin-user">USERNAME</label><input id="admin-user" value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" required /><label htmlFor="admin-password">DEMO PASSWORD</label><input id="admin-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required /></> : <>{isSignup && <><label htmlFor="student-name">YOUR NAME</label><input id="student-name" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" maxLength={80} required placeholder="e.g. Anu Kumar" /> </>}<label htmlFor="student-email">EMAIL FOR YOUR DEMO PROFILE</label><input id="student-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" maxLength={254} required placeholder="you@example.com" /></>}  <div className="demo-credential-note">{isAdmin ? "Demo credentials are documented in the project README." : "Demo only — do not enter a real password or sensitive information."}</div>{error && <div className="form-error" role="alert">{error}</div>}<button className="button-primary auth-submit" disabled={busy}>{busy ? "Please wait..." : isAdmin ? "Open admin dashboard" : isSignup ? "Create demo profile" : "Continue to learning"} <ArrowRight size={16} /></button></form>{!isAdmin && <><div className="auth-divider"><span>OR</span></div><button className="button-outline demo-access" disabled={busy} onClick={(event) => submit(event, "login", { name: "Anu Demo", email: "student@voicelearn.demo" })}>Continue as demo student <ArrowRight size={15} /></button><p className="auth-switch">{isSignup ? "Already have a profile?" : "New to VoiceLearn?"} <button className="text-link" onClick={() => onNavigate(isSignup ? "/login" : "/signup")}>{isSignup ? "Student login" : "Create a demo profile"}</button></p></>}{isAdmin && <p className="auth-switch"><button className="text-link" onClick={() => onNavigate("/")}>Return to VoiceLearn home</button></p>}</section></main><footer className="auth-footer">VoiceLearn AI · Learning, in your language · Prototype only</footer></div>;
}

const emptyStats = { registeredStudents: 0, activeLearners: 0, questionsAsked: 0, quizzesCompleted: 0, averageQuizScore: null, recentActivity: [] };

export function AdminPortal({ admin, onLogout }) {
  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState(emptyStats);
  const [students, setStudents] = useState([]);
  const [topics, setTopics] = useState([]);
  const [topicName, setTopicName] = useState("");
  const [topicDescription, setTopicDescription] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadData() {
    setError("");
    try {
      const [nextStats, nextStudents, nextTopics] = await Promise.all([
        request("/api/admin/stats"), request("/api/admin/students"), request("/api/admin/topics")
      ]);
      setStats(nextStats);
      setStudents(nextStudents.students);
      setTopics(nextTopics.topics);
    } catch (loadError) {
      setError(loadError.message);
    }
  }

  useEffect(() => { loadData(); }, []);

  async function updateStudent(student) {
    setError("");
    try {
      await request(`/api/admin/students/${encodeURIComponent(student.id)}`, { method: "PATCH", body: JSON.stringify({ status: student.status === "active" ? "paused" : "active" }) });
      await loadData();
    } catch (requestError) { setError(requestError.message); }
  }

  async function addTopic(event) {
    event.preventDefault();
    setError("");
    try {
      await request("/api/admin/topics", { method: "POST", body: JSON.stringify({ name: topicName, description: topicDescription }) });
      setTopicName(""); setTopicDescription(""); setNotice("Topic added to the demo catalog."); await loadData();
    } catch (requestError) { setError(requestError.message); }
  }

  async function removeTopic(id) {
    setError("");
    try {
      await request(`/api/admin/topics/${encodeURIComponent(id)}`, { method: "DELETE" });
      await loadData();
    } catch (requestError) { setError(requestError.message); }
  }

  const metricCards = [
    { label: "Registered students", value: stats.registeredStudents, icon: Users },
    { label: "Active learners", value: stats.activeLearners, icon: Activity },
    { label: "Questions asked", value: stats.questionsAsked, icon: Headphones },
    { label: "Quizzes completed", value: stats.quizzesCompleted, icon: Target },
    { label: "Average quiz score", value: stats.averageQuizScore == null ? "—" : `${stats.averageQuizScore}%`, icon: Check }
  ];
  const recentQuestions = stats.recentActivity.filter((item) => item.type === "question").length;
  const recentQuizzes = stats.recentActivity.filter((item) => item.type === "quiz").length;
  const recentTotal = recentQuestions + recentQuizzes;
  const questionShare = recentTotal ? recentQuestions / recentTotal * 100 : 0;
  const quizShare = recentTotal ? recentQuizzes / recentTotal * 100 : 0;
  const averageScore = stats.averageQuizScore ?? 0;

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <Brand onClick={() => {}} />
        <div className="admin-mode"><ShieldCheck size={15} /> DEMO ADMIN PORTAL</div>
        <nav>
          <button className={tab === "overview" ? "selected" : ""} onClick={() => setTab("overview")}><Activity size={17} /> Overview</button>
          <button className={tab === "students" ? "selected" : ""} onClick={() => setTab("students")}><Users size={17} /> Students <span>{students.length}</span></button>
          <button className={tab === "topics" ? "selected" : ""} onClick={() => setTab("topics")}><BookOpen size={17} /> Learning topics <span>{topics.length}</span></button>
        </nav>
        <div className="admin-sidebar-bottom">
          <p>Prototype metrics only<br />Stored in server memory</p>
          <button onClick={onLogout}><LogOut size={16} /> Log out</button>
        </div>
      </aside>
      <main className="admin-main">
        <header className="admin-topbar">
          <div><span>ADMIN WORKSPACE</span><strong>{tab === "overview" ? "Overview" : tab === "students" ? "Student management" : "Learning topics"}</strong></div>
          <div className="admin-account"><span>{admin.name || "Demo administrator"}</span><span className="admin-avatar">A</span></div>
        </header>
        <div className="admin-content">
          <div className="admin-heading">
            <div>
              <div className="eyebrow">VOICELEARN · LOCAL DEMO DATA</div>
              <h1>{tab === "overview" ? "Learning at a glance" : tab === "students" ? "Student management" : "Learning topic management"}</h1>
              <p>{tab === "overview" ? "Prototype activity gathered during this server session." : tab === "students" ? "Review the demo profiles created in this app." : "Manage topics visible to demo learners."}</p>
            </div>
            <span className="admin-demo-badge"><span /> DEMO MODE</span>
          </div>
          {error && <div className="form-error admin-error" role="alert">{error}</div>}
          {notice && <div className="admin-notice"><Check size={15} /> {notice} <button onClick={() => setNotice("")}><X size={14} /></button></div>}

          {tab === "overview" && <>
            <div className="admin-metrics">
              {metricCards.map(({ label, value, icon: Icon }) => (
                <article className="admin-metric" key={label}>
                  <span><Icon size={18} /></span><small>{label}</small><strong>{value}</strong><em>Live demo session</em>
                </article>
              ))}
            </div>
            <div className="admin-analytics-grid">
              <section className="admin-panel admin-chart-panel" aria-label="Recent activity breakdown">
                <div className="admin-panel-heading">
                  <div><h2>Recent activity mix</h2><p>Breakdown of the latest {stats.recentActivity.length} recorded events</p></div>
                  <Activity size={18} />
                </div>
                {recentTotal ? <>
                  <div className="admin-mix-row">
                    <span><i className="question-dot" /> Tutor questions</span><strong>{recentQuestions}</strong>
                    <div className="admin-mix-track"><i className="question-fill" style={{ width: `${questionShare}%` }} /></div>
                  </div>
                  <div className="admin-mix-row">
                    <span><i className="quiz-dot" /> Quiz attempts</span><strong>{recentQuizzes}</strong>
                    <div className="admin-mix-track"><i className="quiz-fill" style={{ width: `${quizShare}%` }} /></div>
                  </div>
                  <div className="admin-chart-legend"><span><i className="question-dot" /> Questions</span><span><i className="quiz-dot" /> Quizzes</span></div>
                </> : <div className="admin-chart-empty">Activity will appear here as learners ask questions and complete quizzes.</div>}
              </section>
              <section className="admin-panel admin-score-panel">
                <div className="admin-panel-heading"><div><h2>Quiz performance</h2><p>Average across completed quizzes</p></div><Target size={18} /></div>
                <div className="admin-score-content">
                  <div className="admin-score-ring" style={{ "--score": `${averageScore}%` }} aria-label={stats.averageQuizScore == null ? "No quiz score yet" : `Average quiz score ${averageScore}%`}>
                    <span>{stats.averageQuizScore == null ? "—" : `${averageScore}%`}</span>
                  </div>
                  <p>{stats.quizzesCompleted ? `${stats.quizzesCompleted} quiz${stats.quizzesCompleted === 1 ? "" : "zes"} completed this session.` : "Complete a quiz to start tracking learner performance."}</p>
                </div>
              </section>
            </div>
            <section className="admin-panel">
              <div className="admin-panel-heading">
                <div><h2>Recent learner activity</h2><p>Activity recorded by the prototype API</p></div>
                <button className="text-link" onClick={() => setTab("students")}>View students <ChevronRight size={15} /></button>
              </div>
              {stats.recentActivity.length ? <div className="admin-activity-list">
                {stats.recentActivity.map((item, index) => (
                  <article key={`${item.createdAt}-${index}`}>
                    <span className="activity-icon">{item.type === "quiz" ? <Target size={16} /> : <Headphones size={16} />}</span>
                    <div><strong>{item.studentName}</strong><p>{item.label}</p></div>
                    <time>{new Date(item.createdAt).toLocaleString()}</time>
                  </article>
                ))}
              </div> : <div className="admin-empty">No activity yet. Try the student demo to see real prototype activity here.</div>}
            </section>
          </>}

          {tab === "students" && <section className="admin-panel">
            <div className="admin-panel-heading">
              <div><h2>Demo student profiles</h2><p>Student profiles are temporary and reset when the server restarts.</p></div>
              <button className="button-outline" onClick={loadData}>Refresh</button>
            </div>
            {students.length ? <div className="table-scroll">
              <table>
                <thead><tr><th>STUDENT</th><th>QUESTIONS</th><th>QUIZZES</th><th>AVG. SCORE</th><th>STATUS</th><th>ACTION</th></tr></thead>
                <tbody>{students.map((student) => (
                  <tr key={student.id}>
                    <td><strong>{student.name}</strong><small>{student.email}</small></td>
                    <td>{student.questionsAsked}</td><td>{student.quizzesCompleted}</td>
                    <td>{student.averageQuizScore == null ? "—" : `${student.averageQuizScore}%`}</td>
                    <td><span className={`student-status ${student.status}`}>{student.status}</span></td>
                    <td><button className="table-action" onClick={() => updateStudent(student)}>{student.status === "active" ? "Pause" : "Activate"}</button></td>
                  </tr>
                ))}</tbody>
              </table>
            </div> : <div className="admin-empty">No demo students yet. Use student signup or demo access to create a profile.</div>}
          </section>}

          {tab === "topics" && <div className="topic-admin-layout">
            <section className="admin-panel">
              <div className="admin-panel-heading"><div><h2>Learning topic catalog</h2><p>Manage the topics available in this demo.</p></div></div>
              {topics.map((topic) => (
                <article className="managed-topic" key={topic.id}>
                  <span className="managed-topic-icon"><BookOpen size={17} /></span>
                  <div><strong>{topic.name}</strong><p>{topic.description}</p></div>
                  <button aria-label={`Delete ${topic.name}`} onClick={() => removeTopic(topic.id)}><X size={16} /></button>
                </article>
              ))}
              {topics.length === 0 && <div className="admin-empty">No topics in the catalog.</div>}
            </section>
            <form className="admin-panel topic-form" onSubmit={addTopic}>
              <h2>Add a learning topic</h2><p>Changes are temporary demo data.</p>
              <label htmlFor="topic-name">TOPIC NAME</label>
              <input id="topic-name" value={topicName} onChange={(event) => setTopicName(event.target.value)} maxLength={80} required />
              <label htmlFor="topic-description">DESCRIPTION</label>
              <textarea id="topic-description" value={topicDescription} onChange={(event) => setTopicDescription(event.target.value)} maxLength={240} rows={4} required />
              <button className="button-primary"><Plus size={16} /> Add topic</button>
            </form>
          </div>}
          <div className="admin-disclaimer"><ShieldCheck size={15} /> Demo-only admin interface. There is no production authorization or persistent database.</div>
        </div>
      </main>
    </div>
  );
}
