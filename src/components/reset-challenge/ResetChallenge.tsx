"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";

/* ------------------------------------------------------------------ */
/*  Settings                                                           */
/* ------------------------------------------------------------------ */

/** Challenge starts 1 Jan 2027, 00:00 Dubai time (UTC+4). */
const START = Date.parse("2026-12-31T20:00:00Z");
/** Enrolment closes at the end of 10 Jan 2027, Dubai time. */
const ENROL_CLOSE = Date.parse("2027-01-10T20:00:00Z");
/** Challenge ends 6 Feb 2027. */
const END = Date.parse("2027-02-06T20:00:00Z");

/** Same Apps Script the site's other forms post to. */
const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzzKDPITpkkZ9oq9-4-v5rlrjaOhSO0MzAMR6KzeXWabDNHLoX2oaiUrjbd90FKbMs/exec";

/**
 * Live leaderboard source: a Google Sheet tab published to the web as CSV
 * (File → Share → Publish to web → CSV). Leave empty to show sample data.
 * Expected header row (any order):
 *   name, coach, sessions, weight_pct, fat_pct, effort, trend
 * sessions: sessions attended so far (0–12); weight_pct / fat_pct: % lost vs
 * start; effort: coach rating 0–5; trend: 1 up, 0 same, -1 down.
 */
const LEADERBOARD_CSV_URL = process.env.NEXT_PUBLIC_RESET_LEADERBOARD_CSV ?? "";

const PHONE_RE = /^\+971[- ]?5[0-9][- ]?\d{3}[- ]?\d{4}$/;

/* ------------------------------------------------------------------ */
/*  Content                                                            */
/* ------------------------------------------------------------------ */

type Person = {
  name: string;
  coach: string;
  s: number;
  fat: number;
  wt: number;
  eff: number;
  tr: number;
};

const SAMPLE: Person[] = [
  { name: "Sara M.", coach: "Hoyam", s: 9, fat: 12.4, wt: 5.1, eff: 4.8, tr: 1 },
  { name: "Rahul K.", coach: "Hasnain", s: 9, fat: 11.8, wt: 5.6, eff: 4.6, tr: 0 },
  { name: "Fatima A.", coach: "Rakesh", s: 9, fat: 10.9, wt: 4.4, eff: 4.9, tr: 1 },
  { name: "Vikram S.", coach: "Karthik", s: 8, fat: 11.5, wt: 4.9, eff: 4.4, tr: -1 },
  { name: "Noor H.", coach: "Dileef", s: 9, fat: 9.6, wt: 4.2, eff: 4.5, tr: 1 },
  { name: "Arjun P.", coach: "Aniket", s: 9, fat: 8.8, wt: 4.6, eff: 4.7, tr: 0 },
  { name: "Leena D.", coach: "Sujal", s: 8, fat: 9.9, wt: 3.7, eff: 4.2, tr: -1 },
  { name: "Omar R.", coach: "Hoyam", s: 7, fat: 10.2, wt: 4.8, eff: 4.0, tr: 1 },
  { name: "Priya N.", coach: "Hasnain", s: 9, fat: 7.5, wt: 3.3, eff: 4.3, tr: 0 },
  { name: "James T.", coach: "Rakesh", s: 8, fat: 7.1, wt: 3.9, eff: 4.1, tr: -1 },
  { name: "Aisha B.", coach: "Karthik", s: 6, fat: 6.4, wt: 2.8, eff: 3.8, tr: -1 },
  { name: "Karan V.", coach: "Dileef", s: 7, fat: 5.2, wt: 2.9, eff: 3.9, tr: 0 },
];

const FREE_EXTRAS: [string, string][] = [
  ["4 online group sessions with the founder", "Train live with Akshay and your cohort once a week."],
  ["Personal nutrition plan", "Built around your goal, food habits and routine."],
  ["Habit and program accountability", "Your coach checks in on your habits and training, so you stay on track."],
  ["3 InBody scans", "A check-in every 15 days: start, mid-point and final scan."],
  ["Mind Reset with Sangeeta · 20 min", "Building mental strength, emotional awareness and self-connection."],
  ["Private ASF Reset community", "Your cohort, weekly shout-outs and live leaderboard ranking."],
];

const STEPS = [
  ["Register and get scanned", "Book your spot, then an InBody body-composition scan sets your starting weight and body fat."],
  ["Train 3 times a week", "2 personal training sessions where you are, plus 1 online group session with founder Akshay and your cohort. You are never doing it alone."],
  ["Climb the leaderboard", "Your coach logs every session and your 15-day InBody check-ins, and your live rank updates on this page."],
  ["Final scan, final rank", "Final InBody scan when your 4 weeks end, by 6 Feb. Results announced 10 Feb."],
];

const DATES: { when: string; what: string; note: string; hi?: boolean }[] = [
  { when: "NOW – 10 JAN", what: "Enrolment open", note: "Flash deal AED 1,999 for the first 10 joinees" },
  { when: "1 JAN", what: "Challenge starts", note: "Baseline InBody scans and first sessions", hi: true },
  { when: "10 JAN", what: "Last day to enrol", note: "Late joiners still get their full 4 weeks" },
  { when: "6 FEB", what: "Challenge ends", note: "Final InBody scans for everyone" },
  { when: "10 FEB", what: "Results announced", note: "Winners, rankings and cashback revealed", hi: true },
];

const FAQS: [string, string][] = [
  ["Who can join?", "Anyone 18+ in Dubai, new or existing ASF clients. Online PT is available if you are outside our training areas. Each cohort is capped at 25 people."],
  ["Can I join after 1 Jan?", "Yes, enrolment stays open until 10 Jan. Your 4 weeks start from your baseline InBody scan, and every challenge ends by 6 Feb."],
  ["How are results measured?", "On an InBody body-composition analyser at your start, mid-point and final scans, same time of day, logged by your coach. We rank % of body weight and % of body fat lost relative to your own starting point, so it is fair for every body type."],
  ["What if I miss a session?", "You can reschedule within the same week, up to 2 times. Prize eligibility needs 11 of 12 sessions."],
  ["What if fewer people sign up?", "Each cohort runs with a minimum of 15 and a maximum of 25 participants. If we do not reach 15 by 10 Jan, you can move to the next cohort or get a full refund."],
  ["What is the Mind Reset?", "A free 20-minute session with Sangeeta on building mental strength, emotional awareness and self-connection, because a reset is not only physical."],
  ["Will I train alone?", "No. You join a private ASF Reset community group with everyone in your cohort, train together in the weekly online group session, and get shout-outs on the leaderboard every week."],
  ["Is my weight shown publicly?", "No. The leaderboard shows only your nickname, coach, sessions, % lost and score. Never your actual weight."],
  ["How does the 20% cashback work?", "Everyone outside the top 3 who completes the challenge gets a 20% cashback voucher. Use it on your next 4 weeks (AED 1,999 instead of AED 2,500), or redeem it on the 12-week program and get 2, 4 or 6 weeks free."],
  ["When are winners announced?", "Winners, rankings and cashback are announced on 10 Feb."],
];

const AREAS = ["Bur Dubai", "Jumeirah", "Garhoud", "Deira", "Al Quoz", "Barsha Heights", "Al Nahda 1", "Dubai Investment Park", "Online only"];
const GOALS = ["Lose body fat", "Get back into routine", "Event or wedding prep", "Build strength"];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function parseCsv(text: string): Person[] {
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const split = (l: string) => l.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
  const head = split(lines[0]).map((h) => h.toLowerCase());
  const col = (row: string[], k: string) => row[head.indexOf(k)] ?? "";
  const num = (v: string) => {
    const n = parseFloat(v.replace("%", ""));
    return Number.isFinite(n) ? n : 0;
  };
  return lines
    .slice(1)
    .map(split)
    .map((r) => ({
      name: col(r, "name"),
      coach: col(r, "coach"),
      s: num(col(r, "sessions")),
      wt: num(col(r, "weight_pct")),
      fat: num(col(r, "fat_pct")),
      eff: num(col(r, "effort")),
      tr: Math.sign(num(col(r, "trend"))),
    }))
    .filter((p) => p.name);
}

/** 50 pts weight + fat % lost (25 each, relative to the best), 30 attendance, 20 effort. */
function score(people: Person[], sessionsSoFar: number) {
  const maxFat = Math.max(0.01, ...people.map((p) => p.fat));
  const maxWt = Math.max(0.01, ...people.map((p) => p.wt));
  const denom = Math.max(1, sessionsSoFar);
  return people.map((p) => ({
    ...p,
    comp: (p.fat + p.wt) / 2,
    score:
      (25 * p.fat) / maxFat +
      (25 * p.wt) / maxWt +
      (30 * Math.min(p.s, denom)) / denom +
      (20 * Math.min(p.eff, 5)) / 5,
  }));
}

const pad2 = (n: number) => String(n).padStart(2, "0");

/* ------------------------------------------------------------------ */
/*  Small pieces                                                       */
/* ------------------------------------------------------------------ */

const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <div className="text-[13px] font-bold tracking-[.12em] text-[#F1FF03]">{children}</div>
);

const H2 = ({ children }: { children: React.ReactNode }) => (
  <h2 className="m-0 font-heading text-[34px] font-bold leading-[1.1] md:text-[44px]">{children}</h2>
);

const btn =
  "inline-flex min-h-[48px] items-center justify-center rounded-full px-[26px] text-[15px] font-bold no-underline transition-colors";
const field =
  "h-12 w-full rounded-[10px] border border-[#5B3A80] bg-[#1F0D30] px-[14px] text-[15px] font-medium text-white placeholder:text-[#9C8DB0] focus:border-[#F1FF03] focus:outline-none";

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function ResetChallenge() {
  const [now, setNow] = useState<number | null>(null);
  const [tab, setTab] = useState<"overall" | "comp" | "attendance">("overall");
  const [query, setQuery] = useState("");
  const [openFaq, setOpenFaq] = useState(0);
  const [live, setLive] = useState<{ people: Person[]; at: Date } | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!LEADERBOARD_CSV_URL) return;
    let stop = false;
    const load = () =>
      fetch(LEADERBOARD_CSV_URL, { cache: "no-store" })
        .then((r) => (r.ok ? r.text() : Promise.reject(r.status)))
        .then((txt) => {
          const people = parseCsv(txt);
          if (!stop && people.length) setLive({ people, at: new Date() });
        })
        .catch(() => {});
    load();
    const t = setInterval(load, 60_000);
    return () => {
      stop = true;
      clearInterval(t);
    };
  }, []);

  /* ---- countdown / phase ---- */
  const phase = now === null ? "before" : now < START ? "before" : now < ENROL_CLOSE ? "enrol" : now < END ? "running" : "ended";
  const target = phase === "before" ? START : ENROL_CLOSE;
  const left = now === null ? 0 : Math.max(0, target - now);
  const cd = {
    days: Math.floor(left / 864e5),
    hours: Math.floor(left / 36e5) % 24,
    mins: Math.floor(left / 6e4) % 60,
  };
  const daysToClose = now === null ? null : Math.max(0, Math.ceil((ENROL_CLOSE - now) / 864e5));
  const enrolOpen = phase === "before" || phase === "enrol";

  /* ---- leaderboard ---- */
  const isSample = !live;
  const week = now === null || now < START ? 0 : Math.min(4, Math.floor((now - START) / (7 * 864e5)) + 1);
  const sessionsSoFar = isSample ? 9 : Math.max(1, Math.min(12, week * 3));
  const rows = useMemo(() => {
    const scored = score(live ? live.people : SAMPLE, sessionsSoFar);
    const key = tab === "comp" ? "comp" : tab === "attendance" ? "s" : "score";
    const sorted = scored.slice().sort((a, b) => b[key] - a[key] || b.score - a.score);
    return sorted.map((p, i) => ({ ...p, rank: i + 1 }));
  }, [live, tab, sessionsSoFar]);
  const q = query.trim().toLowerCase();
  const shown = rows.filter((r) => !q || r.name.toLowerCase().includes(q));
  const medal = [
    ["#F1FF03", "#160822"],
    ["#E6E1EC", "#160822"],
    ["#E9A86B", "#160822"],
  ];
  const prizeOf = (i: number) => (tab !== "overall" ? "" : ["110% back", "90% back", "70% back"][i] ?? "");
  const boardTitle = isSample
    ? "Your name here"
    : phase === "ended"
      ? "Final standings"
      : week === 0
        ? "Starts 1 Jan"
        : `Week ${week} of 4`;
  const boardNote = isSample
    ? "Preview with sample data. Real rankings go live on 1 Jan and update after every session."
    : `Updated after every session · Last update ${live.at.toLocaleTimeString("en-AE", { hour: "numeric", minute: "2-digit" })}`;

  /* ---- form ---- */
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const phone = get("phone");
    if (!PHONE_RE.test(phone)) {
      setError("Enter a valid UAE mobile number, e.g. +971 50 123 4567");
      return;
    }
    setError("");
    setSending(true);
    const data = {
      name: get("name"),
      email: get("email"),
      phone,
      nickname: get("nickname"),
      trainingArea: get("area"),
      goal: get("goal"),
      coachingType: "4 Weeks Reset Challenge",
      message: `Reset Challenge sign-up. Nickname: ${get("nickname") || "-"}. Area: ${get("area")}. Goal: ${get("goal")}.`,
      leadSource: "Reset Challenge Landing Page",
    };
    try {
      await fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ timestamp: new Date().toISOString(), ...data }),
      });
      setSubmitted(true);
      (e.target as HTMLFormElement).reset();
    } catch {
      setError("Something went wrong. Please try again or message us on WhatsApp.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#160822] pb-24 font-sans text-white md:pb-0 [&_section]:scroll-mt-[76px]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#2A1240] bg-[#160822]/95 backdrop-blur">
        <div className="mx-auto flex h-[68px] max-w-[1200px] items-center justify-between gap-6 px-5 md:h-[76px] md:px-8">
          <a href="/" className="flex items-center gap-3 no-underline">
            <Image src="/100X100-ASF.png" alt="ASF Coaching" width={48} height={48} className="h-11 w-11 object-contain md:h-12 md:w-12" />
            <span className="text-[12px] font-bold tracking-[.14em] text-[#CFC4DC] md:text-[13px]">RESET CHALLENGE</span>
          </a>
          <nav className="hidden gap-7 text-sm font-semibold md:flex">
            <a href="#how" className="text-white hover:text-[#F1FF03]">How it works</a>
            <a href="#prizes" className="text-white hover:text-[#F1FF03]">Prizes</a>
            <a href="#leaderboard" className="text-white hover:text-[#F1FF03]">Leaderboard</a>
            <a href="#faq" className="text-white hover:text-[#F1FF03]">FAQ</a>
          </nav>
          <a href="#register" className={`${btn} min-h-[42px] bg-[#F1FF03] px-5 text-[#160822] hover:bg-white md:min-h-[48px] md:px-[26px]`}>
            <span className="md:hidden">Join</span>
            <span className="hidden md:inline">Join the challenge</span>
          </a>
        </div>
      </header>

      {/* Hero */}
      <section id="top" className="bg-[#552583] py-14 md:py-24">
        <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-5 md:grid-cols-2 md:px-8">
          <div className="flex flex-col gap-6">
            <div className="inline-flex self-start rounded-full border border-[#F1FF03]/50 bg-[#F1FF03]/15 px-4 py-2 text-[13px] font-bold tracking-[.06em] text-[#F1FF03]">
              1 JAN – 6 FEB 2027 · DUBAI
            </div>
            <h1
              className="m-0 font-heading text-[56px] font-extrabold leading-[.98] tracking-[-0.02em] sm:text-[64px] lg:text-[74px]"
              style={{ fontVariantNumeric: "lining-nums" }}
            >
              <span className="block whitespace-nowrap">
                <span className="italic text-[#F1FF03]">ASF</span> 4 Weeks
              </span>
              <span className="block sm:whitespace-nowrap">
                <span className="italic text-[#F1FF03]">Reset</span> Challenge
              </span>
            </h1>
            <p className="m-0 max-w-[520px] text-[17px] leading-[1.6] text-[#EDE6F5] md:text-[19px]">
              Buy 8 PT sessions, get the rest of the reset free. Finish in the top 3 and win up to{" "}
              <strong className="text-[#F1FF03]">110% of your fee back*</strong>. Everyone else who finishes gets 20% cashback.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href="#register" className={`${btn} bg-[#F1FF03] text-[#160822] hover:bg-white`}>Reserve my spot</a>
              <a href="#leaderboard" className={`${btn} border-[1.5px] border-white text-white hover:border-[#F1FF03] hover:text-[#F1FF03]`}>
                See the live leaderboard
              </a>
            </div>
          </div>

          <div className="flex flex-col gap-7 rounded-3xl border border-[#3B1A5E] bg-[#160822] p-6 md:p-9">
            {enrolOpen ? (
              <>
                <div className="text-[13px] font-bold tracking-[.12em] text-[#CFC4DC]">
                  {phase === "before" ? "CHALLENGE STARTS IN" : "ENROLMENT CLOSES IN"}
                </div>
                <div className="grid grid-cols-3 gap-3" aria-live="off">
                  {(
                    [
                      [cd.days, "DAYS"],
                      [cd.hours, "HOURS"],
                      [cd.mins, "MINUTES"],
                    ] as const
                  ).map(([v, l]) => (
                    <div key={l} className="rounded-2xl bg-[#1F0D30] px-2 py-[18px] text-center">
                      <div className="text-[40px] font-extrabold leading-none text-[#F1FF03] md:text-[48px]">
                        {now === null ? "–" : l === "DAYS" ? v : pad2(v)}
                      </div>
                      <div className="mt-2 text-xs font-semibold text-[#CFC4DC]">{l}</div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-[22px] font-bold">
                {phase === "running" ? "The challenge is on. Follow the live leaderboard below." : "This round has finished. See the final standings below."}
              </div>
            )}
            <div className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-[#3B1A5E] pt-6">
              <div>
                <div className="text-[22px] font-extrabold sm:text-[26px] md:text-[28px]">8 PT</div>
                <div className="text-sm text-[#CFC4DC]">personal training sessions</div>
              </div>
              <div>
                <div className="text-[22px] font-extrabold sm:text-[26px] md:text-[28px]">+6 free</div>
                <div className="text-sm text-[#CFC4DC]">group training, nutrition, scans &amp; more</div>
              </div>
              <div>
                <div className="text-[22px] font-extrabold sm:text-[26px] md:text-[28px]">
                  AED 1,999 <span className="text-[15px] font-semibold text-[#CFC4DC] line-through">2,500</span>
                </div>
                <div className="text-sm text-[#CFC4DC]">flash deal, first 10 joinees</div>
              </div>
              <div>
                <div className="text-[22px] font-extrabold sm:text-[26px] md:text-[28px]">15–25 spots</div>
                <div className="text-sm text-[#CFC4DC]">enrolment closes 10 Jan</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* The deal */}
      <section id="deal" className="pt-16 md:pt-24">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-9 px-5 md:px-8">
          <div className="flex max-w-[760px] flex-col gap-3">
            <Eyebrow>THE DEAL</Eyebrow>
            <H2>Pay for 8 sessions. Get the whole reset free.</H2>
            <p className="m-0 text-[15px] leading-[1.6] text-[#CFC4DC] md:text-[17px]">
              You only pay for your personal training. Everything else that makes 4 weeks actually work comes free.
            </p>
          </div>
          <div className="grid items-stretch gap-5 lg:grid-cols-[4fr_8fr]">
            <div className="flex flex-col gap-3.5 rounded-3xl bg-[#552583] p-6 md:p-8">
              <div className="text-[13px] font-bold tracking-[.12em] text-[#EDE6F5]">YOU PAY FOR</div>
              <div className="font-heading text-[26px] font-bold leading-[1.1] md:text-[34px]">8 personal training sessions</div>
              <div className="text-[15px] leading-[1.6] text-[#EDE6F5]">1:1 with your ASF coach, 2 a week, at home, in the gym or online.</div>
              <div className="mt-auto flex flex-col gap-2.5 border-t border-white/20 pt-5">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-[15px] text-[#EDE6F5]">Regular</span>
                  <span className="text-[22px] font-bold text-[#CFC4DC] line-through">AED 2,500</span>
                </div>
                <div className="flex flex-col gap-0.5 rounded-2xl bg-[#F1FF03] px-[18px] py-4 text-[#160822]">
                  <span className="text-xs font-extrabold tracking-[.1em]">FLASH DEAL · FIRST 10 JOINEES</span>
                  <span className="text-[34px] font-extrabold leading-[1.05] md:text-[40px]">AED 1,999</span>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-[18px] rounded-3xl border border-[#3B1A5E] bg-[#1F0D30] p-5 md:p-7">
              <div className="text-[13px] font-bold tracking-[.12em] text-[#F1FF03]">YOU GET FREE</div>
              <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
                {FREE_EXTRAS.map(([t, d]) => (
                  <div key={t} className="flex flex-col gap-2 rounded-2xl border border-[#3B1A5E] bg-[#160822] p-5">
                    <span className="self-start rounded-full bg-[#F1FF03] px-2.5 py-0.5 text-[11px] font-extrabold tracking-[.08em] text-[#160822]">FREE</span>
                    <div className="text-[17px] font-bold">{t}</div>
                    <div className="text-sm leading-[1.5] text-[#CFC4DC]">{d}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-[#F1FF03]/40 bg-[#F1FF03]/[.08] px-6 py-5">
            <div className="text-[15px] font-semibold md:text-[17px]">
              And it can pay for itself: <span className="font-extrabold text-[#F1FF03]">top 3 win up to 110% back</span>, everyone else who
              finishes gets 20% cashback.
            </div>
            <a href="#prizes" className="whitespace-nowrap font-bold text-[#F1FF03] hover:text-white">
              See the prizes ↓
            </a>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-16 md:py-24">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-5 md:px-8">
          <div className="flex flex-col gap-3">
            <Eyebrow>HOW IT WORKS</Eyebrow>
            <H2>Four weeks. Three sessions a week. Zero guesswork.</H2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([t, d], i) => (
              <div key={t} className="flex flex-col gap-3 rounded-[20px] border border-[#3B1A5E] bg-[#1F0D30] p-7">
                <div className="font-heading text-[40px] font-extrabold text-[#F1FF03]">{pad2(i + 1)}</div>
                <h3 className="m-0 font-sans text-[19px] font-bold">{t}</h3>
                <p className="m-0 text-[15px] leading-[1.6] text-[#CFC4DC]">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Calendar */}
      <section id="calendar" className="pb-16 md:pb-24">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-5 md:px-8">
          <div className="flex flex-col gap-3">
            <Eyebrow>CHALLENGE CALENDAR</Eyebrow>
            <H2>Key dates</H2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {DATES.map((d) => (
              <div
                key={d.when}
                className={`flex flex-col gap-2 rounded-[18px] border p-[22px] ${
                  d.hi ? "border-[#F1FF03] bg-[#F1FF03] text-[#160822]" : "border-[#3B1A5E] bg-[#1F0D30] text-white"
                }`}
              >
                <div className="text-[13px] font-extrabold tracking-[.08em]">{d.when}</div>
                <div className="text-lg font-bold">{d.what}</div>
                <div className={`text-sm leading-[1.5] ${d.hi ? "text-[#3B1A5E]" : "text-[#CFC4DC]"}`}>{d.note}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Prizes */}
      <section id="prizes" className="bg-[#552583] py-16 md:py-24">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-5 md:px-8">
          <div className="flex max-w-[680px] flex-col gap-3">
            <Eyebrow>PRIZES</Eyebrow>
            <H2>Get fit. Get rewarded back*</H2>
            <p className="m-0 text-[17px] leading-[1.6] text-[#EDE6F5]">
              The top 3 win cash back on their fee, and everyone else who completes the challenge gets a 20% cashback voucher.
            </p>
          </div>
          <div className="grid items-end gap-5 md:grid-cols-3">
            <div className="order-2 flex flex-col gap-2.5 rounded-3xl border-2 border-[#CFC4DC] bg-[#160822] p-8 md:order-1">
              <div className="text-sm font-bold tracking-[.1em] text-[#CFC4DC]">2ND PLACE</div>
              <div className="text-[56px] font-extrabold leading-none md:text-[64px]">90%</div>
              <div className="text-base text-[#CFC4DC]">cashback on your fee</div>
            </div>
            <div className="order-1 flex flex-col gap-2.5 rounded-3xl bg-[#F1FF03] px-8 py-11 text-[#160822] md:order-2">
              <div className="text-sm font-extrabold tracking-[.1em]">1ST PLACE</div>
              <div className="text-[72px] font-extrabold leading-none md:text-[84px]">110%</div>
              <div className="text-base font-semibold">cashback on your fee + ASF merch</div>
            </div>
            <div className="order-3 flex flex-col gap-2.5 rounded-3xl border-2 border-[#E9A86B] bg-[#160822] p-8">
              <div className="text-sm font-bold tracking-[.1em] text-[#E9A86B]">3RD PLACE</div>
              <div className="text-[56px] font-extrabold leading-none md:text-[64px]">70%</div>
              <div className="text-base text-[#CFC4DC]">cashback + ASF merch and goodies</div>
            </div>
          </div>
          <div className="flex flex-col gap-5 rounded-[20px] bg-[#160822]/55 p-6 md:p-7">
            <div className="text-lg font-bold md:text-xl">
              <span className="text-[#F1FF03]">Not in the top 3? You still get 20% cashback.</span> Two ways to use it:
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-1.5 rounded-2xl bg-[#160822] p-[22px]">
                <div className="text-[13px] font-bold tracking-[.1em] text-[#CFC4DC]">KEEP GOING</div>
                <div className="text-[22px] font-extrabold md:text-[26px]">Next 4 weeks at AED 1,999</div>
                <div className="text-sm text-[#CFC4DC]">instead of AED 2,500</div>
              </div>
              <div className="flex flex-col gap-1.5 rounded-2xl border-[1.5px] border-[#F1FF03] bg-[#160822] p-[22px]">
                <div className="text-[13px] font-bold tracking-[.1em] text-[#F1FF03]">GO ALL IN</div>
                <div className="text-[22px] font-extrabold md:text-[26px]">12-week program + up to 6 weeks free*</div>
                <div className="text-sm text-[#CFC4DC]">Redeem your cashback and get 2, 4 or even 6 weeks free*!</div>
              </div>
            </div>
          </div>
          <p className="m-0 max-w-[900px] text-[13px] leading-[1.6] text-[#EDE6F5]">
            *Terms apply. Top 3 cashback needs 11 of 12 sessions and all three InBody scans. Everyone else who completes the challenge gets a 20%
            cashback voucher, not redeemable for cash and valid until 17 Feb. It can be used on your next 4 weeks (AED 1,999) or on the 12-week
            program. The number of free weeks (2, 4 or 6) is set by ASF and confirmed on results day.
          </p>
        </div>
      </section>

      {/* Scoring */}
      <section id="scoring" className="py-16 md:py-24">
        <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-5 md:grid-cols-2 md:px-8">
          <div className="flex flex-col gap-3.5">
            <Eyebrow>HOW RANKING WORKS</Eyebrow>
            <H2>Weight and fat lost, relative to where you started.</H2>
            <p className="m-0 text-[17px] leading-[1.6] text-[#CFC4DC]">
              Your score is out of 100. Every scan is done on an InBody body-composition analyser and logged by your coach. Ranking on % lost, not
              kilos, keeps it fair for every body type.
            </p>
          </div>
          <div className="flex flex-col gap-[22px] rounded-3xl border border-[#3B1A5E] bg-[#1F0D30] p-6 md:p-8">
            {(
              [
                ["Weight + fat % lost", "50 pts", "100%", "#F1FF03", "Body weight % and body fat % lost, combined, relative to your start. InBody scans every 15 days: start, mid-point and end."],
                ["Attendance", "30 pts", "60%", "#B48CE0", "Sessions attended out of 12"],
                ["Effort and habits", "20 pts", "40%", "#ffffff", "Coach rating for effort, nutrition and steps"],
              ] as const
            ).map(([l, p, w, c, d]) => (
              <div key={l} className="flex flex-col gap-2">
                <div className="flex justify-between font-bold">
                  <span>{l}</span>
                  <span className="text-[#F1FF03]">{p}</span>
                </div>
                <div className="h-3 rounded-md bg-[#2A1240]">
                  <div className="h-3 rounded-md" style={{ width: w, background: c }} />
                </div>
                <div className="text-sm text-[#CFC4DC]">{d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leaderboard */}
      <section id="leaderboard" className="border-y border-[#2A1240] bg-[#1A0A29] py-16 md:py-24">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-7 px-5 md:px-8">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2.5 text-[13px] font-bold tracking-[.12em] text-[#F1FF03]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#F1FF03]" />
                LIVE LEADERBOARD
              </div>
              <H2>{boardTitle}</H2>
              <div className="text-sm text-[#CFC4DC]">{boardNote}</div>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
              <div role="tablist" aria-label="Sort leaderboard" className="flex gap-1 rounded-full border border-[#3B1A5E] bg-[#160822] p-1">
                {(
                  [
                    ["overall", "Overall"],
                    ["comp", "Weight + fat loss"],
                    ["attendance", "Attendance"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    role="tab"
                    aria-selected={tab === id}
                    onClick={() => setTab(id)}
                    className={`min-h-[40px] flex-1 whitespace-nowrap rounded-full px-3 text-[13px] font-bold sm:flex-none sm:px-[18px] sm:text-sm ${
                      tab === id ? "bg-[#F1FF03] text-[#160822]" : "text-white"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <label className="block">
                <span className="sr-only">Find your name</span>
                <input
                  type="search"
                  placeholder="Find your name"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className={`${field} rounded-full sm:w-[220px]`}
                />
              </label>
            </div>
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-x-auto rounded-[20px] border border-[#3B1A5E] bg-[#160822] md:block">
            <table className="w-full min-w-[760px] border-separate border-spacing-0">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-[.08em] text-[#CFC4DC]">
                  {["Rank", "Participant", "Coach", "Sessions", "Weight + fat lost", "Score", "Trend"].map((h) => (
                    <th key={h} scope="col" className="border-b border-[#3B1A5E] px-4 py-3.5 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => {
                  const i = r.rank - 1;
                  const prize = prizeOf(i);
                  return (
                    <tr key={r.name} className={i < 3 && tab === "overall" ? "bg-[#F1FF03]/5" : ""}>
                      <td className="border-b border-[#2A1240] px-4 py-3.5">
                        <span
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full font-extrabold"
                          style={{ background: i < 3 ? medal[i][0] : "#2A1240", color: i < 3 ? medal[i][1] : "#fff" }}
                        >
                          {r.rank}
                        </span>
                      </td>
                      <th scope="row" className="border-b border-[#2A1240] px-4 py-3.5 text-left text-[15px] font-bold">
                        {r.name}
                        {prize && <span className="ml-2.5 text-xs font-bold text-[#F1FF03]">{prize}</span>}
                      </th>
                      <td className="border-b border-[#2A1240] px-4 py-3.5 text-[#CFC4DC]">{r.coach}</td>
                      <td className="border-b border-[#2A1240] px-4 py-3.5">
                        {r.s}/{sessionsSoFar}
                      </td>
                      <td className="border-b border-[#2A1240] px-4 py-3.5">
                        <div className="font-bold">{r.comp.toFixed(1)}%</div>
                        <div className="mt-0.5 text-xs text-[#CFC4DC]">
                          weight {r.wt.toFixed(1)}% · fat {r.fat.toFixed(1)}%
                        </div>
                      </td>
                      <td className="border-b border-[#2A1240] px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <span className="min-w-[40px] font-extrabold">{r.score.toFixed(1)}</span>
                          <div className="h-2 flex-1 rounded bg-[#2A1240]">
                            <div className="h-2 rounded bg-[#F1FF03]" style={{ width: `${Math.round(r.score)}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="border-b border-[#2A1240] px-4 py-3.5">
                        <Trend tr={r.tr} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {shown.length === 0 && <div className="p-8 text-center text-[#CFC4DC]">No participant matches that name.</div>}
          </div>

          {/* Mobile cards */}
          <div className="flex flex-col gap-2.5 md:hidden">
            {shown.map((r) => {
              const i = r.rank - 1;
              const prize = prizeOf(i);
              return (
                <div
                  key={r.name}
                  className={`flex items-center gap-3.5 rounded-2xl border border-[#3B1A5E] p-3.5 ${
                    i < 3 && tab === "overall" ? "bg-[#2A1240]" : "bg-[#160822]"
                  }`}
                >
                  <span
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-extrabold"
                    style={{ background: i < 3 ? medal[i][0] : "#2A1240", color: i < 3 ? medal[i][1] : "#fff" }}
                  >
                    {r.rank}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="font-bold">
                      {r.name}
                      {prize && <span className="ml-2 text-xs font-bold text-[#F1FF03]">{prize}</span>}
                    </div>
                    <div className="truncate text-[13px] text-[#CFC4DC]">
                      {r.coach} · {r.s}/{sessionsSoFar} · {r.comp.toFixed(1)}% weight + fat lost
                    </div>
                    <div className="h-1.5 rounded bg-[#2A1240]">
                      <div className="h-1.5 rounded bg-[#F1FF03]" style={{ width: `${Math.round(r.score)}%` }} />
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-lg font-extrabold">{r.score.toFixed(1)}</span>
                    <Trend tr={r.tr} />
                  </div>
                </div>
              );
            })}
            {shown.length === 0 && <div className="p-6 text-center text-[#CFC4DC]">No participant matches that name.</div>}
          </div>

          <div className="text-[13px] text-[#CFC4DC]">
            Prize eligibility needs 11 of 12 sessions and all three InBody scans. Ties go to higher attendance, then more fat lost in kg.
          </div>
        </div>
      </section>

      {/* Register */}
      <section id="register" className="py-16 md:py-24">
        <div className="mx-auto grid max-w-[1200px] items-start gap-10 px-5 md:grid-cols-2 md:px-8">
          <div className="flex flex-col gap-4">
            <Eyebrow>REGISTER</Eyebrow>
            <H2>Start 2027 with a scoreboard.</H2>
            <p className="m-0 text-[17px] leading-[1.6] text-[#CFC4DC]">
              Reserve your spot and our team will WhatsApp you the payment link and your baseline scan slot. Enrolment closes 10 Jan.
            </p>
            <div className="mt-2 flex flex-col gap-1.5 rounded-[20px] bg-[#552583] p-6">
              <div className="text-[13px] font-bold tracking-[.1em] text-[#F1FF03]">FLASH DEAL · FIRST 10 JOINEES</div>
              <div className="flex items-baseline gap-3">
                <span className="text-[40px] font-extrabold md:text-[44px]">AED 1,999</span>
                <span className="text-lg text-[#CFC4DC] line-through">AED 2,500</span>
              </div>
              <div className="text-sm text-[#EDE6F5]">Then AED 2,500. Small cohort of 15 to 25 people.</div>
            </div>
            <ul className="m-0 flex list-none flex-col gap-2.5 p-0 text-[15px]">
              <li>
                <span className="text-[#F1FF03]">✓</span>&nbsp; 8 personal training sessions with an ASF coach
              </li>
              {[
                "4 online group sessions with founder Akshay",
                "Personal nutrition plan",
                "Habit and program accountability",
                "3 InBody scans, every 15 days",
                "20-min Mind Reset with Sangeeta",
                "Private ASF Reset community group",
              ].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <span className="rounded-md bg-[#F1FF03] px-1.5 py-px text-[11px] font-extrabold tracking-[.06em] text-[#160822]">FREE</span>
                  {t}
                </li>
              ))}
              <li>
                <span className="text-[#F1FF03]">✓</span>&nbsp; Up to 110% back in the top 3, or 20% cashback if you finish
              </li>
            </ul>
          </div>

          <div className="rounded-3xl border border-[#3B1A5E] bg-[#1F0D30] p-6 md:p-8">
            {submitted ? (
              <div className="flex flex-col items-start gap-3.5 py-6">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F1FF03] text-[28px] font-extrabold text-[#160822]">✓</div>
                <h3 className="m-0 font-heading text-[26px] font-bold">You&apos;re on the list</h3>
                <p className="m-0 leading-[1.6] text-[#CFC4DC]">
                  We&apos;ll WhatsApp you within 24 hours with the payment link and your InBody scan slot. Your nickname will appear on the
                  leaderboard once the challenge starts.
                </p>
                <button onClick={() => setSubmitted(false)} className={`${btn} border-[1.5px] border-white text-white`}>
                  Register someone else
                </button>
              </div>
            ) : !enrolOpen ? (
              <div className="flex flex-col gap-3 py-6">
                <h3 className="m-0 font-heading text-[26px] font-bold">Enrolment for this round has closed</h3>
                <p className="m-0 leading-[1.6] text-[#CFC4DC]">Message us on WhatsApp to hear about the next cohort first.</p>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="flex flex-col gap-4">
                <label className="flex flex-col gap-1.5 text-sm font-semibold">
                  Full name
                  <input className={field} required minLength={2} name="name" placeholder="Your name" autoComplete="name" />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5 text-sm font-semibold">
                    WhatsApp number
                    <input className={field} required type="tel" name="phone" placeholder="+971 5X XXX XXXX" autoComplete="tel" />
                  </label>
                  <label className="flex flex-col gap-1.5 text-sm font-semibold">
                    Email
                    <input className={field} required type="email" name="email" placeholder="you@example.com" autoComplete="email" />
                  </label>
                </div>
                <label className="flex flex-col gap-1.5 text-sm font-semibold">
                  Leaderboard nickname
                  <input className={field} name="nickname" placeholder="e.g. Sara M." maxLength={24} />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5 text-sm font-semibold">
                    Training area
                    <select className={field} name="area" defaultValue={AREAS[0]}>
                      {AREAS.map((a) => (
                        <option key={a}>{a}</option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1.5 text-sm font-semibold">
                    Main goal
                    <select className={field} name="goal" defaultValue={GOALS[0]}>
                      {GOALS.map((g) => (
                        <option key={g}>{g}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <label className="flex items-start gap-2.5 text-[13px] leading-[1.5] text-[#CFC4DC]">
                  <input type="checkbox" required className="mt-px h-5 w-5 shrink-0 accent-[#F1FF03]" />
                  I agree to the challenge rules, the health declaration and showing my nickname and score on the public leaderboard.
                </label>
                {error && (
                  <div role="alert" className="text-sm font-semibold text-[#FF9B9B]">
                    {error}
                  </div>
                )}
                <button type="submit" disabled={sending} className={`${btn} w-full bg-[#F1FF03] text-[#160822] hover:bg-white disabled:opacity-60`}>
                  {sending ? "Sending…" : "Reserve my spot · AED 1,999"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="pb-16 md:pb-24">
        <div className="mx-auto flex max-w-[880px] flex-col gap-7 px-5 md:px-8">
          <H2>Questions</H2>
          <div className="flex flex-col gap-3">
            {FAQS.map(([qq, a], i) => {
              const open = openFaq === i;
              return (
                <div key={qq} className="rounded-2xl border border-[#3B1A5E] bg-[#1F0D30]">
                  <button
                    onClick={() => setOpenFaq(open ? -1 : i)}
                    aria-expanded={open}
                    className="flex min-h-[64px] w-full items-center justify-between gap-4 px-5 text-left text-base font-bold text-white md:px-6"
                  >
                    {qq}
                    <span className="text-2xl text-[#F1FF03]">{open ? "−" : "+"}</span>
                  </button>
                  {open && <p className="m-0 px-5 pb-[22px] text-[15px] leading-[1.6] text-[#CFC4DC] md:px-6">{a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#2A1240] py-9">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-5 px-5 text-[13px] text-[#CFC4DC] md:px-8">
          <div className="flex items-center gap-3.5">
            <Image src="/100X100-ASF.png" alt="ASF" width={44} height={44} className="h-11 w-11 object-contain" />
            <span>ASF Sport Coaching Services LLC · M2 - 310, BN Complex, Al Muteena, Dubai</span>
          </div>
          <div className="flex gap-5">
            <a href="/terms-of-service/" className="text-[#CFC4DC] hover:text-[#F1FF03]">Terms</a>
            <a href="/privacy-policy/" className="text-[#CFC4DC] hover:text-[#F1FF03]">Privacy</a>
            <span>High Performance. Real Results.</span>
          </div>
        </div>
      </footer>

      {/* Mobile sticky CTA (leaves room for the WhatsApp button on the right) */}
      {enrolOpen && !submitted && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#2A1240] bg-[#160822]/95 py-3 pl-4 pr-[88px] backdrop-blur md:hidden">
          <a href="#register" className={`${btn} w-full bg-[#F1FF03] text-[#160822]`}>
            Reserve my spot{daysToClose !== null ? ` · ${daysToClose} days left` : ""}
          </a>
        </div>
      )}
    </div>
  );
}

function Trend({ tr }: { tr: number }) {
  const [icon, color, label] = tr > 0 ? ["▲", "#7CF29A", "Moving up"] : tr < 0 ? ["▼", "#FF9B9B", "Moving down"] : ["–", "#CFC4DC", "No change"];
  return (
    <span aria-label={label} title={label} className="font-extrabold" style={{ color }}>
      {icon}
    </span>
  );
}
