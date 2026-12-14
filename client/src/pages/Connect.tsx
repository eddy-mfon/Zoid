import { useState, type FormEvent } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import AppSidebar from "@/components/AppSidebar";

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
            "radial-gradient(ellipse 65% 45% at 88% 0%, rgba(179,13,13,0.14), transparent 65%), radial-gradient(ellipse 40% 35% at 8% 12%, rgba(179,13,13,0.07), transparent 60%), repeating-linear-gradient(135deg, var(--z-stripe) 0px, var(--z-stripe) 1px, transparent 1px, transparent 32px)",
        }}
      />

      <Navbar />

      <main className="relative z-10 mx-auto max-w-[1440px] px-3.5 pt-[64px] pb-20 md:pt-20 md:pb-16 sm:px-6 lg:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[225px_minmax(0,1fr)] lg:gap-10">
          <AppSidebar activeItem="Connect" />

          <div className="min-w-0">
        <header className="border-b border-[var(--z-border)] pb-5 md:pb-7">
          <div className="border-l-3 border-[var(--z-red)] pl-3.5 sm:pl-4">
            <p className="flex items-center gap-2 text-[10px] font-bold tracking-[0.2em] text-[var(--z-red)] uppercase">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--z-red)]" />
              <span>ZOID / Lagos</span>
            </p>
            <h1
              className="mt-1.5 text-2xl sm:text-4xl leading-[1.02] tracking-[0.02em] text-[var(--z-ink)] uppercase"
              style={{ fontFamily: "Anton, Impact, sans-serif" }}
            >
              Connect With Us
            </h1>
            <p className="mt-2 max-w-xl text-[13px] sm:text-sm leading-relaxed text-[var(--z-muted)]">
              Got an archive kit, athlete feature, or Lagos community run idea?
              Reach out directly to the ZOID community.
            </p>
          </div>
        </header>

        <div className="mt-6 md:mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.2fr]">
          <div className="space-y-4">
            <div className="rounded-2xl border border-[var(--z-border)] border-t-2 border-t-[var(--z-red)] bg-[var(--z-surface)] p-5 sm:p-6 shadow-sm">
              <h2
                className="text-xl sm:text-2xl tracking-[0.02em] text-[var(--z-ink)] uppercase"
                style={{ fontFamily: "Anton, Impact, sans-serif" }}
              >
                Lagos Studio
              </h2>
              <p className="mt-2 text-[13px] leading-relaxed text-[var(--z-muted)]">
                Archive-led sportswear from Lagos. Built for track, pitch, and
                court culture across West Africa and the diaspora.
              </p>

              <div className="mt-5 space-y-3 text-xs text-[var(--z-ink)]">
                <p className="flex items-center gap-3">
                  <MapPin size={15} className="text-[var(--z-red)]" />
                  <span>Victoria Island / Surulere, Lagos, Nigeria</span>
                </p>
                <p className="flex items-center gap-3">
                  <Phone size={15} className="text-[var(--z-red)]" />
                  <a href="tel:09020711737" className="hover:text-[var(--z-red)]">
                    09020711737
                  </a>
                </p>
                <p className="flex items-center gap-3">
                  <Mail size={15} className="text-[var(--z-red)]" />
                  <span>collective@zoid.ng</span>
                </p>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-[var(--z-border)] bg-[var(--z-surface)] p-5 sm:p-6 shadow-sm"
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
              className="zoid-underline-hover inline-flex items-center gap-1.5 rounded-full border border-[var(--z-red)] bg-[var(--z-red)] px-4 py-1.5 text-[10.5px] font-bold tracking-wider text-white uppercase transition-colors hover:bg-[var(--z-red-hover)] active:scale-95"
            >
              <Send size={12} />
              <span>Send Message</span>
            </button>
          </form>
        </div>
          </div>
        </div>
      </main>
    </div>
  );
}
