import { X } from "lucide-react";

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsDrawer({ isOpen, onClose }: SettingsDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="drawer-backdrop" role="dialog" aria-modal="true" aria-label="Settings">
      <div className="drawer">
        <div className="drawer-header">
          <div>
            <h2>Assistant Settings</h2>
            <p>UI configuration placeholders for audio &amp; backend</p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close settings"
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          <label className="field">
            <span>Input Microphone</span>
            <select defaultValue="default">
              <option value="default">System Default Microphone</option>
              <option value="external">External USB / Studio Mic</option>
            </select>
          </label>

          <label className="field">
            <span>Assistant Voice</span>
            <select defaultValue="nova">
              <option value="nova">Nova (Balanced)</option>
              <option value="aria">Aria (Warm)</option>
              <option value="echo">Echo (Crisp)</option>
            </select>
          </label>

          <label className="field">
            <span>FastAPI Endpoint</span>
            <input
              type="text"
              defaultValue="http://localhost:8000"
              readOnly
              aria-readonly="true"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
