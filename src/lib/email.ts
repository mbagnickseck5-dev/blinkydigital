// Emails transactionnels via Resend (https://resend.com). Remplaçable par tout service HTTP.
import "server-only";
import { config } from "@/lib/config";
import { PRODUCT } from "@/lib/catalog";

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export function downloadEmail(name: string, link: string, validDays: number, maxDownloads: number) {
  const first = escapeHtml(name.split(" ")[0] || name);
  const subject = `Votre ebook ${PRODUCT.name} est prêt`;
  const html = `<!doctype html><html lang="fr"><body style="margin:0;background:#f4f5fb;font-family:Arial,Helvetica,sans-serif;color:#111C38">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td style="background:#111C38;padding:28px 32px;color:#ffffff">
<div style="font-size:12px;letter-spacing:2px;color:#69F0CE;font-weight:bold">BLINKY ACADEMY</div>
<div style="font-size:24px;font-weight:bold;margin-top:8px">${PRODUCT.name}</div></td></tr>
<tr><td style="padding:32px">
<p style="font-size:16px;margin:0 0 16px">Bonjour ${first},</p>
<p style="font-size:16px;line-height:1.6;margin:0 0 24px">Merci pour votre achat. Votre paiement est confirmé : voici votre lien personnel pour télécharger le guide (PDF, ${PRODUCT.pages} pages).</p>
<p style="text-align:center;margin:0 0 24px"><a href="${link}" style="display:inline-block;background:#6650DB;color:#ffffff;text-decoration:none;font-weight:bold;padding:14px 28px;border-radius:10px;font-size:16px">Télécharger mon ebook</a></p>
<p style="font-size:13px;line-height:1.6;color:#5a6180;margin:0 0 8px">Ce lien est valable ${validDays} jours et ${maxDownloads} téléchargements. Enregistrez le PDF sur votre téléphone ou votre ordinateur.</p>
<p style="font-size:13px;line-height:1.6;color:#5a6180;margin:0">Le lien ne fonctionne pas ? Copiez cette adresse dans votre navigateur :<br><span style="word-break:break-all;color:#6650DB">${link}</span></p>
</td></tr>
<tr><td style="padding:20px 32px;background:#f4f5fb;font-size:12px;color:#5a6180">${PRODUCT.brand} — ${PRODUCT.slogan}<br>Ce lien est personnel : merci de ne pas le partager.</td></tr>
</table></td></tr></table></body></html>`;
  const text = `Bonjour ${name},\n\nMerci pour votre achat. Votre paiement est confirmé.\nTéléchargez votre ebook ${PRODUCT.name} ici : ${link}\n\nLien valable ${validDays} jours et ${maxDownloads} téléchargements.\n\n${PRODUCT.brand} — ${PRODUCT.slogan}`;
  return { subject, html, text };
}

export async function sendEmail(to: string, msg: { subject: string; html: string; text: string }): Promise<void> {
  if (!config.email.resendApiKey) {
    throw new Error("RESEND_API_KEY manquante : email non envoyé.");
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${config.email.resendApiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: config.email.from,
      to: [to],
      reply_to: config.email.replyTo,
      subject: msg.subject,
      html: msg.html,
      text: msg.text,
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status} : ${(await res.text()).slice(0, 300)}`);
}
