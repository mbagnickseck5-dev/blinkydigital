import Image from "next/image";

export function BookMockup({ className = "" }: { className?: string }) {
  return (
    <div className={`book-scene relative ${className}`}>
      <div aria-hidden className="absolute -inset-10 rounded-full bg-violet/30 blur-3xl" />
      <div aria-hidden className="absolute -bottom-6 left-1/2 h-10 w-3/4 -translate-x-1/2 rounded-full bg-black/60 blur-2xl" />
      <div className="book">
        <div className="book-back" />
        <div className="book-pages" />
        <div className="book-cover">
          <Image
            src="/couverture.webp"
            alt="Couverture de l'ebook DIGITAL CASH 2027 — Blinky Academy"
            width={1389}
            height={2000}
            priority
            sizes="(max-width: 768px) 60vw, 360px"
            className="h-auto w-full"
          />
        </div>
      </div>
    </div>
  );
}
