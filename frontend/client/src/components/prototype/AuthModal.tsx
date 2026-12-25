import React from "react";
import { useZoid } from "@/contexts/ZoidPrototypeContext";
import { SPORTS } from "@/lib/zoidData";
import { Logo } from "./Shared";

const GoogleMark: React.FC = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.2-2.1 3.7-5.1 3.7-8.8z" />
    <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5l-3.9 3C3.3 21.3 7.3 24 12 24z" />
    <path fill="#FBBC05" d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4l-3.9-3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.4l3.9-3z" />
    <path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.6l3.9 3c.9-2.8 3.6-4.9 6.8-4.9z" />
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
              if (e.key === "Enter") void requestReset(forgotEmail);
            }}
          />
          <button className="btn" onClick={() => void requestReset(forgotEmail)}>
            Send reset link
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
                void completeRecovery(newPassword, newPasswordConfirm);
            }}
          />
          <button
            className="btn"
            onClick={() => void completeRecovery(newPassword, newPasswordConfirm)}
          >
            Update password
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
                if (e.key === "Enter") void signIn(signInEmail, signInPassword);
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
              onClick={() => void signIn(signInEmail, signInPassword)}
            >
              Continue
            </button>
            <button
              type="button"
              className="btn grey up google-btn"
              onClick={() => void signInGoogle()}
            >
              <GoogleMark /> Continue with Google
            </button>
            <p onClick={() => auth("up")}>
              New here? <span className="auth-link">Tell your story</span>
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
            <button className="btn" onClick={nextStep}>
              {ob.step < 3 ? "Next" : "Finish"}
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
