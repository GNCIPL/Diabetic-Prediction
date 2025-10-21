import nodemailer from 'nodemailer';

export type MailerConfig = {
  host: string;
  port: number;
  secure: boolean;
  user?: string;
  pass?: string;
  from: string;
};

export function createTransport(config: MailerConfig) {
  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: config.user && config.pass ? { user: config.user, pass: config.pass } : undefined,
  });

  async function sendMail(options: { to: string; subject: string; html: string }) {
    const info = await transporter.sendMail({ from: config.from, ...options });
    return info.messageId;
  }

  return { sendMail };
}
