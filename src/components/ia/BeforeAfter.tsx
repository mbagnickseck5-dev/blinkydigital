"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

/**
 * Comparateur avant / après.
 * La position est appliquée directement au style (variable CSS --pos) à chaque image d'écran, sans re-rendu React,
 * pour suivre le doigt sans à-coups. Avec `handleOnly`, seule la poignée se glisse : le reste de l'image laisse
 * défiler le carrousel qui la contient.
 */
export function BeforeAfter({
  before,
  after,
  alt,
  priority = false,
  className = "aspect-square",
  sizes = "(min-width: 768px) 480px, 92vw",
  handleOnly = false,
  hint = false,
}: {
  before: string;
  after: string;
  alt: string;
  priority?: boolean;
  className?: string;
  sizes?: string;
  handleOnly?: boolean;
  /** Petit aller-retour automatique de la poignée quand le comparateur apparaît, pour montrer qu'il se glisse. */
  hint?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const pos = useRef(50);
  const frame = useRef(0);
  const touched = useRef(false);

  const apply = (p: number) => {
    pos.current = Math.min(100, Math.max(0, p));
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      box.current?.style.setProperty("--pos", `${pos.current}%`);
      handle.current?.setAttribute("aria-valuenow", String(Math.round(pos.current)));
    });
  };

  useEffect(() => {
    if (!hint || !box.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = box.current;
    let anim: Animation | undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || touched.current) return;
        io.disconnect();
        anim = el.animate([{ "--pos": "50%" }, { "--pos": "22%" }, { "--pos": "72%" }, { "--pos": "50%" }] as Keyframe[], {
          duration: 1800,
          delay: 500,
          easing: "ease-in-out",
        });
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      anim?.cancel();
    };
  }, [hint]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const start = (e: React.PointerEvent) => {
    touched.current = true;
    box.current?.getAnimations().forEach((a) => a.cancel());
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    move(e);
  };
  const move = (e: React.PointerEvent) => {
    if (!(e.currentTarget as Element).hasPointerCapture?.(e.pointerId) && e.type !== "pointerdown") return;
    const r = box.current?.getBoundingClientRect();
    if (r) apply(((e.clientX - r.left) / r.width) * 100);
  };
  const drag = { onPointerDown: start, onPointerMove: move };

  return (
    <div
      ref={box}
      style={{ "--pos": "50%" } as React.CSSProperties}
      className={`relative w-full select-none overflow-hidden rounded-3xl bg-white/5 [contain:layout_paint] ${handleOnly ? "" : "touch-pan-y"} ${className}`}
      {...(handleOnly ? {} : drag)}
    >
      <Image src={after} alt={`${alt}, après`} fill priority={priority} sizes={sizes} className="pointer-events-none object-cover" draggable={false} />
      <div className="pointer-events-none absolute inset-0 [clip-path:inset(0_calc(100%-var(--pos))_0_0)]">
        <Image src={before} alt={`${alt}, avant`} fill priority={priority} sizes={sizes} className="object-cover" draggable={false} />
      </div>
      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-ink/80 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">Avant</span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-flame px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">Après</span>
      <div className="pointer-events-none absolute inset-y-0 left-[var(--pos)] w-0.5 -translate-x-1/2 bg-white shadow-[0_0_12px_rgba(0,0,0,0.45)]" />
      <button
        ref={handle}
        type="button"
        role="slider"
        aria-label="Comparer avant et après"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={50}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") apply(pos.current - 5);
          if (e.key === "ArrowRight") apply(pos.current + 5);
        }}
        {...(handleOnly ? drag : {})}
        className="absolute left-[var(--pos)] top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize touch-none place-items-center rounded-full bg-white text-ink shadow-xl outline-none ring-flame focus-visible:ring-4"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="m9 6-6 6 6 6M15 6l6 6-6 6" />
        </svg>
      </button>
    </div>
  );
}
