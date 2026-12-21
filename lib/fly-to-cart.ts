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

export function flyToCart({ image, source }: FlyOptions) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const target = document.querySelector<HTMLElement>("[data-cart-target]");
  if (!target) return;

  const sourceImg =
    source?.closest<HTMLElement>("[data-product-id]")?.querySelector("img") ??
    document.querySelector<HTMLImageElement>("[data-dish-orbit] img");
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

  const startX = fromRect.left + fromRect.width / 2;
  const startY = fromRect.top + fromRect.height / 2;
  const endX = toRect.left + toRect.width / 2;
  const endY = toRect.top + toRect.height / 2;
  const dx = endX - startX;
  const dy = endY - startY;
  const lift = Math.min(170, 70 + Math.abs(dx) * 0.22);
  const isRtl = document.documentElement.dir === "rtl";

  document.body.appendChild(chip);

  import("gsap")
    .then(({ gsap }) => {
      gsap.set(chip, {
        x: startX - size / 2,
        y: startY - size / 2,
        scale: 0.35,
        opacity: 0,
        rotate: isRtl ? 16 : -16,
      });
      const tl = gsap.timeline({
        onComplete: () => {
          chip.remove();
          bumpCart(target);
        },
      });
      tl.to(chip, { scale: 1, opacity: 1, duration: 0.22, ease: "power2.out" })
        .to(chip, {
          x: startX - size / 2 + dx * 0.55,
          y: startY - size / 2 + dy * 0.32 - lift,
          rotate: isRtl ? -40 : 40,
          duration: 0.48,
          ease: "power2.out",
        })
        .to(chip, {
          x: endX - size / 2,
          y: endY - size / 2,
          scale: 0.18,
          opacity: 0.9,
          rotate: isRtl ? 200 : -200,
          duration: 0.52,
          ease: "power2.in",
        })
        .to(chip, { opacity: 0, duration: 0.14 }, "-=0.1");
    })
    .catch(() => {
      chip.remove();
      bumpCart(target);
    });
}
