"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { onLenis } from "@/lib/lenis-store";

type Gsap = typeof import("gsap").gsap;
type ScrollTriggerApi = typeof import("gsap/ScrollTrigger").ScrollTrigger;
type ImgLike = HTMLElement | SVGElement;

const PRE_HIDDEN_SELECTOR = "[data-sig-loyalty], [data-sig-ticket], [data-sig-seal], [data-sig-pin], [data-sig-route]";

export function PageSignatures() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.documentElement;
    const hasScenes =
      document.querySelector("[data-sig-loyalty]") ||
      document.querySelector("[data-sig-offers]") ||
      document.querySelector("[data-sig-rewards]") ||
      document.querySelector("[data-sig-about]") ||
      document.querySelector("[data-sig-contact]");
    if (!hasScenes) return;

    let cancelled = false;
    let dispose = () => {};
    let fallbackTimer = 0;
    const controller = new AbortController();

    root.classList.add("sig-armed");

    const clearArmed = () => {
      root.classList.remove("sig-armed");
      document.querySelectorAll<HTMLElement>(PRE_HIDDEN_SELECTOR).forEach((el) => {
        el.style.removeProperty("opacity");
      });
    };

    (async () => {
      let gsap: Gsap;
      let ScrollTrigger: ScrollTriggerApi;
      try {
        const [gsapMod, stMod] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
        gsap = gsapMod.gsap;
        ScrollTrigger = stMod.ScrollTrigger;
      } catch {
        clearArmed();
        return;
      }
      if (cancelled) {
        clearArmed();
        return;
      }

      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ ignoreMobileResize: true });

      const unsubscribe = onLenis((lenis) => {
        if (lenis) lenis.on("scroll", ScrollTrigger.update);
      });
      const isRtl = document.documentElement.dir === "rtl";
      let ctx: ReturnType<Gsap["context"]> | null = null;

      const begin = () => {
        if (cancelled || ctx) return;
        window.clearTimeout(fallbackTimer);
        ctx = gsap.context(() => {
          /* --------------------------- loyalty: stamping card -------------------------- */
          const loyalty = document.querySelector<HTMLElement>("[data-sig-loyalty]");
          if (loyalty) {
            const card = loyalty.firstElementChild as HTMLElement | null;
            const stamps = Array.from(loyalty.querySelectorAll<HTMLElement>("[data-sig-stamps] span"));
            gsap.set(loyalty, {
              transformPerspective: 1200,
              rotateY: isRtl ? 26 : -26,
              rotateX: 9,
              y: 64,
              opacity: 0,
              transformOrigin: "50% 58%",
            });
            if (stamps.length) {
              gsap.set(stamps, { scale: 0.2, opacity: 0, y: -14, rotate: -24 });
            }
            const tl = gsap.timeline({
              scrollTrigger: { trigger: loyalty, start: "top 86%", once: true },
            });
            tl.to(loyalty, { rotateY: 0, rotateX: 0, y: 0, opacity: 1, duration: 1.15, ease: "power3.out" });
            if (stamps.length) {
              tl.to(
                stamps,
                { scale: 1, opacity: 1, y: 0, rotate: 0, duration: 0.5, ease: "back.out(2.6)", stagger: 0.055 },
                0.3,
              );
            }
            if (card) {
              const shimmer = document.createElement("span");
              shimmer.className = "sig-shimmer";
              shimmer.setAttribute("aria-hidden", "true");
              card.appendChild(shimmer);
              tl.fromTo(
                shimmer,
                { xPercent: -135, opacity: 0 },
                { xPercent: 135, opacity: 0.85, duration: 1.05, ease: "power2.inOut" },
                0.95,
              )
                .to(shimmer, { opacity: 0, duration: 0.3 }, 1.85)
                .call(() => shimmer.remove());
            }
          }

          /* ---------------------------- offers: ticket press --------------------------- */
          const offers = document.querySelector<HTMLElement>("[data-sig-offers]");
          if (offers) {
            const tickets = Array.from(offers.querySelectorAll<HTMLElement>("[data-sig-ticket]"));
            const seals = Array.from(offers.querySelectorAll<HTMLElement>("[data-sig-seal]"));
            if (tickets.length) {
              gsap.set(tickets, { opacity: 0, y: 58, rotateX: 12, transformPerspective: 900, transformOrigin: "50% 100%" });
              const tl = gsap.timeline({
                scrollTrigger: { trigger: offers, start: "top 86%", once: true },
              });
              tl.to(tickets, { opacity: 1, y: 0, rotateX: 0, duration: 0.9, ease: "power3.out", stagger: 0.09 });
              if (seals.length) {
                gsap.set(seals, { scale: 2.4, rotate: -34, opacity: 0, transformOrigin: "50% 50%" });
                tl.to(
                  seals,
                  { scale: 1, rotate: -12, opacity: 0.8, duration: 0.42, ease: "back.out(3.2)", stagger: 0.1 },
                  0.42,
                );
              }
            }
          }

          /* -------------------------- offers: reward medallions ------------------------ */
          const rewards = document.querySelector<HTMLElement>("[data-sig-rewards]");
          if (rewards) {
            const medallions = Array.from(rewards.querySelectorAll<HTMLElement>("[data-sig-medallion]"));
            const sparks = document.createElement("span");
            sparks.className = "sig-sparks";
            sparks.setAttribute("aria-hidden", "true");
            const TONES = ["#e3a33c", "#d6a23a", "#a8322d", "#5b6b45"];
            for (let i = 0; i < 14; i += 1) {
              const spark = document.createElement("i");
              spark.className = "sig-spark";
              spark.textContent = "★";
              spark.style.left = `${4 + Math.random() * 92}%`;
              spark.style.color = TONES[i % TONES.length];
              spark.style.fontSize = `${8 + Math.random() * 8}px`;
              sparks.appendChild(spark);
            }
            rewards.appendChild(sparks);
            const sparkEls = Array.from(sparks.children) as HTMLElement[];
            gsap.set(sparkEls, { opacity: 0, y: -34 });
            const tl = gsap.timeline({
              scrollTrigger: { trigger: rewards, start: "top 88%", once: true },
            });
            if (medallions.length) {
              tl.fromTo(
                medallions,
                { rotateY: 180, scale: 0.55, opacity: 0, transformPerspective: 700 },
                { rotateY: 0, scale: 1, opacity: 1, duration: 0.85, ease: "back.out(1.9)", stagger: 0.12 },
              );
            }
            tl.to(
              sparkEls,
              {
                opacity: 0.85,
                y: () => 80 + Math.random() * 90,
                x: () => (Math.random() - 0.5) * 60,
                rotate: () => gsap.utils.random(-120, 120),
                duration: 2.4,
                ease: "none",
                stagger: { each: 0.11, from: "random" },
              },
              0.1,
            )
              .to(sparkEls, { opacity: 0, duration: 0.7, stagger: 0.08 }, 1.9)
              .call(() => sparks.remove());
          }

          /* ----------------------------- about: oven reveal ---------------------------- */
          const about = document.querySelector<HTMLElement>("[data-sig-about]");
          if (about) {
            const img = about.querySelector<ImgLike>("img");
            const door = document.createElement("span");
            door.className = "sig-oven-door";
            door.setAttribute("aria-hidden", "true");
            const glow = document.createElement("span");
            glow.className = "sig-oven-glow";
            glow.setAttribute("aria-hidden", "true");
            const embers = document.createElement("span");
            embers.className = "sig-embers";
            embers.setAttribute("aria-hidden", "true");
            for (let i = 0; i < 18; i += 1) {
              const ember = document.createElement("i");
              ember.className = "sig-ember";
              ember.style.left = `${5 + Math.random() * 90}%`;
              embers.appendChild(ember);
            }
            about.append(door, glow, embers);

            if (img) {
              gsap.set(img, { filter: "sepia(0.42) brightness(0.68)" });
            }
            const emberEls = Array.from(embers.children) as HTMLElement[];
            gsap.set(emberEls, { opacity: 0 });

            const tl = gsap.timeline({
              scrollTrigger: { trigger: about, start: "top 82%", once: true },
            });
            tl.to(door, { yPercent: -101, duration: 1.2, ease: "expo.inOut" }, 0)
              .to(glow, { opacity: 0.9, duration: 0.25, ease: "power1.out" }, 0.5)
              .to(glow, { opacity: 0, duration: 1.1, ease: "power2.out" }, 0.85);
            if (img) {
              tl.to(img, { filter: "sepia(0) brightness(1)", duration: 1.7, ease: "power2.out" }, 0);
            }
            emberEls.forEach((ember, index) => {
              const rise = -(70 + Math.random() * 140);
              const drift = (Math.random() - 0.5) * 80;
              const delay = 0.5 + Math.random() * 0.55;
              tl.fromTo(
                ember,
                { y: 0, x: 0, scale: 0.5, opacity: 0 },
                { y: rise, x: drift, scale: 1, opacity: 0.95, duration: 0.75, ease: "power1.out" },
                delay,
              ).to(ember, { opacity: 0, y: rise - 46, duration: 0.9, ease: "power2.in" }, delay + 0.62 + (index % 3) * 0.05);
            });
            tl.call(() => {
              door.remove();
              glow.remove();
              embers.remove();
            });
          }

          /* ------------------------- contact: pin drop + route ------------------------- */
          const contact = document.querySelector<HTMLElement>("[data-sig-contact]");
          if (contact) {
            const pin = contact.querySelector<HTMLElement>("[data-sig-pin]");
            const pulse = contact.querySelector<HTMLElement>("[data-sig-pulse]");
            const route = contact.querySelector<SVGElement>("[data-sig-route]");
            const path = contact.querySelector<SVGPathElement>("[data-sig-route] path");
            const tl = gsap.timeline({
              scrollTrigger: { trigger: contact, start: "top 82%", once: true },
            });
            if (route) tl.to(route, { opacity: 1, duration: 0.3, ease: "power1.out" }, 0);
            if (pin) {
              gsap.set(pin, { y: -260, scale: 0.78, rotate: -18, opacity: 0 });
              tl.to(pin, { y: 0, scale: 1, rotate: 0, opacity: 1, duration: 1.1, ease: "bounce.out" }, 0.35);
            }
            if (pulse) {
              gsap.set(pulse, { scale: 0.35, opacity: 0 });
              tl.to(pulse, { scale: 0.55, opacity: 0.75, duration: 0.25, ease: "power1.out" }, 1.25)
                .to(pulse, { scale: 1.8, opacity: 0, duration: 0.85, ease: "power2.out" }, 1.4)
                .to(pulse, { scale: 0.55, opacity: 0.5, duration: 0.2 }, 1.95)
                .to(pulse, { scale: 2.1, opacity: 0, duration: 0.95, ease: "power2.out" }, 2.1);
            }
            if (path) {
              const length = path.getTotalLength();
              gsap.set(path, { strokeDasharray: "7 9", strokeDashoffset: length });
              tl.to(path, { strokeDashoffset: 0, duration: 1.55, ease: "power2.inOut" }, 1.2);
            }
          }
        }, document.body);

        const refresh = () => {
          ScrollTrigger.sort();
          ScrollTrigger.refresh();
        };
        document.fonts?.ready.then(refresh).catch(() => {});
        window.addEventListener("load", refresh, { signal: controller.signal });
        const settle = window.setTimeout(refresh, 520);
        controller.signal.addEventListener("abort", () => window.clearTimeout(settle));
        refresh();
      };

      const intro = document.querySelector<HTMLElement>(".site-intro");
      const introActive = intro ? getComputedStyle(intro).display !== "none" : false;
      if (introActive) {
        const onDone = () => begin();
        window.addEventListener("sba:intro-done", onDone, { once: true, signal: controller.signal });
        fallbackTimer = window.setTimeout(onDone, 6500);
      } else {
        begin();
      }

      dispose = () => {
        controller.abort();
        window.clearTimeout(fallbackTimer);
        unsubscribe();
        ctx?.revert();
        clearArmed();
        document
          .querySelectorAll<HTMLElement>(".sig-shimmer, .sig-oven-door, .sig-oven-glow, .sig-embers")
          .forEach((el) => el.remove());
      };
    })();

    return () => {
      cancelled = true;
      dispose();
      root.classList.remove("sig-armed");
    };
  }, [pathname]);

  return null;
}
