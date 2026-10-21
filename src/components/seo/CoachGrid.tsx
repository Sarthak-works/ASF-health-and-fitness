"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Maximize2, X } from "lucide-react";
import { TEAM, type Member } from "@/lib/team";

/* Same card as the homepage team section (LeadershipTeam): the coach poster,
   name and role, tap to enlarge. Coaches are picked by name from TEAM. */
export default function CoachGrid({ names }: { names: string[] }) {
  const coaches = names.map((name) => {
    const m = TEAM.find((t) => t.name === name);
    if (!m) throw new Error(`CoachGrid: no team member named "${name}"`);
    return m;
  });
  const [active, setActive] = useState<Member | null>(null);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setActive(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  return (
    <>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,320px))] gap-6">
        {coaches.map((m) => (
          <div key={m.name} className="min-w-0">
            <button
              onClick={() => setActive(m)}
              aria-label={`View ${m.name}, ${m.role}`}
              className="group relative block w-full aspect-[4/5] overflow-hidden rounded-2xl bg-gray-100 shadow-md hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
            >
              <Image
                src={m.src}
                alt={`${m.name}, ${m.role} at ASF Coaching Dubai`}
                fill
                sizes="(max-width: 640px) 80vw, 320px"
                className="object-cover object-top"
              />
              <span className="absolute top-3 right-3 bg-white/90 text-gray-800 rounded-full p-2 shadow opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                <Maximize2 size={14} />
              </span>
            </button>
            <div className="mt-3 px-1 min-w-0">
              <h3 className="font-bold text-dark text-base md:text-lg leading-tight truncate">
                {m.name}
              </h3>
              <p className="text-purple text-sm font-semibold truncate">
                {m.role}
              </p>
            </div>
          </div>
        ))}
      </div>

      {active && (
        <div
          onClick={() => setActive(null)}
          className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${active.name} profile`}
        >
          <button
            onClick={() => setActive(null)}
            aria-label="Close"
            className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 bg-white/15 hover:bg-white/25 text-white rounded-full p-2.5 transition-colors"
          >
            <X size={22} />
          </button>
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex flex-col items-center gap-3 max-w-full"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={active.src}
              alt={active.name}
              className="max-h-[78vh] max-w-[86vw] sm:max-w-[90vw] w-auto h-auto rounded-2xl shadow-2xl bg-white"
            />
            <p className="text-white text-sm font-semibold text-center">
              {active.name}{" "}
              <span className="text-accent font-medium">· {active.role}</span>
            </p>
          </div>
        </div>
      )}
    </>
  );
}
