import { useEffect, useState } from "react";
import { Calendar, MapPin } from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import { COMMUNITY_EVENTS } from "@/lib/communityData";

const RSVP_STORAGE_KEY = "zoid_community_rsvps_v1";

export default function Events() {
  const [rsvpIds, setRsvpIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(RSVP_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(rsvpIds));
  }, [rsvpIds]);

  const toggleRsvp = (id: string, title: string) => {
    const joined = rsvpIds.includes(id);
    setRsvpIds((prev) =>
      joined ? prev.filter((item) => item !== id) : [...prev, id]
    );
    toast.success(
      joined ? `Cancelled RSVP for ${title}` : `Spot reserved for ${title}`
    );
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

      <main className="relative z-10 mx-auto max-w-[1440px] px-4 pt-24 pb-24 md:pb-20 sm:px-6 lg:px-10">
        <header className="border-b border-[var(--z-border)] pb-8">
          <p className="flex items-center gap-2 text-[11px] font-bold tracking-[0.22em] text-[#b30d0d] uppercase">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#b30d0d]" />
            <span>Lagos & Beyond</span>
          </p>
          <h1
            className="mt-2 text-4xl sm:text-5xl lg:text-6xl leading-[0.95] tracking-tight text-[var(--z-ink)] uppercase"
            style={{ fontFamily: "Anton, Impact, sans-serif" }}
          >
            ZOID Events
          </h1>
          <p className="mt-3 max-w-xl text-sm text-[var(--z-muted)]">
            Track mornings, floodlit 7-a-side tournaments, and ZOID Court
            sessions. Reserve your spot with one click.
          </p>
        </header>

        <section className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {COMMUNITY_EVENTS.map((ev) => {
            const joined = rsvpIds.includes(ev.id);
            return (
              <article
                key={ev.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--z-border)] bg-[var(--z-surface)] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#b30d0d]/60"
              >
                <div className="relative h-52 overflow-hidden">
                  <img
                    src={ev.image}
                    alt={ev.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20"
                  />
                  <span className="absolute top-4 left-4 rounded-full bg-[#b30d0d] px-3 py-1 text-[10px] font-bold tracking-wider text-white uppercase">
                    {ev.division}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h2
                      className="text-2xl leading-tight tracking-wide text-[var(--z-ink)] uppercase"
                      style={{ fontFamily: "Anton, Impact, sans-serif" }}
                    >
                      {ev.title}
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--z-muted)]">
                      {ev.description}
                    </p>
                    <div className="mt-4 space-y-1.5 text-xs text-[var(--z-muted)]">
                      <p className="flex items-center gap-2">
                        <Calendar size={13} className="text-[#b30d0d]" />
                        <span>
                          {ev.date} • {ev.time}
                        </span>
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin size={13} className="text-[#b30d0d]" />
                        <span>{ev.location}</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[var(--z-border)] pt-4">
                    <span className="text-xs text-[var(--z-muted)]">
                      {Math.max(1, ev.spotsLeft - (joined ? 1 : 0))} spots left
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleRsvp(ev.id, ev.title)}
                      className={`rounded-full px-4 py-2 text-xs font-bold uppercase transition-all active:scale-95 ${
                        joined
                          ? "border border-[var(--z-border)] bg-[var(--z-surface-alt)] text-[var(--z-ink)]"
                          : "bg-[#b30d0d] text-white hover:bg-[#c81010]"
                      }`}
                    >
                      {joined ? "RSVP Confirmed" : "Reserve Spot"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
}
