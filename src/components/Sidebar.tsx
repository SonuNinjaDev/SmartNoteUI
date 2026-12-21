import { MessageSquare, Plus, Sparkles } from "lucide-react";
import type { SessionSummary } from "../types/assistant";

interface SidebarProps {
  isOpen: boolean;
  sessions: SessionSummary[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
}

export function Sidebar({
  isOpen,
  sessions,
  activeSessionId,
  onSelectSession,
}: SidebarProps) {
  return (
    <aside className={`sidebar ${isOpen ? "sidebar--open" : ""}`} aria-label="Sessions">
      <div className="sidebar-inner">
        <button type="button" className="new-session-btn">
          <Plus size={16} />
          <span>New Voice Session</span>
        </button>

        <div className="sidebar-section">
          <div className="sidebar-heading">Recent Sessions</div>
          <ul className="session-list">
            {sessions.map((session) => (
              <li key={session.id}>
                <button
                  type="button"
                  className={`session-item ${
                    session.id === activeSessionId ? "session-item--active" : ""
                  }`}
                  onClick={() => onSelectSession(session.id)}
                >
                  <MessageSquare size={15} />
                  <div className="session-item-text">
                    <span className="session-title">{session.title}</span>
                    <span className="session-time">{session.updatedAt}</span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="sidebar-footer">
          <div className="ui-shell-card">
            <div className="ui-shell-card-title">
              <Sparkles size={14} />
              <span>UI Workspace Ready</span>
            </div>
            <p className="ui-shell-card-copy">
              FastAPI backend and React frontend shell initialized. Voice pipeline features can
              be connected next.
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
