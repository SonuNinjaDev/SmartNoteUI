import { Mic, MicOff, Send, Volume2, VolumeX } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { AssistantState } from "../types/assistant";

interface ControlDockProps {
  assistantState: AssistantState;
  isMuted: boolean;
  onToggleListening: () => void;
  onToggleMute: () => void;
}

export function ControlDock({
  assistantState,
  isMuted,
  onToggleListening,
  onToggleMute,
}: ControlDockProps) {
  const [draft, setDraft] = useState("");
  const isListening = assistantState === "listening";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim()) return;
    setDraft("");
  };

  return (
    <footer className="control-dock">
      <form className="composer" onSubmit={handleSubmit}>
        <button
          type="button"
          className={`dock-secondary-btn ${isMuted ? "dock-secondary-btn--muted" : ""}`}
          onClick={onToggleMute}
          aria-label={isMuted ? "Unmute output audio" : "Mute output audio"}
          title={isMuted ? "Unmute output audio" : "Mute output audio"}
        >
          {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>

        <input
          type="text"
          className="composer-input"
          placeholder="Type a message or use voice..."
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          aria-label="Message input"
        />

        <button
          type="submit"
          className="dock-secondary-btn"
          disabled={!draft.trim()}
          aria-label="Send message"
          title="Send message"
        >
          <Send size={17} />
        </button>

        <button
          type="button"
          className={`mic-btn ${isListening ? "mic-btn--active" : ""}`}
          onClick={onToggleListening}
          aria-label={isListening ? "Stop listening" : "Start listening"}
          title={isListening ? "Stop listening" : "Start listening"}
        >
          {isListening ? <MicOff size={20} /> : <Mic size={20} />}
        </button>
      </form>

      <p className="dock-hint">
        UI setup mode — microphone &amp; FastAPI endpoints are ready to be wired in next steps.
      </p>
    </footer>
  );
}
