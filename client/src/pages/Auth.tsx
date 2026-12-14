import { useState, type FormEvent } from "react";
import { useLocation } from "wouter";
import { ChevronLeft } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.5 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
    </svg>
  );
}

export default function Auth() {
  const [location, setLocation] = useLocation();
  const initialMode =
    location.includes("signup") ||
    (typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("mode") === "signup")
      ? "signup"
      : "login";

  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login, signup } = useAuth();

  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      setLocation("/");
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const targetEmail = email.trim() || "athlete@zoid.ng";
    if (mode === "login") {
      const ok = login(targetEmail, password || "zoidpass");
      if (ok) setLocation("/");
    } else {
      const targetName = name.trim() || targetEmail.split("@")[0];
      const ok = signup(targetName, targetEmail, "09000000000", password || "zoidpass");
      if (ok) setLocation("/");
    }
  };

  const handleProviderAuth = (provider: "Google" | "Apple") => {
    const ok = signup(
      `ZOID ${provider} Athlete`,
      `${provider.toLowerCase()}@zoid.ng`,
      "09020711737",
      "oauth-pass"
    );
    if (ok) setLocation("/");
  };

  return (
    <div
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12 text-[#111111]"
      style={{
        background:
          "radial-gradient(circle at 8% 8%, rgba(179,13,13,0.48) 0%, transparent 46%), radial-gradient(circle at 92% 92%, rgba(179,13,13,0.88) 0%, transparent 56%), linear-gradient(135deg, #f9d8d8 0%, #ffffff 48%, #f4c6c6 100%)",
      }}
    >
      {/* Watermarked ZOID Logo in Red-White Gradient Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden"
      >
        <img
          src="/zoid-logo.svg"
          alt=""
          className="h-[460px] w-[460px] sm:h-[640px] sm:w-[640px] object-contain opacity-[0.15] drop-shadow-[0_0_40px_rgba(179,13,13,0.22)] select-none"
        />
      </div>

      {/* Top-left Back Button */}
      <button
        type="button"
        onClick={handleBack}
        className="fixed top-5 left-5 z-20 inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-[#111111] shadow-sm backdrop-blur-md transition-all hover:border-[#b30d0d] hover:text-[#b30d0d]"
      >
        <ChevronLeft size={14} />
        <span>Back</span>
      </button>

      {/* Auth Card */}
      <div className="relative z-10 w-full max-w-[390px] rounded-3xl border border-black/10 bg-white/95 p-7 sm:p-8 shadow-2xl backdrop-blur-md">
        {/* Centered ZOID Emblem */}
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-black/15 bg-[#090909] shadow-md">
          <img
            src="/zoid-logo.svg"
            alt="ZOID"
            className="h-6 w-6 object-contain drop-shadow-[2px_0_0_rgba(179,13,13,0.45)]"
          />
        </div>

        {/* Heading */}
        <div className="mt-4 text-center">
          <h1
            className="text-xl sm:text-2xl tracking-wide text-[#111111] uppercase"
            style={{ fontFamily: "Anton, Impact, sans-serif" }}
          >
            {mode === "login" ? "Yooo, welcome back!" : "Join the Community"}
          </h1>
          <p className="mt-1 text-xs text-[#66645e]">
            {mode === "login" ? "First time here? " : "Already a member? "}
            <button
              type="button"
              onClick={() => setMode(mode === "login" ? "signup" : "login")}
              className="font-semibold text-[#111111] underline decoration-[#b30d0d] underline-offset-4 transition-colors hover:text-[#b30d0d]"
            >
              {mode === "login" ? "Sign up for free" : "Sign in"}
            </button>
          </p>
        </div>

        {/* Two Forms (Sign In / Create Account) */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-2.5">
          {mode === "signup" && (
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              required
              className="h-9.5 w-full rounded-xl border border-black/10 bg-[#f6f5f1] px-3.5 text-[13px] text-[#111111] placeholder:text-[#7c7b77] transition-colors focus:border-[#b30d0d] focus:bg-white focus:outline-none"
            />
          )}

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email"
            required
            className="h-9.5 w-full rounded-xl border border-black/10 bg-[#f6f5f1] px-3.5 text-[13px] text-[#111111] placeholder:text-[#7c7b77] transition-colors focus:border-[#b30d0d] focus:bg-white focus:outline-none"
          />

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            className="h-9.5 w-full rounded-xl border border-black/10 bg-[#f6f5f1] px-3.5 text-[13px] text-[#111111] placeholder:text-[#7c7b77] transition-colors focus:border-[#b30d0d] focus:bg-white focus:outline-none"
          />

          <button
            type="submit"
            className="h-9.5 w-full rounded-xl bg-[#b30d0d] text-[11px] font-bold tracking-wider text-white uppercase shadow-sm transition-colors hover:bg-[#c81010] active:scale-[0.98]"
          >
            {mode === "login" ? "Sign in" : "Create account"}
          </button>
        </form>

        {/* Divider */}
        <div className="my-4 flex items-center gap-3">
          <span className="h-px flex-1 bg-black/10" />
          <span className="text-[11px] text-[#66645e]">or continue with</span>
          <span className="h-px flex-1 bg-black/10" />
        </div>

        {/* Google & Apple Only */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => handleProviderAuth("Google")}
            className="flex h-9.5 items-center justify-center gap-2 rounded-xl border border-black/12 bg-[#f8f7f4] text-xs font-semibold text-[#111111] transition-colors hover:border-[#b30d0d]/50 hover:bg-white"
          >
            <GoogleIcon />
            <span>Google</span>
          </button>
          <button
            type="button"
            onClick={() => handleProviderAuth("Apple")}
            className="flex h-9.5 items-center justify-center gap-2 rounded-xl border border-black/12 bg-[#111111] text-xs font-semibold text-white transition-colors hover:bg-[#222222]"
          >
            <AppleIcon />
            <span>Apple</span>
          </button>
        </div>

        {/* Terms */}
        <p className="mt-6 text-center text-[11px] leading-relaxed text-[#66645e]">
          You acknowledge that you read, and agree, to our{" "}
          <span className="underline">Terms of Service</span> and our{" "}
          <span className="underline">Privacy Policy</span>.
        </p>
      </div>
    </div>
  );
}
