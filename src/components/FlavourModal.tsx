"use client";

import { useEffect, useState } from "react";
import { X, ArrowRight, Loader2, Minus, Plus, ShieldCheck } from "lucide-react";
import type { Flavour } from "@/data/flavours";
import { launchShiprocketFastrrCheckout } from "@/lib/fastrrClient";
import { useAuth } from "@/components/AuthContext";

interface FlavourModalProps {
  flavour: Flavour | null;
  onClose: () => void;
  onReserve: (slug: string) => void;
}

export function FlavourModal({ flavour, onClose }: FlavourModalProps) {
  const { user } = useAuth();
  const [view, setView] = useState<"pouch" | "front" | "back">("pouch");
  const [packIndex, setPackIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState("");

  useEffect(() => {
    setView("pouch");
    setPackIndex(0);
    setQuantity(1);
    setBuyError("");
  }, [flavour?.slug]);

  useEffect(() => {
    if (!flavour) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [flavour, onClose]);

  if (!flavour) return null;

  const selectedPack = flavour.packs[packIndex] || {
    variantId: flavour.variantId,
    label: "1 Pouch",
    price: flavour.launchPrice,
  };
  const totalPrice = selectedPack.price * quantity;

  const currentImg =
    view === "front" && flavour.frontImage
      ? flavour.frontImage
      : view === "back" && flavour.backImage
      ? flavour.backImage
      : flavour.image;

  async function handleBuyNow() {
    if (!flavour) return;
    setBuying(true);
    setBuyError("");
    const res = await launchShiprocketFastrrCheckout(
      [
        {
          variantId: selectedPack.variantId,
          quantity,
          name: `${flavour.name} — ${selectedPack.label}`,
          price: selectedPack.price,
          image_url: flavour.image,
        },
      ],
      user
        ? { email: user.email, phone: user.phone, name: user.fullName }
        : undefined,
      { onBeforeOpen: onClose }
    );
    setBuying(false);
    if (!res.ok && res.error) {
      setBuyError(res.error);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-espresso/45 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${flavour.name} details`}
    >
      <div
        className="animate-slide-in-right flex h-full w-full max-w-lg flex-col bg-bg shadow-2xl overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-ink/10 bg-bg/95 px-6 py-4 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: flavour.themeColor }}
            />
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
              {flavour.badgeText}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/12 text-espresso transition hover:bg-surface"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Studio visual stage */}
        <div
          className="relative flex flex-col items-center justify-center px-8 py-9"
          style={{ backgroundColor: flavour.softBg }}
        >
          <div className="flex h-60 w-full items-center justify-center">
            <img
              src={currentImg}
              alt={`${flavour.name} packaging`}
              className={`max-h-full max-w-full object-contain transition-all duration-300 ${
                view === "pouch"
                  ? "drop-shadow-[0_28px_30px_rgba(45,24,21,0.22)]"
                  : "rounded-xl shadow-studio"
              }`}
            />
          </div>

          {flavour.frontImage && flavour.backImage && (
            <div className="mt-5 inline-flex items-center gap-1 rounded-full bg-white/75 p-1 backdrop-blur-sm">
              {(["pouch", "front", "back"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setView(tab)}
                  className={`rounded-full px-3.5 py-1.5 text-[11px] font-semibold capitalize transition ${
                    view === tab
                      ? "bg-espresso text-bg"
                      : "text-espresso/70 hover:text-espresso"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details body */}
        <div className="flex flex-1 flex-col p-6 sm:p-7">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-display text-3xl text-espresso tracking-tight">
              {flavour.name}
            </h3>
            <div className="text-right shrink-0">
              <div className="text-xl font-extrabold text-espresso tabular-nums">
                ₹{totalPrice}
              </div>
              <div className="text-[11px] font-medium text-muted">
                {flavour.weight} pouch
              </div>
            </div>
          </div>

          <p className="mt-1.5 text-sm font-semibold" style={{ color: flavour.themeColor }}>
            {flavour.tagline}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-espresso/75">
            {flavour.description}
          </p>

          {/* Pack size + Quantity + Buy Now (Shiprocket Fastrr) */}
          <div className="mt-6 space-y-4 rounded-2xl border border-ink/10 bg-white p-4 shadow-[0_8px_24px_-16px_rgba(45,24,21,0.16)]">
            <div className="flex flex-wrap gap-2">
              {flavour.packs.map((pack, idx) => {
                const active = idx === packIndex;
                return (
                  <button
                    key={pack.variantId}
                    type="button"
                    onClick={() => setPackIndex(idx)}
                    className={`flex-1 min-w-[90px] rounded-xl border px-3 py-2 text-center transition ${
                      active
                        ? "border-espresso bg-espresso text-bg"
                        : "border-ink/12 bg-bg/70 text-espresso hover:border-ink/35"
                    }`}
                  >
                    <div className="text-xs font-bold whitespace-nowrap">{pack.label}</div>
                    <div
                      className={`text-[11px] tabular-nums ${
                        active ? "text-bg/80" : "text-muted"
                      }`}
                    >
                      ₹{pack.price}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              {/* Quantity stepper */}
              <div className="inline-flex items-center rounded-full border border-ink/15 bg-bg/60 p-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-espresso transition hover:bg-white"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-8 text-center text-sm font-bold tabular-nums text-espresso">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-espresso transition hover:bg-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Shiprocket Fastrr Buy Now button */}
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={buying}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-bg shadow-[0_10px_24px_-10px_rgba(215,59,58,0.55)] transition hover:bg-crimson disabled:opacity-70"
              >
                {buying ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Opening Fastrr...
                  </>
                ) : (
                  <>
                    Buy Now · ₹{totalPrice}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>

            {buyError && (
              <p className="text-xs font-semibold text-primary">{buyError}</p>
            )}

            <p className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-accent-green" />
              Express checkout by Shiprocket Fastrr · UPI, Cards &amp; COD
            </p>
          </div>

          {/* Key metrics hairline grid */}
          <div className="mt-6 grid grid-cols-3 border-y border-ink/10 py-4 text-center">
            <div>
              <div className="text-lg font-extrabold text-espresso tabular-nums">
                {flavour.protein}
              </div>
              <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                Protein
              </div>
            </div>
            <div className="border-x border-ink/10">
              <div className="text-lg font-extrabold text-espresso tabular-nums">
                {flavour.fibre}
              </div>
              <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                Fibre
              </div>
            </div>
            <div>
              <div className="text-lg font-extrabold text-espresso tabular-nums">
                {flavour.calories.replace(" kcal", "")}
              </div>
              <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                kcal / 100g
              </div>
            </div>
          </div>

          {/* Nutrition Facts */}
          <div className="mt-6">
            <div className="flex items-center justify-between pb-2.5 border-b border-espresso">
              <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-espresso">
                Nutrition Facts
              </span>
              <span className="text-[11px] font-medium text-muted">
                Per 100g · Serve {flavour.servingSize}
              </span>
            </div>
            <div className="divide-y divide-ink/10 text-sm">
              {flavour.nutrition.map((row) => (
                <div
                  key={row.label}
                  className={`flex items-center justify-between py-2 ${
                    row.isIndent ? "pl-4 text-muted text-xs" : "text-espresso"
                  } ${row.isBold ? "font-bold" : "font-medium"}`}
                >
                  <span>{row.label}</span>
                  <span className="tabular-nums">{row.amount}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Ingredients */}
          <div className="mt-6 rounded-2xl bg-surface p-4 text-xs leading-relaxed text-espresso/75">
            <p className="font-bold uppercase tracking-[0.14em] text-espresso text-[10px] mb-1.5">
              Ingredients
            </p>
            <p>{flavour.ingredients}</p>
            <p className="mt-2 font-semibold text-espresso/90">{flavour.allergen}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
