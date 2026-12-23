import type { EmailAdapter } from "payload";

// El envío se activa solo si están definidas estas variables de entorno
export const emailConfigured = () =>
  Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM && process.env.NEXT_PUBLIC_SITE_URL);

export const resendAdapter: EmailAdapter = () => ({
  name: "resend",
  defaultFromAddress: process.env.EMAIL_FROM ?? "",
  defaultFromName: "Raíz",
  sendEmail: async (message) => {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `Raíz <${process.env.EMAIL_FROM}>`,
        to: message.to,
        subject: message.subject,
        html: message.html,
      }),
    });
    if (!response.ok) throw new Error(`No se pudo enviar el email (${response.status}).`);
    return response.json();
  },
});
