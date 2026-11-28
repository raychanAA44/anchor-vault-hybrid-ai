/**
 * FICTIONAL sample data only — modelled on the Anchor Vault SSOT data
 * structures (unified service model, isolation groups, directed relations).
 * Every person, card, key and address below is invented for the demo.
 * Never put real credentials in this file.
 */

export type GroupId = "US" | "JP" | "ME";
export type Status = "ok" | "warn" | "err";

export interface VaultField { k: string; v: string; secret?: boolean }

export interface VaultItem {
  id: string;
  cat: "profile" | "service";
  type: "身份" | "银行卡" | "邮箱" | "手机卡" | "账号与订阅" | "服务器与节点";
  name: string;
  mask: string;
  subtitle: string;
  code: string;
  group: GroupId;
  region: string;
  status: Status;
  burn: number; // monthly USD, 0 = none
  paysWith?: string; // card item id (services)
  loginEmail?: string; // email item id (services)
  fields: VaultField[];
  apiJson?: string;
  note?: string;
}

export const GROUPS: Record<GroupId, string> = {
  US: "美区业务",
  JP: "日区节点",
  ME: "个人主力",
};

export const ITEMS: VaultItem[] = [
  {
    id: "id-ray", cat: "profile", type: "身份", name: "Ray Chen", mask: "身份 · 01",
    subtitle: "美 / 日工作常用身份", code: "ID", group: "ME", region: "US-CA", status: "ok", burn: 0,
    fields: [
      { k: "法定姓名", v: "Ray Chen" },
      { k: "账单地址", v: "5056 Marlin Way, Oxnard, CA 93035, US" },
      { k: "日区地址", v: "Shibuya-ku, Tokyo 150-0002, JP" },
      { k: "证件尾号", v: "··4821（效期 2031-08）" },
    ],
    note: "美区云商、支付与个人主力实名档案（演示数据）",
  },
  {
    id: "card-4829", cat: "profile", type: "银行卡", name: "Mercury Visa · 4829", mask: "卡 · 4829",
    subtitle: "美区商业借记卡", code: "VS", group: "US", region: "US-CA", status: "err", burn: 0,
    fields: [
      { k: "卡号", v: "4532 8810 4920 4829", secret: true },
      { k: "有效期", v: "12/26" },
      { k: "CVV", v: "842", secret: true },
      { k: "发卡行", v: "Mercury Bank · US Debit" },
      { k: "账单邮编", v: "93035" },
    ],
    note: "美区主卡——当前跨组绑了「个人主力」的 OpenAI，隔离告警中",
  },
  {
    id: "card-9910", cat: "profile", type: "银行卡", name: "Wise Master · 9910", mask: "卡 · 9910",
    subtitle: "多币种实体卡 (JPY/USD)", code: "MC", group: "JP", region: "JP-TYO", status: "ok", burn: 0,
    fields: [
      { k: "卡号", v: "5289 3014 7721 9910", secret: true },
      { k: "有效期", v: "01/28" },
      { k: "CVV", v: "319", secret: true },
      { k: "发卡行", v: "Wise Japan · Multi-Currency" },
      { k: "账单邮编", v: "150-0002" },
    ],
    note: "日区扣款专用，支持日元直接结算",
  },
  {
    id: "mail-ray", cat: "profile", type: "邮箱", name: "rayyy@demo.example", mask: "邮箱 · 01",
    subtitle: "美区与主力常用邮箱", code: "GM", group: "US", region: "US-CA", status: "ok", burn: 0,
    fields: [
      { k: "邮箱", v: "rayyy@demo.example" },
      { k: "恢复方式", v: "硬件密钥 + 离线备用码" },
    ],
    note: "高权重主力邮箱（演示域名）",
  },
  {
    id: "mail-jp", cat: "profile", type: "邮箱", name: "jinnan@demo.example", mask: "邮箱 · 02",
    subtitle: "日区专用注册邮箱", code: "OL", group: "JP", region: "JP-TYO", status: "ok", burn: 0,
    fields: [
      { k: "邮箱", v: "jinnan@demo.example" },
      { k: "恢复方式", v: "离线 TOTP 动态码" },
    ],
    note: "日区业务隔离邮箱",
  },
  {
    id: "sim-8821", cat: "profile", type: "手机卡", name: "T-Mobile eSIM · 8821", mask: "手机 · 8821",
    subtitle: "实体运营商号段（非 VoIP）", code: "SM", group: "US", region: "US-CA", status: "ok", burn: 15,
    fields: [
      { k: "号码", v: "+1 (805) 555-8821" },
      { k: "运营商", v: "T-Mobile US (eSIM)" },
      { k: "套餐", v: "$15 / 月" },
    ],
    note: "稳定接收云商与银行验证码",
  },
  {
    id: "svc-openai", cat: "service", type: "账号与订阅", name: "OpenAI · 主力账号", mask: "服务 · AI-01",
    subtitle: "ChatGPT Plus + API Tier 4", code: "OA", group: "ME", region: "US-CA", status: "err", burn: 20,
    paysWith: "card-4829", loginEmail: "mail-ray",
    fields: [
      { k: "登录邮箱", v: "rayyy@demo.example" },
      { k: "密码", v: "Op!9xK2#mV88_prod", secret: true },
      { k: "套餐", v: "ChatGPT Plus · $20 / 月" },
      { k: "下次扣款", v: "2026-12-11" },
      { k: "注册 IP", v: "104.28.19.44 (CA, US)" },
    ],
    apiJson: '{\n  "provider": "openai",\n  "base_url": "https://api.openai.com/v1",\n  "api_key": "sk-proj-DEMO9aK4mZ2x"\n}',
    note: "跨组复用了美区业务的 Mercury *4829，建议换绑同组卡",
  },
  {
    id: "svc-google", cat: "service", type: "账号与订阅", name: "Google AI Pro (5 TB)", mask: "服务 · G1-01",
    subtitle: "Google One 家庭组主号", code: "G1", group: "ME", region: "US-CA", status: "ok", burn: 20,
    paysWith: "card-4829", loginEmail: "mail-ray",
    fields: [
      { k: "登录邮箱", v: "rayyy@demo.example" },
      { k: "密码", v: "Gg#7729_Calif!Vault", secret: true },
      { k: "套餐", v: "Google AI Pro 5 TB · $19.99 / 月" },
      { k: "下次扣款", v: "2026-12-15" },
    ],
    note: "家庭组主控账号，付款资料地区已锁美国加州",
  },
  {
    id: "svc-aws", cat: "service", type: "账号与订阅", name: "AWS · us-east-1", mask: "服务 · CL-01",
    subtitle: "生产云主体 · 含 AK/SK", code: "AW", group: "US", region: "US-CA", status: "ok", burn: 78,
    paysWith: "card-4829", loginEmail: "mail-ray",
    fields: [
      { k: "登录邮箱", v: "rayyy@demo.example" },
      { k: "密码", v: "Aws$Prod9012_East!", secret: true },
      { k: "套餐", v: "按量计费 (EC2+S3) · 约 $78 / 月" },
      { k: "注册 IP", v: "104.28.19.44 (CA, US)" },
    ],
    apiJson: '{\n  "region": "us-east-1",\n  "access_key_id": "AKIADEMOFODNN7EXAMPLE",\n  "secret_access_key": "demoSecret/bPxRfiCYEXAMPLE"\n}',
    note: "主力生产云账号，已绑实体手机号与硬件密钥",
  },
  {
    id: "svc-oracle", cat: "service", type: "账号与订阅", name: "Oracle Cloud · Tokyo", mask: "服务 · CL-02",
    subtitle: "ap-tokyo-1 · 申诉跟进中", code: "OC", group: "JP", region: "JP-TYO", status: "warn", burn: 18,
    paysWith: "card-9910", loginEmail: "mail-jp",
    fields: [
      { k: "登录邮箱", v: "jinnan@demo.example" },
      { k: "密码", v: "Orc!Tokyo_Arm882", secret: true },
      { k: "套餐", v: "Pay As You Go · $18 / 月" },
      { k: "注册 IP", v: "103.144.22.19 (Tokyo, JP)" },
    ],
    note: "扣款验证后触发地区风控，申诉单 #OC-9941 跟进中",
  },
  {
    id: "svc-cf", cat: "service", type: "账号与订阅", name: "Cloudflare · Prod", mask: "服务 · CL-03",
    subtitle: "6 个域名 DNS + Workers（未绑卡）", code: "CF", group: "US", region: "US-CA", status: "ok", burn: 0,
    loginEmail: "mail-ray",
    fields: [
      { k: "登录邮箱", v: "rayyy@demo.example" },
      { k: "密码", v: "Cf!Workers_2026#9", secret: true },
      { k: "套餐", v: "Free 免费层 · $0 / 月" },
    ],
    apiJson: '{\n  "account_id": "8a91c02b771e",\n  "api_token": "cf_tok_DEMO91a82e0b"\n}',
    note: "纯邮箱 + TOTP 注册，无需绑卡",
  },
  {
    id: "node-jp", cat: "service", type: "服务器与节点", name: "东京家宽出口 · JP-02", mask: "节点 · JP-01",
    subtitle: "103.144.22.19:10808 · SOCKS5", code: "PX", group: "JP", region: "JP-TYO", status: "warn", burn: 25,
    fields: [
      { k: "地址", v: "socks5://jp_res_02:••••@103.144.22.19:10808" },
      { k: "协议", v: "SOCKS5 / TLS" },
      { k: "到期", v: "11 天后 · 续费 $25/月" },
    ],
    note: "专供日区节点与 Oracle 申诉环境，严禁跨组混用",
  },
];

export const itemById = (items: VaultItem[], id?: string) => items.find((i) => i.id === id);
export const cards = (items: VaultItem[]) => items.filter((i) => i.type === "银行卡");
export const emails = (items: VaultItem[]) => items.filter((i) => i.type === "邮箱");
export const services = (items: VaultItem[]) => items.filter((i) => i.cat === "service");
export const servicesPaidBy = (items: VaultItem[], cardId: string) => services(items).filter((s) => s.paysWith === cardId);
export const servicesUsingEmail = (items: VaultItem[], emailId: string) => services(items).filter((s) => s.loginEmail === emailId);

/* ---------------- Registration desk ---------------- */

export interface PlatformPreset {
  name: string;
  type: string;
  region: GroupId;
  policy: string;
}

export const PLATFORMS: PlatformPreset[] = [
  { name: "Oracle Cloud", type: "云服务", region: "JP", policy: "强风控：需实体信用卡/商业借记卡，避免预付卡与 VoIP；注册 IP 地区须与账单地址一致。" },
  { name: "OpenAI", type: "AI 服务", region: "US", policy: "区分 Plus 消费订阅与 API 预付费组织；建议纯净住宅 IP，避免多账号共用同一扣款卡。" },
  { name: "Google One", type: "订阅服务", region: "US", policy: "付款资料地区跟随首次支付地区锁定，跨区消费可能导致商店区域切换。" },
  { name: "AWS", type: "云服务", region: "US", policy: "建议绑定实体运营商手机号接收验证，并尽快配置硬件密钥。" },
  { name: "Stripe", type: "金融支付", region: "US", policy: "严禁频繁跨国切换登录 IP；银行卡发行国与账单州需一致。" },
  { name: "Cloudflare", type: "云服务", region: "US", policy: "支持纯邮箱 + TOTP 注册，无需强制绑卡即可使用免费层。" },
  { name: "Claude", type: "AI 服务", region: "US", policy: "对非支持地区 IP 与虚拟手机号拦截严格，建议配合纯净出口与实体 eSIM。" },
];

export interface CollisionReport {
  platformAccounts: number;
  cardLoad: number;
  emailLoad: number;
  warnings: string[];
}

/** Collision counts are computed from the live item store — never hard-coded. */
export function checkCollision(items: VaultItem[], platform: PlatformPreset, emailId: string, cardId: string): CollisionReport {
  const email = itemById(items, emailId);
  const card = itemById(items, cardId);
  const platformAccounts = services(items).filter((s) => s.name.startsWith(platform.name.split(" ")[0])).length;
  const warnings: string[] = [];
  if (platformAccounts > 0) warnings.push(`该平台已有 ${platformAccounts} 个账号在册，同平台多开需谨慎`);
  if (card && servicesPaidBy(items, cardId).length >= 3) warnings.push(`卡 ${card.name} 已为 ${servicesPaidBy(items, cardId).length} 个服务扣款，接近平台「一卡多号」风控线`);
  if (email && servicesUsingEmail(items, emailId).length >= 3) warnings.push(`邮箱 ${email.name} 已注册 ${servicesUsingEmail(items, emailId).length} 个服务，权重过高`);
  if (card && card.group !== platform.region) warnings.push(`隔离冲突：所选卡属于「${GROUPS[card.group]}」，平台建议地区为「${GROUPS[platform.region]}」，跨组串用正是总览里标红的那类问题`);
  if (email && email.group !== platform.region && email.group !== "ME") warnings.push(`邮箱属于「${GROUPS[email.group]}」，与平台地区「${GROUPS[platform.region]}」不一致`);
  return {
    platformAccounts,
    cardLoad: card ? servicesPaidBy(items, cardId).length : 0,
    emailLoad: email ? servicesUsingEmail(items, emailId).length : 0,
    warnings,
  };
}

export const SAMPLE_POLICY_TEXT = `Demo Platform Terms of Service (fictional sample, abridged for the demo).
Section 4.2: Demo Platform may suspend accounts that register more than three
accounts per payment instrument. Section 7.1: API keys issued to a workspace
must be rotated every 90 days. Section 9.4: Users must provide a billing
postal code that matches the issuing bank's records. Section 11.2: In case of
a policy dispute, users may appeal in writing within 30 days of suspension.
`.repeat(6);
