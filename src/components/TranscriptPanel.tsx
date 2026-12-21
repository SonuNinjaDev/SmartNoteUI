import { Bot, User } from "lucide-react";
import type { TranscriptMessage } from "../types/assistant";

interface TranscriptPanelProps {
  messages: TranscriptMessage[];
}

export function TranscriptPanel({ messages }: TranscriptPanelProps) {
  if (messages.length === 0) {
    return (
      <section className="transcript-empty" aria-label="Suggested prompts">
        <div className="suggestion-grid">
          <div className="suggestion-card">
            <span className="suggestion-label">Daily Briefing</span>
            <p>“Summarize my schedule and priorities for today.”</p>
          </div>
          <div className="suggestion-card">
            <span className="suggestion-label">Quick Note</span>
            <p>“Capture a reminder to review the API spec at 4 PM.”</p>
          </div>
          <div className="suggestion-card">
            <span className="suggestion-label">Voice Query</span>
            <p>“Explain how WebSockets stream low-latency audio.”</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="transcript-panel" aria-label="Conversation transcript">
      {messages.map((message) => (
        <article
          key={message.id}
          className={`transcript-item transcript-item--${message.role}`}
        >
          <div className="transcript-avatar" aria-hidden="true">
            {message.role === "assistant" ? <Bot size={15} /> : <User size={15} />}
          </div>
          <div className="transcript-bubble">
            <div className="transcript-meta">
              <span>{message.role === "assistant" ? "Audino" : "You"}</span>
              <span>{message.timestamp}</span>
            </div>
            <p>{message.content}</p>
          </div>
        </article>
      ))}
    </section>
  );
}
