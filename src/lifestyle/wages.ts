import type { Life } from "../life";

// Lives that began before the economy was rebalanced have no `living` record and keep their old pay.

// Monthly pay and the share of each slice that goes in tax.
const bands = [
  { from: 1500, share: 0.22 },
  { from: 5000, share: 0.35 },
  { from: 11000, share: 0.45 },
];
export const taxOn = (gross: number) =>
  Math.round(
    bands.reduce(
      (sum, { from, share }, i) =>
        sum +
        Math.max(0, Math.min(gross, bands[i + 1]?.from ?? gross) - from) *
          share,
      0,
    ),
  );
export const takeHome = (s: Life, gross: number) =>
  s.living ? gross - taxOn(gross) : gross;

// The career table was written before tax. Jobs near the bottom also paid too well.
export function wage(s: Life, base: number) {
  if (!s.living) return base;
  const share = base < 4000 ? 0.88 : base < 8000 ? 0.9 : 1;
  return Math.round((base * share) / 10) * 10;
}
const adult = 21;
// What an employer actually pays this year, before tax.
export function payslip(s: Life, gross: number, own: boolean) {
  if (!s.living) return gross;
  const junior = s.age < adult && !s.service ? 0.85 : 1;
  const cut = s.living.cut;
  const share = own && cut && s.age < cut.until ? 0.85 : 1;
  return Math.round(gross * junior * share);
}

// Rent and household bills. Food, clothes and fun belong to how you live.
const rents = {
  stay: 600,
  studio: 1800,
  share: 1000,
  temporary: 400,
  together: 1000,
};
export type Room = keyof typeof rents;
const discount: Record<string, Partial<Record<Room, number>>> = {
  Newcastle: { studio: 350, together: 200 },
  Wellington: { studio: 200, together: 100 },
};
export const rentNow = (place: string, home: Room) =>
  rents[home] - (discount[place]?.[home] ?? 0);
export const ownerBills = 750;

// Support while you look for work. Savings above the limit stop it.
const support = 1000;
export function jobless(s: Life) {
  return s.living &&
    s.job === "Unemployed" &&
    !s.pay &&
    s.cash + (s.bank?.balance ?? 0) <= 10000
    ? support
    : 0;
}
// A state pension plus what your last job put away for you.
export const statePension = (last: number, gap: number) =>
  Math.round(
    Math.max(1700, Math.min(3400, 1800 + 0.2 * last) - 45 * gap) / 10,
  ) * 10;
