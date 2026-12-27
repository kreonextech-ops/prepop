"use client";

import { useEffect, useState, type FormEvent } from "react";
import { X, Loader2, ArrowRight, Check } from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import { launchGoogleSignIn } from "@/lib/supabaseBrowser";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  defaultMode?: "login" | "register";
}

export function AuthModal({ open, onClose, defaultMode = "login" }: AuthModalProps) {
  const { setUser } = useAuth();
  const [mode, setMode] = useState<"login" | "register" | "forgot">(defaultMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    if (open) {
      setMode(defaultMode);
      setError("");
      setInfo("");
    }
  }, [open, defaultMode]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);

    try {
      if (mode === "forgot") {
        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim() }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          setError(data.error || "Could not send reset email.");
        } else {
          setInfo(data.message || "Password reset instructions sent to your email.");
        }
        return;
      }

      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email: email.trim(), password }
          : { email: email.trim(), password, fullName: fullName.trim(), phone: phone.trim() };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }

      if (data.user) {
        setUser(data.user);
      }
      onClose();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError("");
    setGoogleLoading(true);
    try {
      const res = await launchGoogleSignIn("/account");
      if (!res.ok) {
        setError(res.error || "Google Sign-In could not be started.");
      } else if (!res.navigated) {
        onClose();
      }
    } catch {
      setError("Unable to launch Google Sign-In.");
    } finally {
      setGoogleLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/45 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Account sign in"
    >
      <div
        className="animate-fade-up relative w-full max-w-md overflow-hidden rounded-[28px] bg-bg p-7 sm:p-8 shadow-[0_32px_80px_-24px_rgba(45,24,21,0.45),inset_0_1px_0_rgba(255,255,255,0.85)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign in"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-ink/12 bg-white/70 text-espresso transition hover:bg-white"
        >
          <X className="h-4 w-4" />
        </button>

        <img src="/pop-culture-logo.svg" alt="Pop Culture" className="h-7 w-auto" />

        <h2 className="mt-5 font-display text-3xl text-espresso leading-tight">
          {mode === "login"
            ? "Welcome back."
            : mode === "register"
            ? "Create your account."
            : "Reset password."}
        </h2>
        <p className="mt-1 text-sm font-medium text-muted">
          {mode === "login"
            ? "Sign in to manage orders, Crunch Points, and early access."
            : mode === "register"
            ? "Join Pop Culture and earn 50 welcome Crunch Points."
            : "We'll send a reset link straight to your inbox."}
        </p>

        {/* Google Sign-In */}
        {mode !== "forgot" && (
          <div className="mt-6">
            <button
              type="button"
              onClick={handleGoogle}
              disabled={googleLoading}
              className="flex w-full items-center justify-center gap-2.5 rounded-full border border-ink/15 bg-white px-4 py-3 text-sm font-semibold text-espresso shadow-[0_4px_14px_-8px_rgba(45,24,21,0.2)] transition hover:border-ink/30 hover:bg-surface/40 disabled:opacity-70"
            >
              {googleLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
              )}
              Continue with Google
            </button>

            <div className="my-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted/70">
              <span className="h-px flex-1 bg-ink/10" />
              <span>or</span>
              <span className="h-px flex-1 bg-ink/10" />
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className={`space-y-3.5 ${mode === "forgot" ? "mt-6" : ""}`}>
          {mode === "register" && (
            <>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full name"
                className="w-full rounded-xl border border-ink/12 bg-white px-4 py-3 text-sm font-medium text-espresso placeholder:text-muted/65 outline-none transition focus:border-ink/40"
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone number (optional)"
                className="w-full rounded-xl border border-ink/12 bg-white px-4 py-3 text-sm font-medium text-espresso placeholder:text-muted/65 outline-none transition focus:border-ink/40"
              />
            </>
          )}

          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            className="w-full rounded-xl border border-ink/12 bg-white px-4 py-3 text-sm font-medium text-espresso placeholder:text-muted/65 outline-none transition focus:border-ink/40"
          />

          {mode !== "forgot" && (
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded-xl border border-ink/12 bg-white px-4 py-3 text-sm font-medium text-espresso placeholder:text-muted/65 outline-none transition focus:border-ink/40"
            />
          )}

          {mode === "login" && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setMode("forgot");
                  setError("");
                  setInfo("");
                }}
                className="text-xs font-semibold text-muted hover:text-primary transition"
              >
                Forgot password?
              </button>
            </div>
          )}

          {error && <p className="text-xs font-semibold text-primary">{error}</p>}
          {info && (
            <div className="flex items-start gap-2 rounded-xl bg-accent-green/10 px-3.5 py-2.5 text-xs font-semibold text-accent-green">
              <Check className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{info}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 flex w-full items-center justify-center gap-2 rounded-full bg-espresso px-6 py-3.5 text-sm font-semibold text-bg shadow-[0_10px_24px_-10px_rgba(45,24,21,0.5)] transition hover:bg-primary disabled:opacity-70"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Please wait
              </>
            ) : (
              <>
                {mode === "login"
                  ? "Sign In"
                  : mode === "register"
                  ? "Create Account"
                  : "Send Reset Link"}
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <p className="mt-5 text-center text-xs font-medium text-muted">
          {mode === "login" ? (
            <>
              New to Pop Culture?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError("");
                }}
                className="font-bold text-espresso underline underline-offset-4 hover:text-primary"
              >
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
                className="font-bold text-espresso underline underline-offset-4 hover:text-primary"
              >
                Sign in
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
