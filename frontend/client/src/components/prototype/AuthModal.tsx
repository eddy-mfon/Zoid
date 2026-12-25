import React from "react";
import { useZoid } from "@/contexts/ZoidPrototypeContext";
import { SPORTS } from "@/lib/zoidData";
import { Logo } from "./Shared";

export const AuthModal: React.FC = () => {
  const {
    authMode,
    setAuthMode,
    auth,
    signIn,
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
