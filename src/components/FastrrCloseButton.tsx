"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

const FASTRR_SELECTORS = [
  "#headless-container",
  ".headless-container",
  ".headless-iframe",
  "#fastrr-main-container",
  ".fastrr-modal",
  ".shiprocket-headless",
  'iframe[src*="shiprocket.com"]',
  'iframe[src*="fastrr"]',
  'iframe[src*="pickrr"]',
];

function findFastrrNodes(): Element[] {
  const found = new Set<Element>();
  for (const sel of FASTRR_SELECTORS) {
    document.querySelectorAll(sel).forEach((el) => found.add(el));
  }
  return Array.from(found);
}

function isAnyFastrrVisible(): boolean {
  const nodes = findFastrrNodes();
  for (const el of nodes) {
    const style = window.getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    if (
      style.display !== "none" &&
      style.visibility !== "hidden" &&
      style.opacity !== "0" &&
      rect.width > 120 &&
      rect.height > 120
    ) {
      return true;
    }
  }
  return false;
}

export function closeFastrrOverlay() {
  const nodes = findFastrrNodes();
  for (const el of nodes) {
    const parent = el.parentElement;
    if (
      parent &&
      parent !== document.body &&
      parent.id &&
      /headless|fastrr|shiprocket/i.test(parent.id)
    ) {
      parent.remove();
    } else {
      el.remove();
    }
  }

  document
    .querySelectorAll('[id*="headless"], [class*="headless-overlay"], [id*="fastrr"]')
    .forEach((el) => el.remove());

  document.body.style.overflow = "";
  document.documentElement.style.overflow = "";
  document.body.classList.remove("headless-open", "overflow-hidden");
  window.dispatchEvent(new Event("pc:fastrr-close"));
}

export function FastrrCloseButton() {
  const [open, setOpen] = useState(false);
  const [portalEl, setPortalEl] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = document.createElement("div");
    el.setAttribute("data-fastrr-close-root", "true");
    document.body.appendChild(el);
    setPortalEl(el);
    return () => {
      el.remove();
    };
  }, []);

  useEffect(() => {
    const onOpen = () => {
      setOpen(true);
      if (portalEl && document.body.lastElementChild !== portalEl) {
        document.body.appendChild(portalEl);
      }
    };

    const onClose = () => {
      setOpen(false);
    };

    window.addEventListener("pc:fastrr-open", onOpen);
    window.addEventListener("pc:fastrr-close", onClose);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen((prev) => {
          if (prev) closeFastrrOverlay();
          return false;
        });
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("pc:fastrr-open", onOpen);
      window.removeEventListener("pc:fastrr-close", onClose);
      window.removeEventListener("keydown", onKey);
    };
  }, [portalEl]);

  // Keep portal above Fastrr whenever open
  useEffect(() => {
    if (!open || !portalEl) return;
    const keepOnTop = () => {
      if (document.body.lastElementChild !== portalEl) {
        document.body.appendChild(portalEl);
      }
      if (!isAnyFastrrVisible()) {
        // Check again briefly in case iframe is still animating in
        return;
      }
    };
    keepOnTop();
    const observer = new MutationObserver(keepOnTop);
    observer.observe(document.body, { childList: true });
    return () => observer.disconnect();
  }, [open, portalEl]);

  if (!open || !portalEl) return null;

  return createPortal(
    <button
      type="button"
      onClick={() => {
        closeFastrrOverlay();
        setOpen(false);
      }}
      aria-label="Close checkout"
      style={{
        position: "fixed",
        top: "18px",
        right: "20px",
        zIndex: 2147483647,
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "10px 18px",
        borderRadius: "9999px",
        backgroundColor: "#FFFFFF",
        color: "#2D1815",
        border: "1px solid rgba(45,24,21,0.18)",
        fontSize: "13px",
        fontWeight: 700,
        boxShadow: "0 14px 34px rgba(0,0,0,0.35)",
        cursor: "pointer",
      }}
    >
      <X className="h-4 w-4" />
      Close
    </button>,
    portalEl
  );
}
