export interface FastrrItem {
  variantId: number;
  quantity: number;
  name?: string;
  price?: number;
  image_url?: string;
}

declare global {
  interface Window {
    HeadlessCheckout?: {
      addToCart?: (
        event: unknown,
        token: string,
        options?: { fallbackUrl?: string; isInitiatedFromApp?: boolean }
      ) => void;
    };
  }
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.body.appendChild(script);
  });
}

function loadStylesheet(href: string): void {
  if (document.querySelector(`link[href="${href}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  document.head.appendChild(link);
}

let preloadPromise: Promise<void> | null = null;

/**
 * Preloads Shiprocket Fastrr checkout CSS & JS on page mount so clicking
 * "Buy Now" opens the checkout overlay immediately without download lag.
 */
export function preloadShiprocketFastrr(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (preloadPromise) return preloadPromise;

  preloadPromise = fetch("/api/shiprocket/config", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then(async (cfg) => {
      if (cfg?.checkoutCssUrl) loadStylesheet(cfg.checkoutCssUrl);
      if (cfg?.checkoutScriptUrl) {
        await loadScript(cfg.checkoutScriptUrl).catch(() => {});
      }
    })
    .catch(() => {
      preloadPromise = null;
    });

  return preloadPromise;
}

/**
 * Initiates a Shiprocket Fastrr Headless Checkout session matching popmain's exact flow.
 */
export async function launchShiprocketFastrrCheckout(
  items: FastrrItem[],
  customer?: { email?: string; phone?: string; name?: string },
  options?: { onBeforeOpen?: () => void }
): Promise<{ ok: boolean; error?: string; redirectUrl?: string }> {
  try {
    const tokenRes = await fetch("/api/shiprocket/checkout-token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((item) => ({
          variant_id: item.variantId,
          quantity: item.quantity,
          name: item.name,
          price: item.price,
          image_url: item.image_url,
        })),
        customer: customer
          ? {
              email: customer.email,
              phone: customer.phone,
              name: customer.name,
            }
          : undefined,
      }),
    });

    const data = await tokenRes.json();
    if (!tokenRes.ok || (!data?.token && !data?.fallbackUrl)) {
      return {
        ok: false,
        error:
          data?.error ||
          "Could not start Shiprocket Fastrr checkout. Please try again.",
      };
    }

    const cssUrl = data?.checkoutCssUrl || data?.assets?.cssUrl;
    const jsUrl = data?.checkoutScriptUrl || data?.assets?.jsUrl;

    if (cssUrl) loadStylesheet(cssUrl);
    if (jsUrl && !window.HeadlessCheckout?.addToCart) {
      await loadScript(jsUrl).catch(() => {});
    }

    const fallbackUrl =
      data?.fallbackUrl || `${window.location.origin}/checkout/status`;

    const getAddToCart = () => window.HeadlessCheckout?.addToCart;

    if (data?.mode === "shiprocket" && data?.token) {
      const immediate = getAddToCart();
      if (typeof immediate === "function") {
        options?.onBeforeOpen?.();
        window.dispatchEvent(new Event("pc:fastrr-open"));
        immediate(new MouseEvent("click"), data.token, {
          fallbackUrl,
          isInitiatedFromApp: true,
        });
        return { ok: true };
      }

      const waitForSdk = (attemptsLeft = 15): Promise<boolean> =>
        new Promise((resolve) => {
          const check = (left: number) => {
            if (typeof getAddToCart() === "function") {
              resolve(true);
            } else if (left > 0) {
              setTimeout(() => check(left - 1), 100);
            } else {
              resolve(false);
            }
          };
          check(attemptsLeft);
        });

      const ready = await waitForSdk(15);
      const afterWait = getAddToCart();
      if (ready && typeof afterWait === "function") {
        options?.onBeforeOpen?.();
        window.dispatchEvent(new Event("pc:fastrr-open"));
        afterWait(new MouseEvent("click"), data.token, {
          fallbackUrl,
          isInitiatedFromApp: true,
        });
        return { ok: true };
      }
    }

    if (fallbackUrl) {
      window.location.assign(fallbackUrl);
      return { ok: true, redirectUrl: fallbackUrl };
    }

    return { ok: false, error: "Shiprocket checkout SDK failed to load." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not launch Fastrr checkout.",
    };
  }
}
