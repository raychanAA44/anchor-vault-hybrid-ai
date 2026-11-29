/**
 * FICTIONAL sample data only — modelled on the Anchor Vault SSOT data
 * structures (unified service model, isolation groups, directed relations).
 * Every person, card, key and address below is invented for the demo.
 * Never put real credentials in this file.
 */

export type GroupId = "US" | "JP" | "ME";

/** A user-defined ownership group (SSOT: custom groups are freely created,
 *  renamed, reordered and deleted; each carries its own consistency-check
 *  switch). The three below are only the seeded defaults. */
export interface GroupDef { id: string; name: string; check: boolean }
export const DEFAULT_GROUPS: GroupDef[] = [
  { id: "US", name: "US Business", check: true },
  { id: "JP", name: "Japan Business", check: true },
  { id: "ME", name: "Personal Core", check: true },
];

export interface PayCardRef { id: string; role: "primary" | "backup" }
export interface ApiSet { name: string; body: string }
export type Status = "ok" | "warn" | "err";

export interface VaultField { k: string; v: string; secret?: boolean }

export interface VaultItem {
  id: string;
  cat: "profile" | "service";
  type: "Identity" | "Bank Card" | "Email" | "SIM Card" | "Accounts" | "Cloud Server";
  name: string;
  mask: string;
  subtitle: string;
  code: string;
  group: string; // a GroupDef id (user-defined groups allowed)
  region: string;
  status: Status;
  burn: number; // monthly USD, 0 = none
  paysWith?: string; // legacy mirror: primary card id (kept in sync with payCards)
  loginEmail?: string; // legacy mirror: first login email id
  payCards?: PayCardRef[]; // many-to-many: bound cards with primary/backup roles
  loginEmails?: string[]; // many-to-many: bound mailboxes
  phoneIds?: string[]; // many-to-many: bound SIM items
  apiSets?: ApiSet[]; // multiple API credential sets per service
  fields: VaultField[];
  apiJson?: string;
  note?: string;
}

export const GROUPS: Record<GroupId, string> = {
  US: "US Business",
  JP: "Japan Business",
  ME: "Personal Core",
};

export const ITEMS: VaultItem[] = [
  {
    id: "id-ray", cat: "profile", type: "Identity", name: "Ray Chen", mask: "Identity · 01",
    subtitle: "Primary identity for US / JP work", code: "ID", group: "ME", region: "US-CA", status: "ok", burn: 0,
    fields: [
      { k: "Legal Name", v: "Ray Chen" },
      { k: "Billing Address", v: "5056 Marlin Way, Oxnard, CA 93035, US" },
      { k: "Japan Address", v: "Shibuya-ku, Tokyo 150-0002, JP" },
      { k: "ID Last Digits", v: "··4821 (expires 2031-08)" },
    ],
    note: "Verified identity profile for US cloud, payments and personal accounts (demo data)",
  },
  {
    id: "card-4829", cat: "profile", type: "Bank Card", name: "Mercury Visa · 4829", mask: "Card · 4829",
    subtitle: "US business debit card", code: "VS", group: "US", region: "US-CA", status: "err", burn: 0,
    fields: [
      { k: "Card Number", v: "4532 8810 4920 4829", secret: true },
      { k: "Expiry", v: "12/26" },
      { k: "CVV", v: "842", secret: true },
      { k: "Issuer", v: "Mercury Bank · US Debit" },
      { k: "Billing ZIP", v: "93035" },
    ],
    note: "Primary US card — currently paying for the Personal Core group's OpenAI; ownership group mismatch, flagged",
  },
  {
    id: "card-9910", cat: "profile", type: "Bank Card", name: "Wise Master · 9910", mask: "Card · 9910",
    subtitle: "Multi-currency physical card (JPY/USD)", code: "MC", group: "JP", region: "JP-TYO", status: "ok", burn: 0,
    fields: [
      { k: "Card Number", v: "5289 3014 7721 9910", secret: true },
      { k: "Expiry", v: "01/28" },
      { k: "CVV", v: "319", secret: true },
      { k: "Issuer", v: "Wise Japan · Multi-Currency" },
      { k: "Billing ZIP", v: "150-0002" },
    ],
    note: "Japan billing only, settles in JPY directly",
  },
  {
    id: "mail-ray", cat: "profile", type: "Email", name: "rayyy@demo.example", mask: "Email · 01",
    subtitle: "Primary mailbox for US services", code: "GM", group: "US", region: "US-CA", status: "ok", burn: 0,
    fields: [
      { k: "Email", v: "rayyy@demo.example" },
      { k: "Recovery", v: "Hardware key + offline backup codes" },
    ],
    note: "High-value primary mailbox (demo domain)",
  },
  {
    id: "mail-jp", cat: "profile", type: "Email", name: "jinnan@demo.example", mask: "Email · 02",
    subtitle: "Japan-only registration mailbox", code: "OL", group: "JP", region: "JP-TYO", status: "ok", burn: 0,
    fields: [
      { k: "Email", v: "jinnan@demo.example" },
      { k: "Recovery", v: "Offline TOTP codes" },
    ],
    note: "Japan-business mailbox",
  },
  {
    id: "sim-8821", cat: "profile", type: "SIM Card", name: "T-Mobile eSIM · 8821", mask: "SIM · 8821",
    subtitle: "Personal verified mobile number", code: "SM", group: "US", region: "US-CA", status: "ok", burn: 15,
    fields: [
      { k: "Number", v: "+1 (805) 555-8821" },
      { k: "Carrier", v: "T-Mobile US (eSIM)" },
      { k: "Plan", v: "$15 / mo" },
    ],
    note: "Receives notification texts from banks and cloud services",
  },
  {
    id: "svc-openai", cat: "service", type: "Accounts", name: "OpenAI · Primary Account", mask: "Service · AI-01",
    subtitle: "ChatGPT Plus + API Tier 4", code: "OA", group: "ME", region: "US-CA", status: "err", burn: 20,
    paysWith: "card-4829", loginEmail: "mail-ray",
    fields: [
      { k: "Login Email", v: "rayyy@demo.example" },
      { k: "Password", v: "Op!9xK2#mV88_prod", secret: true },
      { k: "Plan", v: "ChatGPT Plus · $20 / mo" },
      { k: "Next Charge", v: "2026-12-11" },
    ],
    apiJson: '{\n  "provider": "openai",\n  "base_url": "https://api.openai.com/v1",\n  "api_key": "sk-proj-DEMO9aK4mZ2x"\n}',
    apiSets: [
      { name: "Production", body: '{\n  "provider": "openai",\n  "base_url": "https://api.openai.com/v1",\n  "api_key": "sk-proj-DEMO9aK4mZ2x"\n}' },
      { name: "Dev sandbox", body: '{\n  "provider": "openai",\n  "base_url": "https://api.openai.com/v1",\n  "api_key": "sk-proj-DEMOdev00sandbox"\n}' },
    ],
    note: "The paying card's ownership group differs from the account's group — rebind to a same-group card",
  },
  {
    id: "svc-google", cat: "service", type: "Accounts", name: "Google AI Pro (5 TB)", mask: "Service · G1-01",
    subtitle: "Google One family organiser", code: "G1", group: "ME", region: "US-CA", status: "ok", burn: 20,
    paysWith: "card-4829", loginEmail: "mail-ray",
    fields: [
      { k: "Login Email", v: "rayyy@demo.example" },
      { k: "Password", v: "Gg#7729_Calif!Vault", secret: true },
      { k: "Plan", v: "Google AI Pro 5 TB · $19.99 / mo" },
      { k: "Next Charge", v: "2026-12-15" },
    ],
    note: "Family organiser account; payment profile region locked to California, US",
  },
  {
    id: "svc-aws", cat: "service", type: "Accounts", name: "AWS · us-east-1", mask: "Service · CL-01",
    subtitle: "Production cloud account · AK/SK inside", code: "AW", group: "US", region: "US-CA", status: "ok", burn: 78,
    paysWith: "card-4829", loginEmail: "mail-ray",
    payCards: [{ id: "card-4829", role: "primary" }, { id: "card-9910", role: "backup" }],
    loginEmails: ["mail-ray"], phoneIds: ["sim-8821"],
    fields: [
      { k: "Login Email", v: "rayyy@demo.example" },
      { k: "Password", v: "Aws$Prod9012_East!", secret: true },
      { k: "Plan", v: "Pay as you go (EC2+S3) · ~$78 / mo" },
      { k: "TOTP Secret", v: "JBSWY3DPEHPK3PXP", secret: true },
    ],
    apiJson: '{\n  "region": "us-east-1",\n  "access_key_id": "AKIADEMOFODNN7EXAMPLE",\n  "secret_access_key": "demoSecret/bPxRfiCYEXAMPLE"\n}',
    note: "Primary production cloud account, bound to a physical phone number and a hardware key",
  },
  {
    id: "svc-oracle", cat: "service", type: "Accounts", name: "Oracle Cloud · Tokyo", mask: "Service · CL-02",
    subtitle: "ap-tokyo-1 · documents pending", code: "OC", group: "JP", region: "JP-TYO", status: "warn", burn: 18,
    paysWith: "card-9910", loginEmail: "mail-jp",
    fields: [
      { k: "Login Email", v: "jinnan@demo.example" },
      { k: "Password", v: "Orc!Tokyo_Arm882", secret: true },
      { k: "Plan", v: "Pay As You Go · $18 / mo" },
    ],
    note: "Billing verification needs more documents; ticket #OC-9941 in progress",
  },
  {
    id: "svc-cf", cat: "service", type: "Accounts", name: "Cloudflare · Prod", mask: "Service · CL-03",
    subtitle: "6 domains DNS + Workers (no card on file)", code: "CF", group: "US", region: "US-CA", status: "ok", burn: 0,
    loginEmail: "mail-ray",
    fields: [
      { k: "Login Email", v: "rayyy@demo.example" },
      { k: "Password", v: "Cf!Workers_2026#9", secret: true },
      { k: "Plan", v: "Free tier · $0 / mo" },
    ],
    apiJson: '{\n  "account_id": "8a91c02b771e",\n  "api_token": "cf_tok_DEMO91a82e0b"\n}',
    note: "Email + TOTP sign-up, no card required",
  },
  {
    id: "node-jp", cat: "service", type: "Cloud Server", name: "Tokyo Cloud Server · JP-02", mask: "Server · JP-01",
    subtitle: "VPS · Tokyo region", code: "VP", group: "JP", region: "JP-TYO", status: "warn", burn: 25,
    fields: [
      { k: "Console URL", v: "https://console.demo.example/jp-02" },
      { k: "Access", v: "SSH key login" },
      { k: "Renews", v: "in 11 days · $25/mo" },
    ],
    note: "Self-hosted cloud server for Japan business; runs internal tools and backups",
  },
];

export const itemById = (items: VaultItem[], id?: string) => items.find((i) => i.id === id);
export const cards = (items: VaultItem[]) => items.filter((i) => i.type === "Bank Card");
export const emails = (items: VaultItem[]) => items.filter((i) => i.type === "Email");
export const sims = (items: VaultItem[]) => items.filter((i) => i.type === "SIM Card");
export const services = (items: VaultItem[]) => items.filter((i) => i.cat === "service");

/* Many-to-many accessors: payCards/loginEmails are the source of truth;
 * the legacy single-value fields are mirrors of the primary/first entry. */
export const payCardsOf = (s: VaultItem): PayCardRef[] =>
  s.payCards ?? (s.paysWith ? [{ id: s.paysWith, role: "primary" as const }] : []);
export const primaryCardId = (s: VaultItem): string | undefined =>
  payCardsOf(s).find((p) => p.role === "primary")?.id ?? payCardsOf(s)[0]?.id;
export const loginEmailsOf = (s: VaultItem): string[] =>
  s.loginEmails ?? (s.loginEmail ? [s.loginEmail] : []);
export const phonesOf = (s: VaultItem): string[] => s.phoneIds ?? [];

export const servicesPaidBy = (items: VaultItem[], cardId: string) =>
  services(items).filter((s) => payCardsOf(s).some((p) => p.id === cardId));

/** Single source of truth for the ownership-issue count shown in the Vault
 *  header and reported by the console /audit SYNTH line: cross-group payment
 *  mismatches + cards paying for 3 or more services. */
export type GroupCheck = (groupId: string) => boolean;
const ALL_ON: GroupCheck = () => true;

/** Ownership-issue count (Vault header + console /audit share this):
 *  primary-card cross-group mismatches — counted only when BOTH groups have
 *  their consistency check switched on — plus overloaded cards. */
export function ownershipIssueCount(items: VaultItem[], checkOn: GroupCheck = ALL_ON): number {
  let n = 0;
  for (const s of services(items)) {
    const pid = primaryCardId(s);
    const c = pid ? itemById(items, pid) : undefined;
    if (c && c.group !== s.group && checkOn(c.group) && checkOn(s.group)) n++;
  }
  for (const c of cards(items)) if (servicesPaidBy(items, c.id).length >= 3) n++;
  return n;
}
export const servicesUsingEmail = (items: VaultItem[], emailId: string) =>
  services(items).filter((s) => loginEmailsOf(s).includes(emailId));

/* ---------------- Registration desk ---------------- */

export interface PlatformPreset {
  name: string;
  type: string;
  region: GroupId;
  policy: string;
}

export const PLATFORMS: PlatformPreset[] = [
  { name: "Oracle Cloud", type: "Cloud", region: "JP", policy: "Billing verification requires a card in your own name; the billing address must match bank records. Incomplete documents go to manual review." },
  { name: "OpenAI", type: "AI Service", region: "US", policy: "Plus consumer subscriptions and prepaid API organisations are billed separately; keep account and payment ownership consistent for clean reconciliation." },
  { name: "Google One", type: "Subscription", region: "US", policy: "The payment profile region locks to the first purchase region; cross-region purchases may switch the store region." },
  { name: "AWS", type: "Cloud", region: "US", policy: "Bind your own mobile number for verification, and set up a hardware key early." },
  { name: "Stripe", type: "Payments", region: "US", policy: "A stable sign-in region helps security reviews; the card's issuing country must match the billing state." },
  { name: "Cloudflare", type: "Cloud", region: "US", policy: "Email + TOTP sign-up is supported; the free tier works without a card on file." },
  { name: "Claude", type: "AI Service", region: "US", policy: "Available in supported regions only; sign-up requires your own mobile number, and the account region must match the payment profile." },
];

export interface CollisionReport {
  platformAccounts: number;
  cardLoad: number;
  emailLoad: number;
  warnings: string[];
}

/** Collision counts are computed from the live item store — never hard-coded. */
export function checkCollision(items: VaultItem[], platform: PlatformPreset, emailId: string, cardId: string, opts?: { names?: (id: string) => string; checkOn?: GroupCheck }): CollisionReport {
  const names = opts?.names ?? ((id: string) => GROUPS[id as GroupId] ?? id);
  const checkOn = opts?.checkOn ?? ALL_ON;
  const email = itemById(items, emailId);
  const card = itemById(items, cardId);
  const platformAccounts = services(items).filter((s) => s.name.startsWith(platform.name.split(" ")[0])).length;
  const warnings: string[] = [];
  if (platformAccounts > 0) warnings.push(`This platform already has ${platformAccounts} account(s) on file — confirm this is not a duplicate subscription before adding another`);
  if (card && servicesPaidBy(items, cardId).length >= 3) warnings.push(`Card ${card.name} already pays for ${servicesPaidBy(items, cardId).length} services — a long bill; keep ownership and reconciliation tidy`);
  if (email && servicesUsingEmail(items, emailId).length >= 3) warnings.push(`Mailbox ${email.name} already registers ${servicesUsingEmail(items, emailId).length} services — heavily reused`);
  if (card && card.group !== platform.region && checkOn(card.group) && checkOn(platform.region)) warnings.push(`Ownership note: the selected card belongs to "${names(card.group)}", while the platform's suggested region is "${names(platform.region)}" — the same mismatch the overview flags in red`);
  if (email && email.group !== platform.region && email.group !== "ME" && checkOn(email.group) && checkOn(platform.region)) warnings.push(`The mailbox belongs to "${names(email.group)}", which differs from the platform region "${names(platform.region)}"`);
  return {
    platformAccounts,
    cardLoad: card ? servicesPaidBy(items, cardId).length : 0,
    emailLoad: email ? servicesUsingEmail(items, emailId).length : 0,
    warnings,
  };
}

export const SAMPLE_POLICY_TEXT = `Demo Platform Terms of Service (fictional sample, abridged for the demo).
Section 4.2: Demo Platform may suspend accounts whose billing details do
not match the payment instrument on file. Section 7.1: API keys issued to a workspace
must be rotated every 90 days. Section 9.4: Users must provide a billing
postal code that matches the issuing bank's records. Section 11.2: In case of
a policy dispute, users may appeal in writing within 30 days of suspension.
`.repeat(6);
