import { useEffect, useState } from "react";
import { Calendar, MapPin } from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import AppSidebar from "@/components/AppSidebar";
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
            "radial-gradient(ellipse 65% 45% at 88% 0%, rgba(179,13,13,0.14), transparent 65%), radial-gradient(ellipse 40% 35% at 8% 12%, rgba(179,13,13,0.07), transparent 60%), repeating-linear-gradient(135deg, var(--z-stripe) 0px, var(--z-stripe) 1px, transparent 1px, transparent 32px)",
        }}
      />

      <Navbar />

      <main className="relative z-10 mx-auto max-w-[1440px] px-3.5 pt-[64px] pb-20 md:pt-20 md:pb-16 sm:px-6 lg:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[225px_minmax(0,1fr)] lg:gap-10">
          <AppSidebar activeItem="Events" />

          <div className="min-w-0">
        <header className="border-b border-[var(--z-border)] pb-5 md:pb-7">
          <div className="border-l-3 border-[var(--z-red)] pl-3.5 sm:pl-4">
            <p className="flex items-center gap-2 text-[10px] font-bold tracking-[0.2em] text-[var(--z-red)] uppercase">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--z-red)]" />
              <span>Lagos & Beyond</span>
            </p>
            <h1
              className="mt-1.5 text-2xl sm:text-4xl leading-[1.02] tracking-[0.02em] text-[var(--z-ink)] uppercase"
              style={{ fontFamily: "Anton, Impact, sans-serif" }}
            >
              ZOID Events
            </h1>
            <p className="mt-2 max-w-xl text-[13px] sm:text-sm leading-relaxed text-[var(--z-muted)]">
              Track mornings, floodlit 7-a-side tournaments, and ZOID Court
              sessions. Reserve your spot with one click.
            </p>
          </div>
        </header>

        <section className="mt-6 md:mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {COMMUNITY_EVENTS.map((ev) => {
            const joined = rsvpIds.includes(ev.id);
            return (
              <article
                key={ev.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--z-border)] bg-[var(--z-surface)] shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[var(--z-red-border)]"
              >
                <div className="relative h-48 sm:h-52 overflow-hidden">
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
                  <span className="absolute top-3.5 left-3.5 rounded-full bg-[var(--z-red)] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase">
                    {ev.division}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                  <div>
                    <h2
                      className="text-xl sm:text-2xl leading-tight tracking-[0.02em] text-[var(--z-ink)] uppercase"
                      style={{ fontFamily: "Anton, Impact, sans-serif" }}
                    >
                      {ev.title}
                    </h2>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--z-muted)]">
                      {ev.description}
                    </p>
                    <div className="mt-3.5 space-y-1.5 text-xs text-[var(--z-muted)]">
                      <p className="flex items-center gap-2">
                        <Calendar size={13} className="text-[var(--z-red)]" />
                        <span>
                          {ev.date} • {ev.time}
                        </span>
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin size={13} className="text-[var(--z-red)]" />
                        <span>{ev.location}</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[var(--z-border)] pt-3.5">
                    <span className="text-xs text-[var(--z-muted)]">
                      {Math.max(1, ev.spotsLeft - (joined ? 1 : 0))} spots left
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleRsvp(ev.id, ev.title)}
                      className={`zoid-underline-hover rounded-full border px-3 py-1 text-[10.5px] font-bold uppercase transition-colors active:scale-95 ${
                        joined
                          ? "border-[var(--z-border)] bg-[var(--z-surface-alt)] text-[var(--z-ink)]"
                          : "border-[var(--z-red)] bg-[var(--z-red)] text-white hover:bg-[var(--z-red-hover)]"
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
          </div>
        </div>
      </main>
    </div>
  );
}
