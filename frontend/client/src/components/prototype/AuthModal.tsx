import React from "react";
import { useZoid } from "@/contexts/ZoidPrototypeContext";
import { SPORTS } from "@/lib/zoidData";
import { Logo } from "./Shared";
import { Spinner } from "./LoadingState";

const GoogleMark: React.FC = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
    <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z" />
  </svg>
);

export const AuthModal: React.FC = () => {
  const {
    authMode,
    setAuthMode,
    auth,
    signIn,
    signInGoogle,
    ob,
    setOb,
    nextStep,
    toggleSport,
    confirmNoticeEmail,
    dismissConfirmNotice,
    requestReset,
    isRecovering,
    completeRecovery,
  } = useZoid();

  const [signInEmail, setSignInEmail] = React.useState("");
  const [signInPassword, setSignInPassword] = React.useState("");
  const [showForgot, setShowForgot] = React.useState(false);
  const [forgotEmail, setForgotEmail] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [newPasswordConfirm, setNewPasswordConfirm] = React.useState("");
  // One busy flag per async auth action so its button disables and
  // shows a spinner while the request is in flight.
  const [busy, setBusy] = React.useState<string | null>(null);

  const runBusy = async (key: string, fn: () => Promise<unknown>) => {
    if (busy) return;
    setBusy(key);
    try {
      await fn();
    } finally {
      setBusy(null);
    }
  };

  if (confirmNoticeEmail) {
    return (
      <div className="modal notice">
        <div>
          <Logo centered />
          <h2>Check your email</h2>
          <p className="notice-body">
            We sent a link to{" "}
            <span className="notice-email">{confirmNoticeEmail}</span>. Open
            it to continue — then come back and sign in.
          </p>
          <p className="notice-hint">
            It may take a minute to arrive — check your spam folder if you
            don&rsquo;t see it.
          </p>
          <button className="btn" onClick={dismissConfirmNotice}>
            OK
          </button>
        </div>
      </div>
    );
  }

  if (showForgot) {
    return (
      <div
        className="modal"
        onClick={(e) => {
          if (e.target === e.currentTarget) setShowForgot(false);
        }}
      >
        <div>
          <button
            className="modal-close"
            type="button"
            aria-label="Close"
            onClick={() => setShowForgot(false)}
          >
            &times;
          </button>
          <Logo centered />
          <h2>Forgot password?</h2>
          <p className="sub">Enter your email and we&rsquo;ll send you a link to reset your password.</p>
          <input
            type="email"
            placeholder="Email"
            value={forgotEmail}
            onChange={(e) => setForgotEmail(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") void runBusy("reset", () => requestReset(forgotEmail));
            }}
          />
          <button className="btn" disabled={busy !== null} onClick={() => void runBusy("reset", () => requestReset(forgotEmail))}>
            {busy === "reset" ? <><Spinner /> Sending…</> : "Send reset link"}
          </button>
          <p onClick={() => setShowForgot(false)}>
            Back to <span className="auth-link">sign in</span>
          </p>
        </div>
      </div>
    );
  }

  if (isRecovering) {
    return (
      <div className="modal notice">
        <div>
          <Logo centered />
          <h2>Set a new password</h2>
          <input
            type="password"
            placeholder="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <input
            type="password"
            placeholder="Confirm new password"
            value={newPasswordConfirm}
            onChange={(e) => setNewPasswordConfirm(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter")
                void runBusy("recovery", () => completeRecovery(newPassword, newPasswordConfirm));
            }}
          />
          <button
            className="btn"
            disabled={busy !== null}
            onClick={() => void runBusy("recovery", () => completeRecovery(newPassword, newPasswordConfirm))}
          >
            {busy === "recovery" ? <><Spinner /> Updating…</> : "Update password"}
          </button>
        </div>
      </div>
    );
  }

  if (!authMode) return null;

  const headings = [
    "What should we call you?",
    "Secure your account",
    "Pick your favorite sports",
  ];
  const hd = headings[ob.step - 1];

  return (
    <div
      className="modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) setAuthMode(false);
      }}
    >
      <div
        style={
          authMode === "up" && ob.step === 3 ? { maxWidth: "470px" } : undefined
        }
      >
        <button
          className="modal-close"
          type="button"
          aria-label="Close"
          onClick={() => setAuthMode(false)}
        >
          &times;
        </button>
        <Logo centered />
        {authMode === "in" ? (
          <>
            <h2>Sign in to Zoid</h2>
            <input
              type="email"
              placeholder="Email"
              value={signInEmail}
              onChange={(e) => setSignInEmail(e.target.value)}
            />
            <input
              type="password"
              placeholder="Password"
              value={signInPassword}
              onChange={(e) => setSignInPassword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void runBusy("signin", () => signIn(signInEmail, signInPassword));
              }}
            />
            <p
              className="forgot-link"
              onClick={() => {
                setForgotEmail(signInEmail);
                setShowForgot(true);
              }}
            >
              Forgot password?
            </p>
            <button
              className="btn"
              disabled={busy !== null}
              onClick={() => void runBusy("signin", () => signIn(signInEmail, signInPassword))}
            >
              {busy === "signin" ? <><Spinner /> Signing in…</> : "Continue"}
            </button>
            <button
              type="button"
              className="btn grey up google-btn"
              disabled={busy !== null}
              onClick={() => void runBusy("google", () => signInGoogle())}
            >
              {busy === "google" ? <><Spinner /> Redirecting…</> : <><GoogleMark /> Continue with Google</>}
            </button>
            <p onClick={() => auth("up")}>
              New here? <span className="auth-link">Sign up</span>
            </p>
          </>
        ) : (
          <>
            <div className="sd">
              {[1, 2, 3].map((i) => (
                <i key={i} className={i <= ob.step ? "on" : undefined} />
              ))}
            </div>
            <h2>{hd}</h2>
            {ob.step === 1 ? (
              <>
                <input
                  placeholder="Name"
                  value={ob.name}
                  onChange={(e) =>
                    setOb((prev) => ({ ...prev, name: e.target.value }))
                  }
                />
                <input
                  placeholder="User tag, e.g. @eddy"
                  value={ob.tag}
                  onChange={(e) =>
                    setOb((prev) => ({ ...prev, tag: e.target.value }))
                  }
                />
              </>
            ) : ob.step === 2 ? (
              <>
                <input
                  type="email"
                  placeholder="Email"
                  value={ob.email}
                  onChange={(e) =>
                    setOb((prev) => ({ ...prev, email: e.target.value }))
                  }
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={ob.pw}
                  onChange={(e) =>
                    setOb((prev) => ({ ...prev, pw: e.target.value }))
                  }
                />
                <input
                  type="password"
                  placeholder="Confirm password"
                  value={ob.pw2}
                  onChange={(e) =>
                    setOb((prev) => ({ ...prev, pw2: e.target.value }))
                  }
                />
              </>
            ) : (
              <div className="sg">
                {SPORTS.map(([name, emoji]) => (
                  <button
                    key={name}
                    className={`chp${ob.sports.includes(name) ? " on" : ""}`}
                    onClick={() => toggleSport(name)}
                  >
                    {emoji} {name}
                  </button>
                ))}
              </div>
            )}
            {ob.err && <div className="err">{ob.err}</div>}
            <button
              className="btn"
              disabled={busy !== null}
              onClick={() => void runBusy("signup", () => nextStep())}
            >
              {busy === "signup" ? <><Spinner /> Creating account…</> : ob.step < 3 ? "Next" : "Finish"}
            </button>
            {ob.step > 1 ? (
              <p
                onClick={() =>
                  setOb((prev) => ({
                    ...prev,
                    step: (prev.step - 1) as 1 | 2 | 3,
                    err: "",
                  }))
                }
              >
                Back
              </p>
            ) : (
              <p onClick={() => auth("in")}>
                Already have an account? <span className="auth-link">Sign in</span>
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
};
