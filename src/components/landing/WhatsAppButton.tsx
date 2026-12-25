export const NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "221771040233";
const TEXT = "Bonjour, j'ai une question sur le guide « L'IA du commerçant ».";

/** Bouton flottant WhatsApp pour les questions avant achat. */
export function WhatsAppButton({ text = TEXT }: { text?: string }) {
  if (!NUMBER) return null;
  return (
    <a
      href={`https://wa.me/${NUMBER}?text=${encodeURIComponent(text)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Poser une question sur WhatsApp"
      className="fixed bottom-28 right-4 z-40 grid h-12 w-12 md:h-14 md:w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/40 transition hover:scale-105 md:bottom-6 md:right-6"
    >
      <svg viewBox="0 0 32 32" className="h-7 w-7" fill="currentColor" aria-hidden>
        <path d="M16.04 3C9.4 3 4 8.36 4 14.96c0 2.1.56 4.16 1.62 5.97L4 29l8.3-1.58a12.1 12.1 0 0 0 3.74.6C22.67 28.02 28 22.66 28 16.06 28 9.46 22.67 3 16.04 3Zm0 22.86c-1.2 0-2.38-.2-3.5-.6l-.6-.22-4.92.94.95-4.76-.24-.62a9.8 9.8 0 0 1-1.5-5.21c0-5.4 4.4-9.8 9.81-9.8 5.4 0 9.8 4.53 9.8 9.93 0 5.4-4.4 10.34-9.8 10.34Zm5.37-7.33c-.3-.15-1.74-.86-2.01-.95-.27-.1-.47-.15-.66.15-.2.29-.76.95-.93 1.14-.17.2-.34.22-.64.07-.3-.15-1.24-.46-2.37-1.46a8.9 8.9 0 0 1-1.64-2.03c-.17-.3-.02-.45.13-.6.13-.13.3-.34.44-.51.15-.17.2-.3.3-.49.1-.2.05-.37-.03-.52-.07-.15-.66-1.6-.91-2.18-.24-.57-.48-.5-.66-.5h-.56c-.2 0-.52.07-.79.37-.27.29-1.03 1-1.03 2.45s1.06 2.84 1.2 3.04c.15.2 2.08 3.17 5.04 4.45.7.3 1.25.48 1.68.62.7.22 1.35.19 1.86.12.57-.09 1.74-.71 1.99-1.4.24-.68.24-1.27.17-1.39-.07-.12-.27-.2-.57-.34Z" />
      </svg>
    </a>
  );
}
