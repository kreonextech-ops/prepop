"use client";

import { useEffect, useState } from "react";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const TARGET_DATE = new Date("2027-01-26T12:00:00+05:30").getTime();

function computeTimeLeft(): TimeLeft {
  const diff = Math.max(0, TARGET_DATE - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export function Countdown({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    setTimeLeft(computeTimeLeft());
    const id = setInterval(() => setTimeLeft(computeTimeLeft()), 1000);
    return () => clearInterval(id);
  }, []);

  const units = [
    { label: "Days", value: timeLeft ? timeLeft.days : "--" },
    { label: "Hours", value: timeLeft ? timeLeft.hours : "--" },
    { label: "Minutes", value: timeLeft ? timeLeft.minutes : "--" },
    { label: "Seconds", value: timeLeft ? timeLeft.seconds : "--" },
  ];

  const isLight = tone === "light";

  return (
    <div className="flex items-center gap-5 sm:gap-7" aria-label="Launch countdown">
      {units.map((unit, idx) => (
        <div key={unit.label} className="flex items-center gap-5 sm:gap-7">
          <div className="flex flex-col">
            <span
              className={`text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums leading-none ${
                isLight ? "text-bg" : "text-espresso"
              }`}
            >
              {typeof unit.value === "number"
                ? String(unit.value).padStart(2, "0")
                : unit.value}
            </span>
            <span
              className={`mt-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] ${
                isLight ? "text-bg/60" : "text-muted"
              }`}
            >
              {unit.label}
            </span>
          </div>
          {idx < units.length - 1 && (
            <span
              className={`h-7 w-px ${isLight ? "bg-bg/20" : "bg-ink/15"}`}
              aria-hidden="true"
            />
          )}
        </div>
      ))}
    </div>
  );
}
