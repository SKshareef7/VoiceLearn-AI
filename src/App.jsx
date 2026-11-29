import { useEffect, useState } from "react";
import StudentWorkspace from "./StudentWorkspace.jsx";
import { AdminPortal, AuthPage, LandingPage } from "./PublicPages.jsx";
import "./public.css";

const SESSION_KEY = "voicelearn-demo-session";

function readSession() {
  try {
    const saved = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    return saved && ["student", "admin"].includes(saved.role) ? saved : null;
  } catch {
    return null;
  }
}

function App() {
  const [route, setRoute] = useState(window.location.pathname);
  const [session, setSession] = useState(readSession);

  useEffect(() => {
    const handlePopState = () => setRoute(window.location.pathname);
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  function navigate(path) {
    window.history.pushState({}, "", path);
    setRoute(path);
    window.scrollTo(0, 0);
  }

  function signIn(nextSession) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
    navigate(nextSession.role === "admin" ? "/admin" : "/app");
  }

  function signOut() {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
    navigate("/");
  }

  if (route === "/app") {
    if (!session || session.role !== "student") {
      navigate("/login");
      return null;
    }
    return <StudentWorkspace student={session.student} onLogout={signOut} />;
  }

  if (route === "/admin") {
    if (!session || session.role !== "admin") {
      navigate("/admin/login");
      return null;
    }
    return <AdminPortal admin={session} onLogout={signOut} />;
  }

  if (route === "/login" || route === "/signup" || route === "/admin/login") {
    return <AuthPage mode={route.slice(1)} onNavigate={navigate} onSignIn={signIn} />;
  }

  return <LandingPage onNavigate={navigate} />;
}

export default App;
