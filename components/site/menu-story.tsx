"use client";

import { useEffect } from "react";
import Link from "next/link";
import { onLenis } from "@/lib/lenis-store";
import { SafeImage } from "@/components/site/safe-image";
import { AddToCartButton } from "@/components/site/add-to-cart";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";

export type StoryDish = {
  id: string;
  slug: string;
  name: string;
  categoryName: string;
  description: string | null;
  price: number;
  image: string | null;
  isFeatured?: boolean;
};

type StoryLabels = {
  storyKicker: string;
  storyTitle: string;
  storyHint: string;
  chapter: string;
  add: string;
  details: string;
  popular: string;
};

export function MenuStory({
  dishes,
  locale,
  labels,
}: {
  dishes: StoryDish[];
  locale: string;
  labels: StoryLabels;
}) {
  useEffect(() => {
    if (!dishes.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const section = document.querySelector<HTMLElement>("[data-menu-story]");
    if (!section) return;

    let cancelled = false;
    let dispose = () => {};

    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (cancelled) return;

      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ ignoreMobileResize: true });

      const q = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = section) =>
        root.querySelector<T>(selector);
      const qa = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = section) =>
        Array.from(root.querySelectorAll<T>(selector));

      const unsubscribe = onLenis((lenis) => {
        if (lenis) lenis.on("scroll", ScrollTrigger.update);
      });

      const mm = gsap.matchMedia();

      const ctx = gsap.context(() => {
        mm.add("(min-width: 1024px)", () => {
          const cinema = q(".menu-story-cinema");
          const stage = q("[data-story-stage]");
          if (!cinema || !stage) return;

          const medias = qa("[data-story-media]", cinema);
          const copies = qa("[data-story-copy]", cinema);
          const railItems = qa("[data-story-rail-item]", cinema);
          const fill = q("[data-story-fill]", cinema);
          if (medias.length < 2 || copies.length < 2) return;

          section.classList.add("cinema-ready");

          const total = medias.length;
          const isRtl = document.documentElement.dir === "rtl";
          gsap.set(medias.slice(1), { autoAlpha: 0, scale: 1.12 });
          gsap.set(copies.slice(1), { autoAlpha: 0, y: 64, pointerEvents: "none" });
          gsap.set(copies[0], { pointerEvents: "auto" });
          gsap.set(railItems, { opacity: 0.42 });
          gsap.set(railItems[0], { opacity: 1 });
          if (fill) {
            gsap.set(fill, { scaleX: 1 / total, transformOrigin: isRtl ? "right center" : "left center" });
          }

          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: cinema,
              start: "top top",
              end: `+=${(total - 1) * 130}%`,
              scrub: 0.9,
              pin: stage,
              anticipatePin: 1,
            },
          });

          for (let index = 1; index < total; index += 1) {
            const step = 0.5 + (index - 1) * 1.2;
            tl.to(medias[index - 1], { autoAlpha: 0, scale: 1.05, duration: 0.7 }, step)
              .to(medias[index], { autoAlpha: 1, scale: 1, duration: 0.8 }, step)
              .to(copies[index - 1], { autoAlpha: 0, y: -44, duration: 0.24 }, step)
              .set(copies[index - 1], { pointerEvents: "none" }, step + 0.22)
              .set(copies[index], { pointerEvents: "auto" }, step + 0.3)
              .to(copies[index], { autoAlpha: 1, y: 0, duration: 0.55, ease: "power2.out" }, step + 0.3)
              .to(railItems[index - 1], { opacity: 0.42, duration: 0.3 }, step)
              .to(railItems[index], { opacity: 1, duration: 0.3 }, step + 0.15);
            if (fill) tl.to(fill, { scaleX: (index + 1) / total, duration: 0.6 }, step);
          }
          tl.to({}, { duration: 0.7 });

          return () => {
            section.classList.remove("cinema-ready");
            ScrollTrigger.refresh();
          };
        });

        mm.add("(max-width: 1023px)", () => {
          const items = qa("[data-story-stack-item]");
          if (!items.length) return;
          gsap.from(items, {
            y: 42,
            opacity: 0,
            duration: 0.9,
            stagger: 0.12,
            ease: "power3.out",
            scrollTrigger: { trigger: items[0], start: "top 82%", once: true },
          });
        });
      }, section);

      const refresh = () => ScrollTrigger.refresh();
      document.fonts?.ready.then(refresh).catch(() => {});
      window.addEventListener("load", refresh);

      dispose = () => {
        window.removeEventListener("load", refresh);
        unsubscribe();
        mm.revert();
        ctx.revert();
      };

      ScrollTrigger.refresh();
    })();

    return () => {
      cancelled = true;
      dispose();
    };
  }, [dishes.length]);

  if (!dishes.length) return null;

  return (
    <section data-menu-story className="menu-story relative isolate overflow-hidden bg-[#1c0f08] text-cream">
      {/* Desktop cinematic chapters */}
      <div className="menu-story-cinema">
        <div data-story-stage className="relative min-h-[100svh] overflow-hidden">
          <div aria-hidden className="absolute inset-0">
            {dishes.map((dish, index) => (
              <div
                key={dish.id}
                data-story-media
                className="absolute inset-0"
                aria-hidden={index > 0}
              >
                <SafeImage
                  src={dish.image}
                  alt=""
                  priority={index === 0}
                  sizes="100vw"
                  className="object-cover"
                />
                <div className="menu-story-shade absolute inset-0" />
              </div>
            ))}
          </div>

          <div className="container-page relative z-10 flex min-h-[100svh] flex-col py-8 sm:py-10">
            <div className="flex items-center justify-between gap-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-gold">
                {labels.storyKicker}
              </p>
              <p className="hidden items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-cream/50 sm:flex">
                {labels.storyHint}
                <span aria-hidden className="animate-floaty inline-block">↓</span>
              </p>
            </div>

            <div className="relative min-h-[26rem] flex-1">
              {dishes.map((dish, index) => (
                <article
                  key={dish.id}
                  data-story-copy
                  className="absolute inset-0 flex max-w-xl flex-col justify-center pb-24 pt-10"
                >
                  <span
                    aria-hidden
                    className="cine-outline pointer-events-none block font-display text-[clamp(4rem,8vw,7rem)] font-semibold leading-none"
                  >
                    0{index + 1}
                  </span>
                  <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.3em] text-gold">
                    {labels.chapter} 0{index + 1} — {dish.categoryName}
                  </p>
                  <h2 className="mt-3 font-display text-[clamp(2.6rem,5vw,4.4rem)] font-semibold leading-[0.98]">
                    {dish.name}
                  </h2>
                  {dish.description ? (
                    <p className="mt-4 max-w-md text-sm leading-relaxed text-cream/70">{dish.description}</p>
                  ) : null}
                  <div className="mt-4 flex items-center gap-3">
                    <p className="font-display text-2xl text-gold">{formatMoney(dish.price)}</p>
                    {dish.isFeatured ? <Badge tone="gold">{labels.popular}</Badge> : null}
                  </div>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <AddToCartButton
                      product={{ id: dish.id, name: dish.name, price: dish.price, image: dish.image }}
                      label={labels.add}
                      variant="gold"
                    />
                    <Link
                      href={`/${locale}/menu/${dish.slug}`}
                      className={buttonClass("ghost", "md", "border border-cream/30 text-cream/85 hover:bg-cream/10 hover:text-cream")}
                    >
                      {labels.details}
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            <div data-story-rail className="relative z-10 mt-6">
              <div className="relative h-px w-full bg-cream/15">
                <span
                  data-story-fill
                  className="absolute inset-y-0 start-0 block w-full origin-left bg-gold rtl:origin-right"
                />
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3 sm:gap-6">
                {dishes.map((dish, index) => (
                  <div
                    key={dish.id}
                    data-story-rail-item
                    className="flex min-w-0 items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-cream/70"
                  >
                    <span className="text-gold">0{index + 1}</span>
                    <span className="truncate">{dish.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stacked fallback — mobile and reduced motion */}
      <div className="menu-story-stack">
        <div className="container-page py-14 sm:py-16">
          <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-gold">{labels.storyKicker}</p>
          <h2 className="mt-3 max-w-xl font-display text-3xl font-semibold sm:text-4xl">
            {labels.storyTitle}
          </h2>
          <div className="mt-8 space-y-6">
            {dishes.map((dish, index) => (
              <article
                key={dish.id}
                data-story-stack-item
                className="overflow-hidden rounded-[1.75rem] border border-gold/25 bg-white/[0.04]"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <SafeImage src={dish.image} alt={dish.name} sizes="(max-width: 1024px) 100vw, 40vw" />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#1c0f08]/80 via-transparent to-transparent" />
                  <span className="cine-outline absolute start-4 top-3 font-display text-5xl font-semibold">
                    0{index + 1}
                  </span>
                  {dish.isFeatured ? (
                    <span className="absolute end-4 top-4">
                      <Badge tone="gold">{labels.popular}</Badge>
                    </span>
                  ) : null}
                </div>
                <div className="p-5 sm:p-6">
                  <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-gold">
                    {labels.chapter} 0{index + 1} — {dish.categoryName}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-semibold">{dish.name}</h3>
                  <p className="mt-2 font-display text-lg text-gold">{formatMoney(dish.price)}</p>
                  {dish.description ? (
                    <p className="mt-2 text-sm leading-relaxed text-cream/65">{dish.description}</p>
                  ) : null}
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <AddToCartButton
                      product={{ id: dish.id, name: dish.name, price: dish.price, image: dish.image }}
                      label={labels.add}
                      variant="gold"
                    />
                    <Link
                      href={`/${locale}/menu/${dish.slug}`}
                      className={buttonClass("ghost", "md", "border border-cream/30 text-cream/85 hover:bg-cream/10 hover:text-cream")}
                    >
                      {labels.details}
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
