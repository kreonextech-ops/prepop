"use client";

import { MARQUEE_ITEMS } from "@/data/flavours";

export function WavyMarquee() {
  const repeated = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].join(
    "   ✦   "
  );

  // Exact sine wave centerline shared by both the espresso ribbon and the yellow text
  const wavePath = (() => {
    const startX = -1600;
    const endX = 3200;
    const step = 16;
    const midY = 140;
    const amplitude = 44;
    const period = 440;
    const pts: string[] = [];

    for (let x = startX; x <= endX; x += step) {
      const y = midY + Math.sin((x / period) * Math.PI * 2) * amplitude;
      pts.push(`${x === startX ? "M" : "L"} ${x} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  })();

  return (
    <section
      className="relative w-full overflow-hidden bg-transparent py-4 sm:py-6 select-none"
      aria-label="Pop Culture flavours marquee"
    >
      <svg
        viewBox="0 0 1440 280"
        preserveAspectRatio="xMidYMid slice"
        className="block w-full h-[185px] sm:h-[230px] lg:h-[265px] drop-shadow-[0_12px_16px_rgba(45,24,21,0.18)]"
      >
        <defs>
          <path id="pc-bold-wave" d={wavePath} />
        </defs>

        {/* Wavy espresso ribbon itself — no SVG filter bbox clipping */}
        <use
          href="#pc-bold-wave"
          fill="none"
          stroke="#2D1815"
          strokeWidth="84"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Bold yellow text riding the exact same centerline */}
        <text
          fill="#FAC537"
          fontSize="46"
          fontWeight="400"
          letterSpacing="3"
          dominantBaseline="central"
          className="uppercase"
          style={{ fontFamily: "var(--font-lilita), 'Lilita One', cursive, sans-serif" }}
        >
          <textPath href="#pc-bold-wave" startOffset="0%">
            {repeated}
            <animate
              attributeName="startOffset"
              from="0%"
              to="-50%"
              dur="36s"
              repeatCount="indefinite"
            />
          </textPath>
        </text>
      </svg>
    </section>
  );
}
