import type { AssistantState } from "../types/assistant";

interface VoiceOrbProps {
  state: AssistantState;
  onCycleState: (nextState: AssistantState) => void;
}

const STATE_COPY: Record<AssistantState, { title: string; subtitle: string }> = {
  idle: {
    title: "Tap the microphone to start",
    subtitle: "Ready for voice or text input",
  },
  listening: {
    title: "Listening to your voice...",
    subtitle: "Speak naturally — waveform preview active",
  },
  thinking: {
    title: "Processing request...",
    subtitle: "Preparing response",
  },
  speaking: {
    title: "Audino is speaking...",
    subtitle: "Audio response preview active",
  },
};

const STATES: AssistantState[] = ["idle", "listening", "thinking", "speaking"];
const WAVE_BARS = [0.45, 0.8, 0.55, 1, 0.65, 0.9, 0.5, 0.75, 0.4];

export function VoiceOrb({ state, onCycleState }: VoiceOrbProps) {
  const { title, subtitle } = STATE_COPY[state];

  return (
    <section className="orb-stage" aria-label="Voice visualizer">
      <div className={`orb-container orb-container--${state}`}>
        <div className="orb-ring orb-ring--outer" aria-hidden="true" />
        <div className="orb-ring orb-ring--inner" aria-hidden="true" />

        <div className="orb-core" aria-hidden="true">
          <div className="orb-waveform">
            {WAVE_BARS.map((height, index) => (
              <span
                key={index}
                className="orb-bar"
                style={{
                  ["--bar-scale" as string]: height,
                  ["--bar-delay" as string]: `${index * 90}ms`,
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="orb-caption">
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>

      <div className="state-preview-bar" role="group" aria-label="Preview UI states">
        {STATES.map((item) => (
          <button
            key={item}
            type="button"
            className={`state-chip ${state === item ? "state-chip--active" : ""}`}
            onClick={() => onCycleState(item)}
          >
            {item}
          </button>
        ))}
      </div>
    </section>
  );
}
