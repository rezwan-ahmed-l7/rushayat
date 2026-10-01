/**
 * Mock bargain settings.
 *
 * In production, these values must be read server-side from
 * the `bargain_settings` table. The frontend must NEVER trust
 * these values for authoritative validation, but it is
 * acceptable to read them for tooltip/messaging purposes only.
 *
 * For UI development before Supabase is connected, this file
 * acts as a stand-in. Replace with real Supabase reads before
 * launch.
 */

export type BargainSettings = {
  isEnabled: boolean;
  minimumCartValue: number;
  maximumDiscountAmount: number;
  startsAt: string | null;
  endsAt: string | null;
};

export const mockBargainSettings: BargainSettings = {
  isEnabled: false,
  minimumCartValue: 1000,
  maximumDiscountAmount: 250,
  startsAt: null,
  endsAt: null,
};

export function getBargainTooltip(settings: BargainSettings = mockBargainSettings): string {
  if (settings.isEnabled) {
    return "We chat before you pay — bargain if you like!";
  }
  return "We chat before you pay — ask us anything!";
}

export function isBargainActive(settings: BargainSettings = mockBargainSettings): boolean {
  if (!settings.isEnabled) return false;
  const now = Date.now();
  if (settings.startsAt && new Date(settings.startsAt).getTime() > now) return false;
  if (settings.endsAt && new Date(settings.endsAt).getTime() < now) return false;
  return true;
}