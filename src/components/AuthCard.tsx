import { Eye, EyeOff, Loader2, Lock, Mail, User as UserIcon, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { loginUser, registerUser, type AuthResponse } from "../api/auth";

type AuthMode = "login" | "register";

interface AuthCardProps {
  initialError?: string | null;
  onAuthenticated: (auth: AuthResponse) => void;
}

export function AuthCard({ initialError = null, onAuthenticated }: AuthCardProps) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (mode === "register" && password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const auth =
        mode === "login"
          ? await loginUser({ email: cleanEmail, password })
          : await registerUser({
              email: cleanEmail,
              password,
              fullName,
            });
      onAuthenticated(auth);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : mode === "login"
            ? "Failed to sign in"
            : "Failed to create account"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="items-card auth-card" aria-label="Authentication">
      <header className="items-header">
        <div className="items-title-group">
          <span className="items-logo" aria-hidden="true">
            <Lock size={20} />
          </span>
          <div>
            <h1>{mode === "login" ? "Welcome back" : "Create account"}</h1>
            <p>
              {mode === "login"
                ? "Sign in with your email and password"
                : "Register to save and manage your items"}
            </p>
          </div>
        </div>
      </header>

      <div className="items-tabs auth-tabs" role="tablist" aria-label="Authentication mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "login"}
          className={`items-tab ${mode === "login" ? "items-tab--active" : ""}`}
          onClick={() => switchMode("login")}
          disabled={isSubmitting}
        >
          Sign in
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "register"}
          className={`items-tab ${mode === "register" ? "items-tab--active" : ""}`}
          onClick={() => switchMode("register")}
          disabled={isSubmitting}
        >
          Create account
        </button>
      </div>

      {error && (
        <div className="items-error" role="alert">
          <span>{error}</span>
          <button
            type="button"
            className="items-error-close"
            onClick={() => setError(null)}
            aria-label="Dismiss error"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <form className="auth-form" onSubmit={(e) => void handleSubmit(e)}>
        {mode === "register" && (
          <label className="auth-field">
            <span>Full name (optional)</span>
            <div className="auth-input-wrap">
              <UserIcon size={16} className="auth-input-icon" aria-hidden="true" />
              <input
                type="text"
                className="auth-input"
                placeholder="Jane Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
                disabled={isSubmitting}
              />
            </div>
          </label>
        )}

        <label className="auth-field">
          <span>Email address</span>
          <div className="auth-input-wrap">
            <Mail size={16} className="auth-input-icon" aria-hidden="true" />
            <input
              type="email"
              className="auth-input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
              disabled={isSubmitting}
            />
          </div>
        </label>

        <label className="auth-field">
          <span>Password</span>
          <div className="auth-input-wrap">
            <Lock size={16} className="auth-input-icon" aria-hidden="true" />
            <input
              type={showPassword ? "text" : "password"}
              className="auth-input"
              placeholder={
                mode === "register" ? "At least 8 characters" : "Enter your password"
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
              minLength={mode === "register" ? 8 : 1}
              disabled={isSubmitting}
            />
            <button
              type="button"
              className="auth-toggle-pw"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              disabled={isSubmitting}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </label>

        <button
          type="submit"
          className="items-add-btn auth-submit-btn"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 size={17} className="items-spinner" />
              <span>{mode === "login" ? "Signing in..." : "Creating account..."}</span>
            </>
          ) : (
            <span>{mode === "login" ? "Sign in" : "Create account"}</span>
          )}
        </button>
      </form>
    </main>
  );
}
