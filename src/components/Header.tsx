import { AudioWaveform, PanelLeft, Settings } from "lucide-react";
import type { AssistantState } from "../types/assistant";

interface HeaderProps {
  assistantState: AssistantState;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  onOpenSettings: () => void;
}

const STATE_LABELS: Record<AssistantState, string> = {
  idle: "Standby",
  listening: "Listening",
  thinking: "Processing",
  speaking: "Speaking",
};

export function Header({
  assistantState,
  isSidebarOpen,
  onToggleSidebar,
  onOpenSettings,
}: HeaderProps) {
  return (
    <header className="app-header">
      <div className="header-left">
        <button
          type="button"
          className="icon-btn"
          onClick={onToggleSidebar}
          aria-label={isSidebarOpen ? "Close sidebar" : "Open sidebar"}
          title={isSidebarOpen ? "Close sidebar" : "Open sidebar"}
        >
          <PanelLeft size={18} />
        </button>

        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <AudioWaveform size={18} />
          </span>
          <div className="brand-text">
            <span className="brand-name">Audino</span>
            <span className="brand-tag">Voice Assistant</span>
          </div>
        </div>
      </div>

      <div className="header-right">
        <div className={`status-pill status-pill--${assistantState}`}>
          <span className="status-dot" aria-hidden="true" />
          <span>{STATE_LABELS[assistantState]}</span>
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={onOpenSettings}
          aria-label="Open settings"
          title="Audio & assistant settings"
        >
          <Settings size={18} />
        </button>
      </div>
    </header>
  );
}
