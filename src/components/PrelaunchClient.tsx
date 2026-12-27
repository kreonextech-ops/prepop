"use client";

import { useEffect, useState, type MouseEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Instagram,
  Mail,
  Menu,
  ShoppingBag,
  User as UserIcon,
  X,
} from "lucide-react";
import Link from "next/link";
import { FLAVOURS, MARQUEE_ITEMS, type Flavour } from "@/data/flavours";
import { Countdown } from "@/components/Countdown";
import { FlavourModal } from "@/components/FlavourModal";
import { AuthModal } from "@/components/AuthModal";
import { useAuth } from "@/components/AuthContext";
import { preloadShiprocketFastrr } from "@/lib/fastrrClient";
import { FastrrCloseButton } from "@/components/FastrrCloseButton";
import { WavyMarquee } from "@/components/WavyMarquee";
import { useCart } from "@/components/CartContext";
import { BagDrawer } from "@/components/BagDrawer";

interface PrelaunchClientProps {
  initialWaitlistCount: number;
  initialVotes: Record<string, number>;
}

export function PrelaunchClient({
  initialVotes,
}: PrelaunchClientProps) {
  const { user } = useAuth();
  const { totalItems, openBag, addItem } = useCart();
  const [heroIndex, setHeroIndex] = useState(0);
  const [votes, setVotes] = useState<Record<string, number>>(initialVotes);
  const [votedSlug, setVotedSlug] = useState<string | null>(null);
  const [modalFlavour, setModalFlavour] = useState<Flavour | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  // Preload Shiprocket Fastrr SDK in background so Buy Now is instant
  useEffect(() => {
    void preloadShiprocketFastrr();
  }, []);

  async function handlePollVote(slug: string) {
    if (votedSlug === slug) return;
    setVotedSlug(slug);
    setVotes((prev) => ({ ...prev, [slug]: (prev[slug] || 0) + 1 }));
    try {
      const res = await fetch("/api/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
      });
      const data = await res.json();
      if (data?.ok && data?.votes) setVotes(data.votes);
    } catch {
      // keep optimistic count
    }
  }

  // Subtle mouse-driven 3D tilt & parallax for hero product stage
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, px: 0, py: 0 });

  const activeFlavour = FLAVOURS[heroIndex] || FLAVOURS[0];

  function handleStageMove(e: MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 to 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -ny * 7,
      ry: nx * 9,
      px: nx * 18,
      py: ny * 14,
    });
  }

  function resetStageTilt() {
    setTilt({ rx: 0, ry: 0, px: 0, py: 0 });
  }

  function prevHero() {
    const next = (heroIndex - 1 + FLAVOURS.length) % FLAVOURS.length;
    setHeroIndex(next);
  }

  function nextHero() {
    const next = (heroIndex + 1) % FLAVOURS.length;
    setHeroIndex(next);
  }

  function reserveFlavour(slug: string) {
    const idx = FLAVOURS.findIndex((f) => f.slug === slug);
    if (idx >= 0) setHeroIndex(idx);
    void handlePollVote(slug);
    document.getElementById("waitlist")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="grain-overlay min-h-screen bg-transparent text-espresso">
      {/* TOP RED ANNOUNCEMENT MARQUEE STRIP */}
      <div className="overflow-hidden bg-primary py-2 text-bg">
        <div className="animate-marquee flex items-center gap-10">
          {Array.from({ length: 12 }).map((_, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-10 text-[11px] font-bold uppercase tracking-[0.2em] whitespace-nowrap"
            >
              <span>Free delivery above ₹699</span>
              <span className="h-1 w-1 rounded-full bg-accent-yellow" aria-hidden="true" />
            </span>
          ))}
        </div>
      </div>

      {/* MINIMAL HEADER */}
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-bg/85 backdrop-blur-lg shadow-[0_1px_0_rgba(255,255,255,0.6),0_8px_24px_-20px_rgba(45,24,21,0.2)]">
        <div className="mx-auto flex h-16 sm:h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
          <a href="#top" className="flex items-center shrink-0" aria-label="Pop Culture Home">
            <img
              src="/pop-culture-logo.svg"
              alt="Pop Culture"
              className="h-8 sm:h-9 w-auto"
            />
          </a>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-espresso/75">
            <a href="#flavours" className="transition hover:text-espresso">
              Flavours
            </a>
            <a href="#craft" className="transition hover:text-espresso">
              Our Craft
            </a>
            <a href="#waitlist" className="transition hover:text-espresso">
              Early Access
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {/* Bag Icon Button (desktop & mobile) */}
            <button
              type="button"
              onClick={openBag}
              aria-label="Open your munch box"
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 bg-white/85 text-espresso backdrop-blur-sm transition hover:border-ink/35 hover:bg-white"
            >
              <ShoppingBag className="h-4 w-4" />
              {totalItems > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-extrabold text-bg shadow-sm tabular-nums">
                  {totalItems}
                </span>
              )}
            </button>

            {user ? (
              <Link
                href="/account"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white/80 px-4 py-2 text-xs font-semibold text-espresso backdrop-blur-sm transition hover:border-ink/35 hover:bg-white"
              >
                <UserIcon className="h-3.5 w-3.5 text-primary" />
                {user.fullName ? user.fullName.split(" ")[0] : "Account"}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white/80 px-4 py-2 text-xs font-semibold text-espresso backdrop-blur-sm transition hover:border-ink/35 hover:bg-white"
              >
                <UserIcon className="h-3.5 w-3.5" />
                Sign In
              </button>
            )}

            <a
              href="#waitlist"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-espresso px-5 py-2.5 text-xs font-semibold tracking-wide text-bg shadow-[0_8px_20px_-8px_rgba(45,24,21,0.5)] transition hover:bg-primary hover:-translate-y-0.5"
            >
              Join Waitlist
              <ArrowRight className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="md:hidden flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 bg-white/70 text-espresso"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-ink/10 bg-bg/95 px-5 pb-6 pt-4 backdrop-blur-lg">
            <div className="flex flex-col gap-3 text-base font-semibold">
              <a href="#flavours" onClick={() => setMobileMenuOpen(false)} className="py-1">
                Flavours
              </a>
              <a href="#craft" onClick={() => setMobileMenuOpen(false)} className="py-1">
                Our Craft
              </a>
              <a href="#waitlist" onClick={() => setMobileMenuOpen(false)} className="py-1">
                Early Access
              </a>
              {user ? (
                <Link
                  href="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-1 inline-flex items-center gap-2 text-primary"
                >
                  <UserIcon className="h-4 w-4" />
                  Account ({user.loyaltyPoints} pts)
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setAuthOpen(true);
                  }}
                  className="py-1 text-left inline-flex items-center gap-2"
                >
                  <UserIcon className="h-4 w-4" />
                  Sign In
                </button>
              )}
              <a
                href="#waitlist"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-espresso px-5 py-3 text-sm font-semibold text-bg"
              >
                Join Waitlist
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        )}
      </header>

      {/* EDITORIAL HERO — compact copy leaving room for hero image */}
      <section
        id="top"
        className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12 pb-8 pt-6 sm:pt-8 lg:pb-14 lg:pt-10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6 space-y-4 sm:space-y-5">
            {/* Reserved clean space at top for mobile hero image */}
            <div
              className="lg:hidden min-h-[240px] sm:min-h-[280px] w-full"
              aria-hidden="true"
            />

            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_0_3px_rgba(215,59,58,0.14)]" />
              <span>Pre-Launch · Jan 2027</span>
            </div>

            <div className="space-y-2">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[60px] leading-[1.0] tracking-tight text-espresso">
                Launching <span className="text-primary">soon.</span>
              </h1>
              <p className="max-w-sm text-sm sm:text-base leading-relaxed text-muted font-medium">
                Five bold roasted makhana flavours drop this January.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {user ? (
                <>
                  <a
                    href="#flavours"
                    className="inline-flex items-center gap-2 rounded-full bg-espresso px-6 py-3 text-xs sm:text-sm font-semibold text-bg shadow-[0_10px_22px_-10px_rgba(45,24,21,0.5)] transition hover:bg-primary hover:-translate-y-0.5"
                  >
                    Shop Flavours
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href="#waitlist"
                    className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white/80 px-5 py-3 text-xs sm:text-sm font-semibold text-espresso backdrop-blur-sm transition hover:border-ink/35 hover:bg-white"
                  >
                    Vote Next Drop
                  </a>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setAuthOpen(true)}
                    className="inline-flex items-center gap-2 rounded-full bg-espresso px-6 py-3 text-xs sm:text-sm font-semibold text-bg shadow-[0_10px_22px_-10px_rgba(45,24,21,0.5)] transition hover:bg-primary hover:-translate-y-0.5"
                  >
                    Get Early Access
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <a
                    href="#flavours"
                    className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white/80 px-5 py-3 text-xs sm:text-sm font-semibold text-espresso backdrop-blur-sm transition hover:border-ink/35 hover:bg-white"
                  >
                    Preview Flavours
                  </a>
                </>
              )}
            </div>

            <div className="border-t border-ink/10 pt-4">
              <Countdown />
            </div>
          </div>

          {/* Right Floating Pouch — desktop only (hidden on mobile view) */}
          <div className="hidden lg:block lg:col-span-6">
            <div
              onMouseMove={handleStageMove}
              onMouseLeave={resetStageTilt}
              className="relative flex flex-col items-center justify-center py-4 sm:py-6"
              style={{ perspective: "1100px" }}
            >
              {/* Decorative foreground/midground roasted makhana depth layer */}
              <img
                src="/makhana/01_single_makhana.png"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute left-6 sm:left-12 top-16 w-12 opacity-90 drop-shadow-[0_14px_14px_rgba(45,24,21,0.18)] transition-transform duration-300 ease-out"
                style={{
                  transform: `translate3d(${-tilt.px * 1.1}px, ${-tilt.py * 0.9}px, 0) rotate(-14deg)`,
                }}
              />
              <img
                src="/makhana/03_cracked_makhana.png"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute right-6 sm:right-10 bottom-16 w-14 opacity-80 blur-[0.5px] drop-shadow-[0_18px_18px_rgba(45,24,21,0.18)] transition-transform duration-300 ease-out"
                style={{
                  transform: `translate3d(${tilt.px * 1.5}px, ${tilt.py * 1.3}px, 0) rotate(18deg)`,
                }}
              />

              {/* Main floating pouch with soft aura & realistic contact shadow */}
              <div className="relative flex h-[340px] sm:h-[400px] w-full flex-col items-center justify-center">
                <div
                  className="pointer-events-none absolute h-64 w-64 sm:h-72 sm:w-72 rounded-full blur-3xl opacity-30 transition-all duration-700"
                  style={{
                    backgroundColor: activeFlavour.themeColor,
                    transform: `translate3d(${tilt.px * 0.6}px, ${tilt.py * 0.6}px, 0)`,
                  }}
                />
                <div
                  className="pouch-floor-shadow pointer-events-none absolute bottom-4 h-7 w-48 sm:w-56 rounded-full transition-transform duration-300 ease-out"
                  style={{
                    transform: `translate3d(${-tilt.px * 0.45}px, 0, 0) scale(${1 - Math.abs(tilt.rx) * 0.015})`,
                  }}
                />
                <button
                  type="button"
                  onClick={() => setModalFlavour(activeFlavour)}
                  className="relative z-10 focus:outline-none group"
                  aria-label={`Inspect ${activeFlavour.name}`}
                  style={{
                    transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(24px)`,
                    transition: "transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                >
                  <img
                    key={activeFlavour.slug}
                    src={activeFlavour.image}
                    alt={activeFlavour.name}
                    className="animate-fade-up h-[310px] sm:h-[370px] w-auto object-contain drop-shadow-[0_30px_34px_rgba(45,24,21,0.26)] transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </button>
              </div>
            </div>

            {/* Minimal flavour index strip below pouch */}
            <div className="mt-2 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 px-1">
              {FLAVOURS.map((flavour, i) => {
                const active = i === heroIndex;
                return (
                  <button
                    key={flavour.slug}
                    type="button"
                    onClick={() => {
                      setHeroIndex(i);
                    }}
                    className={`flex items-center gap-2 py-1 text-xs font-semibold transition ${
                      active ? "text-espresso" : "text-muted hover:text-espresso"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full transition-all ${
                        active ? "scale-125 shadow-[0_0_0_3px_rgba(45,24,21,0.1)]" : "opacity-50"
                      }`}
                      style={{ backgroundColor: flavour.themeColor }}
                    />
                    <span className={active ? "underline underline-offset-4 decoration-2" : ""}>
                      {flavour.shortName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* WAVY REFINED MARQUEE RIBBON */}
      <WavyMarquee />

      {/* 5 FLAVOURS GALLERY WITH PHYSICAL Z-DEPTH */}
      <section id="flavours" className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12 py-24 sm:py-28">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-ink/10 pb-8">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              The Launch Lineup
            </p>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.02] text-espresso">
              Five signature flavours.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-muted font-medium">
            Every pouch is packed with jumbo hand-sorted foxnuts, roasted slowly for an airy
            snap. Click any flavour for nutrition and packaging details.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12">
          {FLAVOURS.map((flavour, idx) => (
            <article key={flavour.slug} className="group flex flex-col">
              <button
                type="button"
                onClick={() => setModalFlavour(flavour)}
                className="surface-card-depth relative flex aspect-[4/4.5] w-full flex-col items-center justify-center overflow-hidden rounded-[28px] p-8 focus:outline-none"
                style={{
                  background: `radial-gradient(circle at 50% 35%, rgba(255,255,255,0.78) 0%, ${flavour.softBg} 68%)`,
                }}
                aria-label={`View details for ${flavour.name}`}
              >
                <div className="pointer-events-none absolute inset-0 rounded-[28px] ring-1 ring-inset ring-espresso/5" />
                <span className="absolute left-5 top-5 text-[11px] font-bold uppercase tracking-[0.16em] text-espresso/55">
                  0{idx + 1}
                </span>
                <span className="absolute right-5 top-5 rounded-full bg-white/60 px-2.5 py-0.5 text-[11px] font-semibold text-espresso/70 backdrop-blur-xs">
                  {flavour.weight}
                </span>

                {/* Physical floor contact shadow */}
                <div className="pouch-floor-shadow pointer-events-none absolute bottom-8 h-5 w-36 rounded-full transition-all duration-500 group-hover:w-32 group-hover:opacity-70" />

                <img
                  src={flavour.image}
                  alt={flavour.name}
                  className="relative z-10 h-[76%] w-auto object-contain drop-shadow-[0_22px_24px_rgba(45,24,21,0.24)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 group-hover:-translate-y-3"
                />
              </button>

              <div className="mt-5 flex items-baseline justify-between gap-4">
                <h3 className="font-display text-2xl tracking-tight text-espresso">
                  {flavour.name}
                </h3>
                <span className="text-sm font-bold text-espresso tabular-nums shrink-0">
                  ₹{flavour.launchPrice}
                </span>
              </div>

              <p className="mt-1 text-sm font-medium text-muted line-clamp-2">
                {flavour.tagline}
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-ink/10 pt-3.5 text-xs">
                <span className="font-semibold text-espresso/70">
                  {flavour.protein} protein · {flavour.fibre} fibre
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setModalFlavour(flavour)}
                    className="font-semibold text-muted transition hover:text-espresso"
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      addItem(
                        {
                          variantId: flavour.variantId,
                          slug: flavour.slug,
                          name: flavour.name,
                          variantLabel: `1 Pouch (${flavour.weight})`,
                          price: flavour.launchPrice,
                          image: flavour.image,
                        },
                        1,
                        true
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-full bg-espresso px-3.5 py-1.5 text-[11px] font-semibold text-bg transition hover:bg-primary"
                  >
                    Buy Now
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </article>
          ))}

          {/* 6th Editorial Slot: Discovery Box Teaser with layered pouches depth */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-[28px] bg-espresso p-8 text-bg shadow-[0_28px_60px_-24px_rgba(45,24,21,0.55),inset_0_1px_0_rgba(255,255,255,0.12)]">
            {/* Warm spotlight glow inside dark card */}
            <div
              className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full opacity-25 blur-3xl"
              style={{ backgroundColor: "#FAC537" }}
            />
            <div
              className="pointer-events-none absolute -left-16 bottom-12 h-52 w-52 rounded-full opacity-20 blur-3xl"
              style={{ backgroundColor: "#D73B3A" }}
            />

            <div className="relative z-10 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-bg/65">
                Coming on Launch Day
              </span>
              <span className="h-2 w-2 rounded-full bg-accent-yellow shadow-[0_0_12px_#FAC537]" />
            </div>

            {/* Layered miniature pouch trio */}
            <div className="relative z-10 my-5 flex h-44 items-center justify-center">
              <img
                src="/packets/cheddar-cheese.png"
                alt=""
                aria-hidden="true"
                className="h-32 w-auto -mr-7 -rotate-12 object-contain opacity-85 drop-shadow-[0_18px_20px_rgba(0,0,0,0.45)]"
              />
              <img
                src="/packets/peri-peri.png"
                alt="Pop Culture Tasting Box"
                className="relative z-10 h-40 w-auto object-contain drop-shadow-[0_24px_26px_rgba(0,0,0,0.55)]"
              />
              <img
                src="/packets/himalayan-salt.png"
                alt=""
                aria-hidden="true"
                className="h-32 w-auto -ml-7 rotate-12 object-contain opacity-85 drop-shadow-[0_18px_20px_rgba(0,0,0,0.45)]"
              />
            </div>

            <div className="relative z-10 space-y-2">
              <h3 className="font-display text-3xl leading-[1.05]">
                The Tasting Box.
              </h3>
              <p className="text-sm leading-relaxed text-bg/75">
                All our signature flavours together in one launch-day box for waitlist members
                first.
              </p>
            </div>

            <a
              href="#waitlist"
              className="relative z-10 mt-6 inline-flex items-center justify-between rounded-full bg-bg px-5 py-3.5 text-sm font-semibold text-espresso shadow-[0_10px_24px_-8px_rgba(0,0,0,0.4)] transition hover:bg-accent-yellow"
            >
              <span>Join the waitlist</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* ORIGIN & CRAFT */}
      <section id="craft" className="border-y border-ink/10 bg-surface/75 py-24 sm:py-28 shadow-[inset_0_12px_30px_-24px_rgba(45,24,21,0.18)]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-start">
            {/* Left narrative */}
            <div className="lg:col-span-5 space-y-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Origin &amp; Craft
              </p>
              <h2 className="font-display text-4xl sm:text-5xl leading-[1.02] text-espresso">
                Born in Bihar&apos;s lotus ponds. Built for modern snacking.
              </h2>
              <p className="text-base leading-relaxed text-muted font-medium">
                We source exclusively 5-sutta grade foxnuts — hand-sorted twice for size and
                puffiness — then slow-roast them in small batches using rice bran and olive oil.
                No deep-frying. No palm oil. No compromises on flavour.
              </p>

              {/* Single clean horizontal row of 3 trust badges (no 2+1 orphan wrap!) */}
              <div className="mt-6 grid grid-cols-3 items-center gap-3 rounded-2xl bg-white/75 p-4 backdrop-blur-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_14px_34px_-20px_rgba(45,24,21,0.16)]">
                <div className="flex justify-center">
                  <img
                    src="/badges/baked-not-fried.png"
                    alt="Baked Not Fried"
                    className="h-16 sm:h-20 w-auto object-contain drop-shadow-[0_6px_10px_rgba(45,24,21,0.12)]"
                  />
                </div>
                <div className="flex justify-center border-x border-ink/8 px-2">
                  <img
                    src="/badges/gluten-free.png"
                    alt="Gluten-Free Vegetarian"
                    className="h-16 sm:h-20 w-auto object-contain drop-shadow-[0_6px_10px_rgba(45,24,21,0.12)]"
                  />
                </div>
                <div className="flex justify-center">
                  <img
                    src="/badges/preservative-free.png"
                    alt="Preservative-Free"
                    className="h-16 sm:h-20 w-auto object-contain drop-shadow-[0_6px_10px_rgba(45,24,21,0.12)]"
                  />
                </div>
              </div>
            </div>

            {/* Right editorial pillars */}
            <div className="lg:col-span-7 divide-y divide-ink/12 border-t lg:border-t-0 lg:border-l border-ink/12 lg:pl-14">
              {[
                {
                  num: "01",
                  title: "Grade 5-Sutta Only",
                  desc: "Only the largest, lightest lotus seeds make the cut — delivering an unmistakably crisp, airy bite with every handful.",
                },
                {
                  num: "02",
                  title: "Slow-Roasted, Never Fried",
                  desc: "Gentle roasting locks in natural protein and fibre while keeping trans fat at zero and the crunch remarkably clean.",
                },
                {
                  num: "03",
                  title: "Transparent Ingredients",
                  desc: "What's on the label is what's inside. Real cheddar powder, Himalayan pink rock salt, pure seasonings, and nothing hidden.",
                },
              ].map((item) => (
                <div key={item.num} className="py-8 first:pt-8 lg:first:pt-0 last:pb-0">
                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-8">
                    <span className="text-xs font-bold tracking-[0.18em] text-primary shrink-0">
                      {item.num}
                    </span>
                    <div>
                      <h3 className="font-display text-2xl sm:text-3xl text-espresso">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 max-w-lg text-sm sm:text-base leading-relaxed text-muted font-medium">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CLEAN FINAL VOTE & LAUNCH ACCESS BAND — warm cream so fox sits naturally without a box */}
      <section
        id="waitlist"
        className="relative overflow-hidden border-t border-ink/10 bg-bg text-espresso"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 55% 75% at 78% 55%, rgba(250, 197, 55, 0.16), transparent 68%), radial-gradient(ellipse 45% 60% at 15% 20%, rgba(215, 59, 58, 0.06), transparent 65%)",
        }}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-12 items-center gap-12 px-5 sm:px-8 lg:px-12 py-20 sm:py-24">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              First Batch Poll
            </p>
            <h2 className="font-display text-4xl sm:text-6xl leading-[0.98] tracking-tight text-espresso">
              Pick the flavour we pop first.
            </h2>
            <p className="max-w-lg text-base sm:text-lg leading-relaxed text-muted font-medium">
              Click your favourite flavour from our launch lineup, then sign in with Google to
              track your orders and rewards when doors open.
            </p>

            {/* Simple clean flavour vote buttons — no percent bars */}
            <div className="flex flex-wrap items-center gap-2.5 max-w-xl">
              {FLAVOURS.map((flavour) => {
                const active = votedSlug === flavour.slug;
                return (
                  <button
                    key={flavour.slug}
                    type="button"
                    onClick={() => handlePollVote(flavour.slug)}
                    className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition ${
                      active
                        ? "border-transparent text-bg shadow-[0_10px_22px_-8px_rgba(45,24,21,0.35)] scale-[1.02]"
                        : "border-ink/15 bg-white text-espresso shadow-[0_4px_12px_-6px_rgba(45,24,21,0.12)] hover:border-ink/35 hover:-translate-y-0.5"
                    }`}
                    style={
                      active
                        ? {
                            backgroundColor: flavour.themeColor,
                            color: flavour.textOnTheme,
                          }
                        : undefined
                    }
                  >
                    {active ? (
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    ) : (
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: flavour.themeColor }}
                      />
                    )}
                    <span>{flavour.shortName}</span>
                  </button>
                );
              })}
            </div>

            {votedSlug && (
              <p className="text-xs font-semibold text-accent-green">
                Thanks for voting — we noted{" "}
                {FLAVOURS.find((f) => f.slug === votedSlug)?.name}!
              </p>
            )}

            <div className="flex flex-wrap items-center gap-6 pt-2">
              {user ? (
                <a
                  href="#flavours"
                  className="inline-flex items-center gap-2 rounded-full bg-espresso px-6 py-3.5 text-sm font-semibold text-bg shadow-[0_10px_24px_-8px_rgba(45,24,21,0.45)] transition hover:bg-primary"
                >
                  Explore the Lineup
                  <ArrowRight className="h-4 w-4" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => setAuthOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-espresso px-6 py-3.5 text-sm font-semibold text-bg shadow-[0_10px_24px_-8px_rgba(45,24,21,0.45)] transition hover:bg-primary"
                >
                  Sign In for Launch Access
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
              <Countdown tone="dark" />
            </div>
          </div>

          {/* Fox sits directly on the warm cream canvas — zero box */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative flex items-center justify-center">
              <div className="pouch-floor-shadow pointer-events-none absolute bottom-2 h-8 w-56 rounded-full" />
              <img
                src="/footer/fox-in-bowl.png"
                alt="Pop Culture Fox mascot"
                className="animate-float-gentle relative z-10 w-72 sm:w-88 lg:w-[360px] object-contain drop-shadow-[0_24px_28px_rgba(45,24,21,0.18)]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ARCHITECTURAL EDITORIAL FOOTER */}
      <footer className="bg-espresso text-bg">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12 pb-12 pt-16 sm:pt-20">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
            {/* Brand column */}
            <div className="lg:col-span-5 space-y-5">
              <a href="#top" className="inline-block" aria-label="Pop Culture Home">
                <img
                  src="/pop-culture-logo-light.svg"
                  alt="Pop Culture"
                  className="h-9 sm:h-10 w-auto"
                />
              </a>
              <p className="max-w-xs text-sm leading-relaxed text-bg/65 font-medium">
                Hand-sorted 5-sutta makhana from Bihar&apos;s lotus ponds. Slow-roasted in rice
                bran and olive oil — never fried, zero junk.
              </p>
              <div className="flex items-center gap-3 pt-1">
                <a
                  href="https://instagram.com/popculture.in"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-bg/15 text-bg/80 transition hover:border-accent-yellow hover:text-accent-yellow"
                >
                  <Instagram className="h-4 w-4" />
                </a>
                <a
                  href="mailto:contact@snackpopculture.com"
                  aria-label="Email"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-bg/15 text-bg/80 transition hover:border-accent-yellow hover:text-accent-yellow"
                >
                  <Mail className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Explore */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-bg/45">
                Explore
              </h3>
              <ul className="space-y-2.5 text-sm font-medium text-bg/80">
                <li>
                  <a href="#flavours" className="transition hover:text-bg">
                    5 Flavours
                  </a>
                </li>
                <li>
                  <a href="#craft" className="transition hover:text-bg">
                    Our Craft
                  </a>
                </li>
                <li>
                  <a href="#waitlist" className="transition hover:text-bg">
                    Early Access
                  </a>
                </li>
              </ul>
            </div>

            {/* Account */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-bg/45">
                Account
              </h3>
              <ul className="space-y-2.5 text-sm font-medium text-bg/80">
                <li>
                  {user ? (
                    <Link href="/account" className="transition hover:text-bg">
                      My Account
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setAuthOpen(true)}
                      className="transition hover:text-bg"
                    >
                      Sign In
                    </button>
                  )}
                </li>
                <li>
                  <Link href="/checkout/status" className="transition hover:text-bg">
                    Order Status
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="transition hover:text-bg">
                    Create Account
                  </Link>
                </li>
              </ul>
            </div>

            {/* Connect */}
            <div className="lg:col-span-3 space-y-4">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-bg/45">
                Say Hello
              </h3>
              <ul className="space-y-2.5 text-sm font-medium text-bg/80">
                <li>
                  <a href="mailto:contact@snackpopculture.com" className="transition hover:text-accent-yellow">
                    contact@snackpopculture.com
                  </a>
                </li>
                <li>
                  <a
                    href="https://instagram.com/popculture.in"
                    target="_blank"
                    rel="noreferrer"
                    className="transition hover:text-accent-yellow"
                  >
                    @popculture.in
                  </a>
                </li>
                <li className="text-bg/55 text-xs pt-1">
                  Launching January 2027 · Made in India
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-14 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-bg/10 pt-6 text-xs font-medium text-bg/45">
            <span>© 2026 Pop Culture. All rights reserved.</span>
            <span>Slow-roasted 5-sutta makhana · Zero junk</span>
          </div>
        </div>
      </footer>

      {/* Flavour Detail Slide-Over Drawer */}
      <FlavourModal
        flavour={modalFlavour}
        onClose={() => setModalFlavour(null)}
        onReserve={reserveFlavour}
      />

      {/* Auth Modal (Supabase + Google Sign-In) */}
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />

      {/* Your Munch Box Bag Drawer */}
      <BagDrawer />

      {/* Always-accessible close button when Shiprocket Fastrr overlay is open */}
      <FastrrCloseButton />
    </div>
  );
}
