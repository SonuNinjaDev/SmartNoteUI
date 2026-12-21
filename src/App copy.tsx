import { useState } from "react";
import { ControlDock } from "./components/ControlDock";
import { Header } from "./components/Header";
import { SettingsDrawer } from "./components/SettingsDrawer";
import { Sidebar } from "./components/Sidebar";
import { TranscriptPanel } from "./components/TranscriptPanel";
import { VoiceOrb } from "./components/VoiceOrb";
import type { AssistantState, SessionSummary, TranscriptMessage } from "./types/assistant";

const INITIAL_SESSIONS: SessionSummary[] = [
  { id: "session-1", title: "New Voice Session", updatedAt: "Just now" },
  { id: "session-2", title: "Architecture Brainstorm", updatedAt: "Placeholder" },
  { id: "session-3", title: "Daily Standup Notes", updatedAt: "Placeholder" },
];

const INITIAL_MESSAGES: TranscriptMessage[] = [];

export function App() {
  const [assistantState, setAssistantState] = useState<AssistantState>("idle");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [activeSessionId, setActiveSessionId] = useState("session-1");

  const handleToggleListening = () => {
    setAssistantState((prev) => (prev === "listening" ? "idle" : "listening"));
  };

  return (
    <div className="app-shell">
      <div className="ambient-glow ambient-glow--top" aria-hidden="true" />
      <div className="ambient-glow ambient-glow--bottom" aria-hidden="true" />

      <Sidebar
        isOpen={isSidebarOpen}
        sessions={INITIAL_SESSIONS}
        activeSessionId={activeSessionId}
        onSelectSession={setActiveSessionId}
      />

      <div className="workspace">
        <Header
          assistantState={assistantState}
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />

        <main className="stage">
          <VoiceOrb state={assistantState} onCycleState={setAssistantState} />
          <TranscriptPanel messages={INITIAL_MESSAGES} />
        </main>

        <ControlDock
          assistantState={assistantState}
          isMuted={isMuted}
          onToggleListening={handleToggleListening}
          onToggleMute={() => setIsMuted((prev) => !prev)}
        />
      </div>

      <SettingsDrawer
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}

export default App;
