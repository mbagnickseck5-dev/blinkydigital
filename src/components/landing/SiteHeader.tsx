import Image from "next/image";
import Link from "next/link";

export function SiteHeader({ cta = true, ctaHref = "/#commander", nav = true }: { cta?: boolean; ctaHref?: string; nav?: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-navy-950/80 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Blinky Academy — accueil">
          <Image src="/logo-blinky-academy.webp" alt="" width={36} height={36} className="rounded-full" priority />
          <span className="hidden font-display text-sm font-bold tracking-wide min-[380px]:inline">
            BLINKY <span className="text-mint">ACADEMY</span>
          </span>
        </Link>
        {nav && (
          <nav className="hidden items-center gap-7 text-sm text-white/70 md:flex">
            <Link href="/#exemples" className="hover:text-white">Avant / après</Link>
            <Link href="/#programme" className="hover:text-white">Programme</Link>
            <Link href="/#faq" className="hover:text-white">FAQ</Link>
          </nav>
        )}
        {cta && (
          <Link href={ctaHref} className="rounded-xl bg-violet px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-violet/30 transition hover:bg-violet-400">
            Obtenir mon guide
          </Link>
        )}
      </div>
    </header>
  );
}
