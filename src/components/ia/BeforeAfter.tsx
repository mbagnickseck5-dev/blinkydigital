"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";

/** Comparateur avant / après : on fait glisser la poignée (doigt, souris ou clavier). */
export function BeforeAfter({
  before,
  after,
  alt,
  priority = false,
  className = "aspect-square",
  sizes = "(min-width: 768px) 480px, 92vw",
}: {
  before: string;
  after: string;
  alt: string;
  priority?: boolean;
  className?: string;
  sizes?: string;
}) {
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const move = useCallback((clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  }, []);

  return (
    <div
      ref={box}
      className={`relative w-full touch-pan-y ${className} select-none overflow-hidden rounded-3xl bg-white/5`}
      onPointerDown={(e) => {
        dragging.current = true;
        (e.target as Element).setPointerCapture?.(e.pointerId);
        move(e.clientX);
      }}
      onPointerMove={(e) => dragging.current && move(e.clientX)}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
    >
      <Image src={after} alt={`${alt}, après`} fill priority={priority} sizes={sizes} className="object-cover" draggable={false} />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <Image src={before} alt={`${alt}, avant`} fill priority={priority} sizes={sizes} className="object-cover" draggable={false} />
      </div>
      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-navy-950/85 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">Avant</span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-mint px-3 py-1 text-xs font-bold uppercase tracking-wider text-navy">Après</span>
      <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.5)]" style={{ left: `${pos}%` }} />
      <button
        type="button"
        role="slider"
        aria-label="Comparer avant et après"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setPos((p) => Math.max(0, p - 5));
          if (e.key === "ArrowRight") setPos((p) => Math.min(100, p + 5));
        }}
        className="absolute top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center rounded-full bg-white text-navy shadow-xl outline-none ring-mint focus-visible:ring-4"
        style={{ left: `${pos}%` }}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="m9 6-6 6 6 6M15 6l6 6-6 6" />
        </svg>
      </button>
    </div>
  );
}
