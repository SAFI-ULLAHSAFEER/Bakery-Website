type FlyOptions = {
  image?: string | null;
  source?: HTMLElement | null;
};

function bumpCart(target: HTMLElement) {
  target.classList.remove("cart-bump");
  void target.offsetWidth;
  target.classList.add("cart-bump");
  window.setTimeout(() => target.classList.remove("cart-bump"), 720);
}

/** Lightweight fly-to-cart chip using the Web Animations API (no GSAP). */
export function flyToCart({ image, source }: FlyOptions) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const target = document.querySelector<HTMLElement>("[data-cart-target]");
  if (!target) return;

  const sourceImg =
    source?.closest<HTMLElement>("[data-product-id]")?.querySelector("img") ??
    document.querySelector<HTMLImageElement>("[data-product-id] img");
  const fromRect = (sourceImg ?? source ?? target).getBoundingClientRect();
  const toRect = target.getBoundingClientRect();
  if (!fromRect.width || !toRect.width) return;

  const size = Math.round(Math.min(64, Math.max(38, fromRect.width * 0.3)));
  const chip = document.createElement("span");
  chip.className = "fly-chip";
  chip.setAttribute("aria-hidden", "true");
  chip.style.width = `${size}px`;
  chip.style.height = `${size}px`;
  if (image) chip.style.backgroundImage = `url("${image}")`;

  const startX = fromRect.left + fromRect.width / 2 - size / 2;
  const startY = fromRect.top + fromRect.height / 2 - size / 2;
  const endX = toRect.left + toRect.width / 2 - size / 2;
  const endY = toRect.top + toRect.height / 2 - size / 2;
  const dx = endX - startX;
  const dy = endY - startY;
  const lift = Math.min(170, 70 + Math.abs(dx) * 0.22);
  const isRtl = document.documentElement.dir === "rtl";

  document.body.appendChild(chip);

  const finish = () => {
    chip.remove();
    bumpCart(target);
  };

  if (typeof chip.animate !== "function") {
    finish();
    return;
  }

  const anim = chip.animate(
    [
      {
        transform: `translate(${startX}px, ${startY}px) scale(0.35) rotate(${isRtl ? 16 : -16}deg)`,
        opacity: 0,
      },
      {
        transform: `translate(${startX}px, ${startY}px) scale(1) rotate(0deg)`,
        opacity: 1,
        offset: 0.2,
      },
      {
        transform: `translate(${startX + dx * 0.55}px, ${startY + dy * 0.32 - lift}px) scale(1) rotate(${isRtl ? -40 : 40}deg)`,
        opacity: 1,
        offset: 0.62,
      },
      {
        transform: `translate(${endX}px, ${endY}px) scale(0.18) rotate(${isRtl ? 200 : -200}deg)`,
        opacity: 0,
        offset: 0.95,
      },
      {
        transform: `translate(${endX}px, ${endY}px) scale(0.18) rotate(${isRtl ? 200 : -200}deg)`,
        opacity: 0,
      },
    ],
    { duration: 1150, easing: "cubic-bezier(0.3, 0.1, 0.3, 1)" },
  );

  anim.onfinish = finish;
  anim.oncancel = finish;
}
