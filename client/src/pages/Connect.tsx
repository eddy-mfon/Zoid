import { useState, type FormEvent } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";

export default function Connect() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("Athlete Collaboration");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error("Please fill in all fields");
      return;
    }
    toast.success("Message sent to the ZOID Lagos team");
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <div className="relative min-h-screen bg-[var(--z-bg)] text-[var(--z-ink)]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 65% 45% at 88% 0%, rgba(179,13,13,0.10), transparent 65%), repeating-linear-gradient(135deg, var(--z-stripe) 0px, var(--z-stripe) 1px, transparent 1px, transparent 32px)",
        }}
      />

      <Navbar />

      <main className="relative z-10 mx-auto max-w-[1200px] px-4 pt-24 pb-24 md:pb-20 sm:px-6 lg:px-10">
        <header className="border-b border-[var(--z-border)] pb-8">
          <p className="flex items-center gap-2 text-[11px] font-bold tracking-[0.22em] text-[#b30d0d] uppercase">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#b30d0d]" />
            <span>ZOID / Lagos</span>
          </p>
          <h1
            className="mt-2 text-4xl sm:text-5xl lg:text-6xl leading-[0.95] tracking-tight text-[var(--z-ink)] uppercase"
            style={{ fontFamily: "Anton, Impact, sans-serif" }}
          >
            Connect With Us
          </h1>
          <p className="mt-3 max-w-xl text-sm text-[var(--z-muted)]">
            Got an archive kit, athlete feature, or Lagos community run idea?
            Reach out directly to the ZOID community.
          </p>
        </header>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.2fr]">
          <div className="space-y-4">
            <div className="rounded-2xl border border-[var(--z-border)] bg-[var(--z-surface)] p-6 shadow-sm">
              <h2
                className="text-2xl tracking-wide text-[var(--z-ink)] uppercase"
                style={{ fontFamily: "Anton, Impact, sans-serif" }}
              >
                Lagos Studio
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--z-muted)]">
                Archive-led sportswear from Lagos. Built for track, pitch, and
                court culture across West Africa and the diaspora.
              </p>

              <div className="mt-5 space-y-3 text-xs text-[var(--z-ink)]">
                <p className="flex items-center gap-3">
                  <MapPin size={15} className="text-[#b30d0d]" />
                  <span>Victoria Island / Surulere, Lagos, Nigeria</span>
                </p>
                <p className="flex items-center gap-3">
                  <Phone size={15} className="text-[#b30d0d]" />
                  <a href="tel:09020711737" className="hover:text-[#b30d0d]">
                    09020711737
                  </a>
                </p>
                <p className="flex items-center gap-3">
                  <Mail size={15} className="text-[#b30d0d]" />
                  <span>collective@zoid.ng</span>
                </p>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-[var(--z-border)] bg-[var(--z-surface)] p-6 shadow-sm"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--z-muted)]">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Tunde O."
                  className="h-10 w-full rounded-xl border border-[var(--z-border)] bg-[var(--z-surface-alt)] px-3 text-sm text-[var(--z-ink)] focus:border-[#b30d0d] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--z-muted)]">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-10 w-full rounded-xl border border-[var(--z-border)] bg-[var(--z-surface-alt)] px-3 text-sm text-[var(--z-ink)] focus:border-[#b30d0d] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--z-muted)]">
                Topic
              </label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="h-10 w-full rounded-xl border border-[var(--z-border)] bg-[var(--z-surface-alt)] px-3 text-sm text-[var(--z-ink)] focus:border-[#b30d0d] focus:outline-none"
              >
                <option>Athlete Collaboration</option>
                <option>Archive Kit Submission</option>
                <option>Community Run / Event</option>
                <option>General Inquiry</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--z-muted)]">
                Message
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us what you're building or running..."
                className="w-full rounded-xl border border-[var(--z-border)] bg-[var(--z-surface-alt)] p-3 text-sm text-[var(--z-ink)] focus:border-[#b30d0d] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-[#b30d0d] px-6 py-2.5 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#c81010] active:scale-95"
            >
              <Send size={14} />
              <span>Send Message</span>
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
