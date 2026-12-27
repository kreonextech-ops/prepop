"use client";

import { useEffect, useState } from "react";
import {
  Loader2,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  X,
  Zap,
} from "lucide-react";
import {
  DELIVERY_FEE,
  FREE_DELIVERY_THRESHOLD,
  useCart,
} from "@/components/CartContext";
import { useAuth } from "@/components/AuthContext";
import { launchShiprocketFastrrCheckout } from "@/lib/fastrrClient";

export function BagDrawer() {
  const {
    items,
    isOpen,
    totalItems,
    subtotal,
    deliveryFee,
    totalPayable,
    closeBag,
    updateQty,
    removeItem,
  } = useCart();
  const { user } = useAuth();
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setError("");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeBag();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, closeBag]);

  if (!isOpen) return null;

  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100));

  async function handleCheckout() {
    if (items.length === 0) return;
    setCheckingOut(true);
    setError("");
    const res = await launchShiprocketFastrrCheckout(
      items.map((item) => ({
        variantId: item.variantId,
        quantity: item.quantity,
        name: `${item.name} — ${item.variantLabel}`,
        price: item.price,
        image_url: item.image,
      })),
      user
        ? { email: user.email, phone: user.phone, name: user.fullName }
        : undefined,
      { onBeforeOpen: closeBag }
    );
    setCheckingOut(false);
    if (!res.ok && res.error) {
      setError(res.error);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-espresso/45 backdrop-blur-xs"
      onClick={closeBag}
      role="dialog"
      aria-modal="true"
      aria-label="Your Munch Box"
    >
      <aside
        className="animate-slide-in-right flex h-full w-full max-w-md flex-col bg-bg shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-bg shadow-[0_6px_14px_-6px_rgba(215,59,58,0.5)]">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl leading-none text-espresso uppercase">
                Your Munch Box
              </h2>
              <p className="mt-1 text-xs font-medium text-muted">
                {totalItems === 0
                  ? "Ready to fill with crunch"
                  : `${totalItems} ${totalItems === 1 ? "item" : "items"} ready to crunch`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeBag}
            aria-label="Close bag"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/12 bg-white text-espresso transition hover:bg-surface"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free Delivery Progress Strip */}
        <div className="border-b border-ink/10 bg-surface/60 px-5 py-3">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 text-espresso">
              <Truck
                className={`h-3.5 w-3.5 ${
                  remaining === 0 ? "text-accent-green" : "text-primary"
                }`}
              />
              {remaining === 0 ? (
                <span className="text-accent-green">Free delivery unlocked!</span>
              ) : (
                <>
                  Add <span className="text-primary font-bold">₹{remaining}</span> more for{" "}
                  <span className="text-primary font-bold">FREE delivery</span>{" "}
                  <span className="text-muted font-medium">
                    (₹{DELIVERY_FEE} below ₹{FREE_DELIVERY_THRESHOLD})
                  </span>
                </>
              )}
            </span>
            <span className="text-[11px] font-bold tabular-nums text-muted shrink-0">
              {progressPct}%
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink/10">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                remaining === 0 ? "bg-accent-green" : "bg-primary"
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-3.5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface text-muted">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="mt-4 font-display text-2xl text-espresso">Your bag is empty</p>
              <p className="mt-1 max-w-[220px] text-sm font-medium text-muted">
                Pick a flavour from the lineup to start building your munch box.
              </p>
              <button
                type="button"
                onClick={closeBag}
                className="mt-6 rounded-full bg-espresso px-6 py-2.5 text-xs font-semibold text-bg transition hover:bg-primary"
              >
                Explore Flavours
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.variantId}
                className="flex items-center gap-3.5 rounded-2xl border border-ink/10 bg-white p-3.5 shadow-[0_6px_18px_-12px_rgba(45,24,21,0.12)]"
              >
                <div className="flex h-20 w-16 shrink-0 items-center justify-center rounded-xl bg-surface/60 p-1.5">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-auto object-contain"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-display text-lg leading-tight text-espresso truncate">
                        {item.name}
                      </h3>
                      <p className="text-xs font-medium text-muted">{item.variantLabel}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.variantId)}
                      aria-label={`Remove ${item.name}`}
                      className="text-muted/70 transition hover:text-primary shrink-0 p-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full border border-ink/12 bg-bg/70 p-0.5">
                      <button
                        type="button"
                        onClick={() => updateQty(item.variantId, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="flex h-7 w-7 items-center justify-center rounded-full text-espresso transition hover:bg-white"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-bold tabular-nums text-espresso">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.variantId, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="flex h-7 w-7 items-center justify-center rounded-full text-espresso transition hover:bg-white"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <span className="text-sm font-extrabold tabular-nums text-espresso">
                      ₹{item.price * item.quantity}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals & Proceed to Checkout (Shiprocket Fastrr) */}
        {items.length > 0 && (
          <div className="border-t border-ink/10 bg-white px-5 py-5 space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-muted font-medium">
                <span>Subtotal</span>
                <span className="tabular-nums">₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-muted font-medium">
                <span>Delivery</span>
                <span
                  className={`tabular-nums ${
                    deliveryFee === 0 ? "text-accent-green font-bold" : ""
                  }`}
                >
                  {deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-ink/10 pt-2.5 text-base font-extrabold text-espresso">
                <span>Total Payable</span>
                <span className="tabular-nums">₹{totalPayable}</span>
              </div>
            </div>

            {error && <p className="text-xs font-semibold text-primary">{error}</p>}

            <button
              type="button"
              onClick={handleCheckout}
              disabled={checkingOut}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-accent-yellow px-6 py-3.5 text-sm font-extrabold uppercase tracking-wide text-espresso shadow-[0_10px_24px_-10px_rgba(247,158,27,0.6)] transition hover:bg-accent-orange/90 disabled:opacity-70"
            >
              {checkingOut ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Opening Fastrr...
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4 fill-current" />
                  Proceed to Checkout (₹{totalPayable})
                </>
              )}
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-accent-green" />
              1-Click UPI, Cards &amp; COD via Shiprocket Fastrr
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
