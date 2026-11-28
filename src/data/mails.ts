/**
 * FICTIONAL sample mail for the Mail Hub view (v4.4 alignment, Stage 2).
 * Every sender, subject and platform below is invented for the demo.
 */

export interface MailMsg {
  id: string;
  /** email item id this message belongs to */
  box: string;
  from: string;
  subject: string;
  time: string;
  kind: "verify" | "bill" | "security" | "notice";
  /** platform preset name this mail relates to, when it can seed a registration */
  platform?: string;
  body: string;
}

export const MAILS: MailMsg[] = [
  {
    id: "m-1", box: "mail-ray", from: "OpenAI (demo)", subject: "Your receipt from OpenAI — ChatGPT Plus",
    time: "11-26 09:12", kind: "bill", platform: "OpenAI",
    body: "Demo mail: ChatGPT Plus monthly charge succeeded on Mercury Visa ····4829; next charge 2026-12-11.",
  },
  {
    id: "m-2", box: "mail-ray", from: "AWS Notifications (demo)", subject: "Verify your email address to finish signing up",
    time: "11-25 22:40", kind: "verify", platform: "AWS",
    body: "Demo mail: click the verification link within 24 hours to finish your AWS sign-up; ignore if this was not you.",
  },
  {
    id: "m-3", box: "mail-ray", from: "Google (demo)", subject: "Security alert: new sign-in on Windows",
    time: "11-25 08:03", kind: "security", platform: "Google One",
    body: "Demo mail: your Google account was signed in on a new Windows device in US-CA; if this was not you, review account activity now.",
  },
  {
    id: "m-4", box: "mail-ray", from: "Cloudflare (demo)", subject: "Workers usage report — November",
    time: "11-24 17:26", kind: "notice", platform: "Cloudflare",
    body: "Demo mail: Workers usage this month is 1.2M requests, still within the free tier; no card required.",
  },
  {
    id: "m-5", box: "mail-jp", from: "Oracle Cloud (demo)", subject: "Action required: billing verification for your tenancy",
    time: "11-26 13:55", kind: "security", platform: "Oracle Cloud",
    body: "Demo mail: your tenancy needs a billing statement to complete verification, ticket #OC-9941.",
  },
  {
    id: "m-6", box: "mail-jp", from: "Wise (demo)", subject: "Your JPY balance statement is ready",
    time: "11-23 10:18", kind: "bill",
    body: "Demo mail: your November JPY statement is ready; linked card Wise Master ····9910.",
  },
];
