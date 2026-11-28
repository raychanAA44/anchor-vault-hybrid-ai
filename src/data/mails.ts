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
    body: "演示邮件：ChatGPT Plus 月度订阅扣款成功，付款方式 Mercury Visa ····4829，下次扣款 2026-12-11。",
  },
  {
    id: "m-2", box: "mail-ray", from: "AWS Notifications (demo)", subject: "Verify your email address to finish signing up",
    time: "11-25 22:40", kind: "verify", platform: "AWS",
    body: "演示邮件：请在 24 小时内点击验证链接完成 AWS 账号注册；若非本人操作请忽略。",
  },
  {
    id: "m-3", box: "mail-ray", from: "Google (demo)", subject: "Security alert: new sign-in on Windows",
    time: "11-25 08:03", kind: "security", platform: "Google One",
    body: "演示邮件：你的 Google 账号在一台新的 Windows 设备上登录，地点 US-CA；如非本人请立即检查账号活动。",
  },
  {
    id: "m-4", box: "mail-ray", from: "Cloudflare (demo)", subject: "Workers usage report — November",
    time: "11-24 17:26", kind: "notice", platform: "Cloudflare",
    body: "演示邮件：本月 Workers 请求量 1.2M，仍在免费层额度内，无需绑卡。",
  },
  {
    id: "m-5", box: "mail-jp", from: "Oracle Cloud (demo)", subject: "Your tenancy is under review — action required",
    time: "11-26 13:55", kind: "security", platform: "Oracle Cloud",
    body: "演示邮件：你的租户因扣款验证信息不一致进入复核，请按申诉单 #OC-9941 补充账单证明。",
  },
  {
    id: "m-6", box: "mail-jp", from: "Wise (demo)", subject: "Your JPY balance statement is ready",
    time: "11-23 10:18", kind: "bill",
    body: "演示邮件：日元账户 11 月对账单已生成，关联卡 Wise Master ····9910。",
  },
];
