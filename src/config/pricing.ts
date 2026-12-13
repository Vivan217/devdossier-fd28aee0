export const PRICING = {
  INR: {
    code: "INR",
    symbol: "₹",
    monthly: 99,
    annual: 799,
  },
  USD: {
    code: "USD",
    symbol: "$",
    monthly: 2,
    annual: 15,
  },
} as const;

export type PricingCurrency = keyof typeof PRICING;
export type PricingPeriod = "monthly" | "annual";

export function detectPricingCurrency(timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone): PricingCurrency {
  return timeZone === "Asia/Kolkata" || timeZone === "Asia/Calcutta" ? "INR" : "USD";
}

export function formatPlanPrice(currency: PricingCurrency, period: PricingPeriod): string {
  const { symbol } = PRICING[currency];
  return `${symbol}${PRICING[currency][period]}`;
}