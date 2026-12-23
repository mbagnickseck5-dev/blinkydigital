"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/Icon";

type Page = { slug: string; title: string; caption: string };

export function Gallery({ pages }: { pages: Page[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const move = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + pages.length) % pages.length)), [pages.length]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close, move]);

  return (
    <>
      <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {pages.map((p, i) => (
          <button
            key={p.slug}
            type="button"
            onClick={() => setOpen(i)}
            className="group w-[68%] shrink-0 snap-center text-left sm:w-auto"
            aria-label={`Agrandir : ${p.title}`}
          >
            <div className="relative overflow-hidden rounded-xl border border-white/10 bg-white shadow-xl shadow-black/40 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-violet/30">
              <Image src={`/apercu/${p.slug}-mini.webp`} alt={`Page de l'ebook : ${p.title}`} width={306} height={440} className="h-auto w-full" />
              <span className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-navy/80 text-mint opacity-90 transition group-hover:scale-110">
                <Icon name="zoom" className="h-4.5 w-4.5" />
              </span>
            </div>
            <p className="mt-3 font-display font-semibold">{p.title}</p>
            <p className="text-sm text-white/55">{p.caption}</p>
          </button>
        ))}
      </div>

      {open !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={pages[open].title}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-navy-950/95 p-3 backdrop-blur"
          onClick={close}
        >
          <button className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white" onClick={close} aria-label="Fermer">
            <Icon name="x" />
          </button>
          <button
            className="absolute left-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white sm:left-6"
            onClick={(e) => {
              e.stopPropagation();
              move(-1);
            }}
            aria-label="Page précédente"
          >
            <Icon name="chevronLeft" />
          </button>
          <figure className="max-h-full" onClick={(e) => e.stopPropagation()}>
            <Image
              src={`/apercu/${pages[open].slug}.webp`}
              alt={`Page de l'ebook : ${pages[open].title}`}
              width={764}
              height={1100}
              className="mx-auto h-auto max-h-[82vh] w-auto rounded-lg shadow-2xl"
              priority
            />
            <figcaption className="mt-3 text-center text-sm text-white/70">
              {pages[open].title} · {open + 1}/{pages.length}
            </figcaption>
          </figure>
          <button
            className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white sm:right-6"
            onClick={(e) => {
              e.stopPropagation();
              move(1);
            }}
            aria-label="Page suivante"
          >
            <Icon name="chevronRight" />
          </button>
        </div>
      )}
    </>
  );
}
