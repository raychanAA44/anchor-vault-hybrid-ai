/**
 * FICTIONAL sample data only. Every person, card, key and address below is
 * invented for the demo. Never put real credentials in this file.
 */

export interface VaultCard {
  id: string;
  kind: "account" | "bank-card" | "identity" | "api-key";
  title: string;
  subtitle: string;
  /** Display value — masked in the UI by default, as the real product does. */
  displayValue: string;
  meta: string;
}

export const SAMPLE_CARDS: VaultCard[] = [
  {
    id: "acc-github-demo",
    kind: "account",
    title: "GitHub (demo)",
    subtitle: "demo.user@example.com",
    displayValue: "password: ••••••••••••",
    meta: "2FA on · last used 2h ago",
  },
  {
    id: "card-demo-bank",
    kind: "bank-card",
    title: "Demo Bank Visa",
    subtitle: "Alex Morgan · billing ZIP 94105",
    displayValue: "4111 •••• •••• 1111",
    meta: "Expires 09/28 · fictional test card",
  },
  {
    id: "id-demo-passport",
    kind: "identity",
    title: "Passport (demo)",
    subtitle: "Alex Morgan · US-CA",
    displayValue: "Passport No: •••••678",
    meta: "Renewal due in 47 days",
  },
  {
    id: "key-demo-openai",
    kind: "api-key",
    title: "OpenAI API key (demo)",
    subtitle: "project: vault-demo",
    displayValue: "sk-demoFAKEkey00000000",
    meta: "Created for this demo · not a real key",
  },
];

export interface PlatformProfile {
  platform: string;
  category: string;
  region: string;
}

export const SAMPLE_REGISTRATIONS: PlatformProfile[] = [
  { platform: "GitHub", category: "developer", region: "US" },
  { platform: "GitHub", category: "developer", region: "US" },
  { platform: "Figma", category: "design", region: "US" },
  { platform: "Demo Bank", category: "finance", region: "US" },
];

export interface CandidateAsset {
  id: string;
  label: string;
  kind: "email" | "card" | "phone";
}

export const SAMPLE_CANDIDATES: CandidateAsset[] = [
  { id: "em-1", label: "demo.user@example.com", kind: "email" },
  { id: "em-2", label: "alex.work@example.org", kind: "email" },
  { id: "card-1", label: "Demo Bank Visa •••• 1111", kind: "card" },
  { id: "ph-1", label: "+1 415-555-0132", kind: "phone" },
];

/** Collision counts are computed from SAMPLE_REGISTRATIONS — never hard-coded in the UI. */
export function collisionCount(platform: string, category: string): { samePlatform: number; sameCategory: number } {
  return {
    samePlatform: SAMPLE_REGISTRATIONS.filter((r) => r.platform === platform).length,
    sameCategory: SAMPLE_REGISTRATIONS.filter((r) => r.category === category).length,
  };
}

export const SAMPLE_POLICY_TEXT = `Demo Platform Terms of Service (fictional sample, abridged for the demo).
Section 4.2: Demo Platform may suspend accounts that register more than three
accounts per payment instrument. Section 7.1: API keys issued to a workspace
must be rotated every 90 days. Section 9.4: Users must provide a billing
postal code that matches the issuing bank's records. Section 11.2: In case of
a policy dispute, users may appeal in writing within 30 days of suspension.
`.repeat(6);
