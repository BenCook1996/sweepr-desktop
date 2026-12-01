import { isIP } from "node:net";
import type { Context } from "hono";
import { getConnInfo } from "@hono/node-server/conninfo";

export type PlanId =
  | "monthly"
  | "six_month"
  | "annual"
  | "solo_annual"
  | "lifetime"
  | "team_10"
  | "team_25"
  | "team_100";

export interface PlanMetadata {
  id: PlanId;
  name: string;
  maxDevices: number;
  billingInterval: "month" | "6 months" | "year" | "one_time";
  stripeMode: "subscription" | "payment";
  refundWindowDays: 14 | 30;
  isRecurring: boolean;
  unitAmount: number;
  formatted: string;
}

export function resolveCanonicalPlanId(raw: unknown): PlanId | null {
  const s = String(raw ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
  if (!s) return null;
  if (
    s === "team_100" ||
    s === "team-100" ||
    s === "team100" ||
    s === "team 100" ||
    s === "team 100-seat" ||
    s === "team-100-seat" ||
    s === "team_100_seat" ||
    s === "team 100 seat" ||
    s === "team 100 seats" ||
    s === "100-seat" ||
    s === "100 seat" ||
    s === "100 seats" ||
    s === "enterprise"
  ) {
    return "team_100";
  }
  if (
    s === "team_25" ||
    s === "team-25" ||
    s === "team25" ||
    s === "team 25" ||
    s === "team 25-seat" ||
    s === "team-25-seat" ||
    s === "team_25_seat" ||
    s === "team 25 seat" ||
    s === "team 25 seats" ||
    s === "25-seat" ||
    s === "25 seat" ||
    s === "25 seats"
  ) {
    return "team_25";
  }
  if (
    s === "team_10" ||
    s === "team-10" ||
    s === "team10" ||
    s === "team 10" ||
    s === "team 10-seat" ||
    s === "team-10-seat" ||
    s === "team_10_seat" ||
    s === "team 10 seat" ||
    s === "team 10 seats" ||
    s === "10-seat" ||
    s === "10 seat" ||
    s === "10 seats"
  ) {
    return "team_10";
  }
  if (
    s === "solo_annual" ||
    s === "solo" ||
    s === "solo-annual" ||
    s === "soloannual" ||
    s === "solo annual" ||
    s === "solo (1-device annual)" ||
    s === "1-device annual" ||
    s === "1 device annual"
  ) {
    return "solo_annual";
  }
  if (
    s === "lifetime" ||
    s === "one_time" ||
    s === "onetime" ||
    s === "one-time" ||
    s === "one time" ||
    s === "lifetime v1.x"
  ) {
    return "lifetime";
  }
  if (
    s === "six_month" ||
    s === "6month" ||
    s === "sixmonth" ||
    s === "6-month" ||
    s === "six-month" ||
    s === "six month" ||
    s === "6 month" ||
    s === "6 months" ||
    s === "six months"
  ) {
    return "six_month";
  }
  if (s === "annual" || s === "year" || s === "yearly") {
    return "annual";
  }
  if (s === "monthly" || s === "month") {
    return "monthly";
  }
  return null;
}

export function normalizePlanId(raw: unknown, defaultPlan: PlanId = "monthly"): PlanId {
  return resolveCanonicalPlanId(raw) ?? defaultPlan;
}

export function getMaxDevicesForPlan(plan: string | null | undefined, defaultMax = 5): number {
  const norm = String(plan ?? "").trim().toLowerCase();
  if (norm === "giveaway_6m") {
    return 1;
  }
  const canonical = resolveCanonicalPlanId(norm);
  if (canonical === "team_10") {
    return 10;
  }
  if (canonical === "team_25") {
    return 25;
  }
  if (canonical === "team_100") {
    return 100;
  }
  if (canonical === "solo_annual") {
    return 1;
  }
  return Math.max(1, defaultMax || 5);
}

export function isTeamPlanId(plan: string | null | undefined): boolean {
  const canonical = resolveCanonicalPlanId(plan);
  return canonical === "team_10" || canonical === "team_25" || canonical === "team_100";
}

export function formatPlanDisplayLabel(raw: unknown, fallback = "Pro"): string {
  const canonical = resolveCanonicalPlanId(raw);
  if (canonical === "lifetime") return "Lifetime";
  if (canonical === "solo_annual") return "Solo Annual";
  if (canonical === "team_10") return "Team 10-Seat";
  if (canonical === "team_25") return "Team 25-Seat";
  if (canonical === "team_100") return "Team 100-Seat";
  if (canonical === "six_month") return "6-Month";
  if (canonical === "annual") return "Annual";
  return fallback;
}

export function getPlanDetails(
  planId: PlanId | string | null | undefined,
  localizedPricing: LocalizedPlanPricing
): PlanMetadata {
  const id = normalizePlanId(planId);
  return localizedPricing.plans[id];
}

export interface RawCurrencyTier {
  currency: string;
  currencyCode: string;
  symbol: string;
  symbolPosition: "prefix" | "suffix";
  zeroDecimal: boolean;
  annualAmount: number;
  soloAnnualAmount: number;
  lifetimeAmount: number;
  team10Amount: number;
  team25Amount: number;
  team100Amount: number;
  sixMonthAmount: number;
  monthlyAmount: number;
  introMonthlyAmount: number;
  batteryCareAnnualAmount: number;
  batteryCareSixMonthAmount: number;
  batteryCareMonthlyAmount: number;
}

export interface LocalizedPlanPricing {
  country: string;
  countryFlag: string;
  language: string;
  currency: string;
  currencyCode: string;
  symbol: string;
  symbolPosition: "prefix" | "suffix";
  zeroDecimal: boolean;
  annualAmount: number;
  annualFormatted: string;
  annualMonthlyEqFormatted: string;
  annualRegularTotalFormatted: string;
  annualSavingsAmountFormatted: string;
  annualSavingsPercent: number;
  soloAnnualAmount: number;
  soloAnnualFormatted: string;
  soloAnnualMonthlyEqFormatted: string;
  soloAnnualSavingsPercent: number;
  lifetimeAmount: number;
  lifetimeFormatted: string;
  team10Amount: number;
  team10Formatted: string;
  team10PerSeatFormatted: string;
  team25Amount: number;
  team25Formatted: string;
  team25PerSeatFormatted: string;
  team100Amount: number;
  team100Formatted: string;
  team100PerSeatFormatted: string;
  sixMonthAmount: number;
  sixMonthFormatted: string;
  sixMonthMonthlyEqFormatted: string;
  sixMonthRegularTotalFormatted: string;
  sixMonthSavingsAmountFormatted: string;
  sixMonthSavingsPercent: number;
  monthlyAmount: number;
  monthlyFormatted: string;
  introMonthlyAmount: number;
  introMonthlyFormatted: string;
  introSavingsAmount: number;
  introSavingsFormatted: string;
  batteryCareAnnualAmount: number;
  batteryCareAnnualFormatted: string;
  batteryCareAnnualMonthlyEqFormatted: string;
  batteryCareSixMonthAmount: number;
  batteryCareSixMonthFormatted: string;
  batteryCareSixMonthMonthlyEqFormatted: string;
  batteryCareMonthlyAmount: number;
  batteryCareMonthlyFormatted: string;
  cloudVaultAnnualAmount: number;
  cloudVaultAnnualFormatted: string;
  cloudVaultAnnualMonthlyEqFormatted: string;
  cloudVaultSixMonthAmount: number;
  cloudVaultSixMonthFormatted: string;
  cloudVaultSixMonthMonthlyEqFormatted: string;
  cloudVaultMonthlyAmount: number;
  cloudVaultMonthlyFormatted: string;
  plans: Record<PlanId, PlanMetadata>;
}

export const PRICING_BY_CURRENCY: Record<string, RawCurrencyTier> = {
  usd: {
    currency: "usd",
    currencyCode: "USD",
    symbol: "$",
    symbolPosition: "prefix",
    zeroDecimal: false,
    annualAmount: 6499,
    soloAnnualAmount: 3999,
    lifetimeAmount: 9999,
    team10Amount: 12999,
    team25Amount: 25999,
    team100Amount: 79999,
    sixMonthAmount: 4799,
    monthlyAmount: 1199,
    introMonthlyAmount: 199,
    batteryCareAnnualAmount: 999,
    batteryCareSixMonthAmount: 699,
    batteryCareMonthlyAmount: 199,
  },
  gbp: {
    currency: "gbp",
    currencyCode: "GBP",
    symbol: "£",
    symbolPosition: "prefix",
    zeroDecimal: false,
    annualAmount: 4999,
    soloAnnualAmount: 2999,
    lifetimeAmount: 7999,
    team10Amount: 9999,
    team25Amount: 19999,
    team100Amount: 59999,
    sixMonthAmount: 3899,
    monthlyAmount: 999,
    introMonthlyAmount: 199,
    batteryCareAnnualAmount: 999,
    batteryCareSixMonthAmount: 699,
    batteryCareMonthlyAmount: 199,
  },
  eur: {
    currency: "eur",
    currencyCode: "EUR",
    symbol: "€",
    symbolPosition: "prefix",
    zeroDecimal: false,
    annualAmount: 5999,
    soloAnnualAmount: 3599,
    lifetimeAmount: 8999,
    team10Amount: 11999,
    team25Amount: 23999,
    team100Amount: 71999,
    sixMonthAmount: 4499,
    monthlyAmount: 1099,
    introMonthlyAmount: 199,
    batteryCareAnnualAmount: 999,
    batteryCareSixMonthAmount: 699,
    batteryCareMonthlyAmount: 199,
  },
  cad: {
    currency: "cad",
    currencyCode: "CAD",
    symbol: "CA$",
    symbolPosition: "prefix",
    zeroDecimal: false,
    annualAmount: 8999,
    soloAnnualAmount: 5499,
    lifetimeAmount: 13999,
    team10Amount: 17999,
    team25Amount: 35999,
    team100Amount: 107999,
    sixMonthAmount: 6499,
    monthlyAmount: 1599,
    introMonthlyAmount: 299,
    batteryCareAnnualAmount: 1499,
    batteryCareSixMonthAmount: 999,
    batteryCareMonthlyAmount: 299,
  },
  aud: {
    currency: "aud",
    currencyCode: "AUD",
    symbol: "A$",
    symbolPosition: "prefix",
    zeroDecimal: false,
    annualAmount: 9999,
    soloAnnualAmount: 5999,
    lifetimeAmount: 15999,
    team10Amount: 19999,
    team25Amount: 39999,
    team100Amount: 119999,
    sixMonthAmount: 7499,
    monthlyAmount: 1799,
    introMonthlyAmount: 299,
    batteryCareAnnualAmount: 1599,
    batteryCareSixMonthAmount: 1099,
    batteryCareMonthlyAmount: 299,
  },
  nzd: {
    currency: "nzd",
    currencyCode: "NZD",
    symbol: "NZ$",
    symbolPosition: "prefix",
    zeroDecimal: false,
    annualAmount: 10999,
    soloAnnualAmount: 6499,
    lifetimeAmount: 16999,
    team10Amount: 21999,
    team25Amount: 43999,
    team100Amount: 131999,
    sixMonthAmount: 7999,
    monthlyAmount: 1999,
    introMonthlyAmount: 299,
    batteryCareAnnualAmount: 1799,
    batteryCareSixMonthAmount: 1199,
    batteryCareMonthlyAmount: 349,
  },
  chf: {
    currency: "chf",
    currencyCode: "CHF",
    symbol: "CHF ",
    symbolPosition: "prefix",
    zeroDecimal: false,
    annualAmount: 5999,
    soloAnnualAmount: 3599,
    lifetimeAmount: 8999,
    team10Amount: 11999,
    team25Amount: 23999,
    team100Amount: 71999,
    sixMonthAmount: 4499,
    monthlyAmount: 1099,
    introMonthlyAmount: 199,
    batteryCareAnnualAmount: 999,
    batteryCareSixMonthAmount: 699,
    batteryCareMonthlyAmount: 199,
  },
  sek: {
    currency: "sek",
    currencyCode: "SEK",
    symbol: " kr",
    symbolPosition: "suffix",
    zeroDecimal: false,
    annualAmount: 69999,
    soloAnnualAmount: 41999,
    lifetimeAmount: 109999,
    team10Amount: 139999,
    team25Amount: 279999,
    team100Amount: 839999,
    sixMonthAmount: 51999,
    monthlyAmount: 12999,
    introMonthlyAmount: 1999,
    batteryCareAnnualAmount: 11999,
    batteryCareSixMonthAmount: 7999,
    batteryCareMonthlyAmount: 1999,
  },
  nok: {
    currency: "nok",
    currencyCode: "NOK",
    symbol: " kr",
    symbolPosition: "suffix",
    zeroDecimal: false,
    annualAmount: 69999,
    soloAnnualAmount: 41999,
    lifetimeAmount: 109999,
    team10Amount: 139999,
    team25Amount: 279999,
    team100Amount: 839999,
    sixMonthAmount: 51999,
    monthlyAmount: 12999,
    introMonthlyAmount: 1999,
    batteryCareAnnualAmount: 11999,
    batteryCareSixMonthAmount: 7999,
    batteryCareMonthlyAmount: 1999,
  },
  dkk: {
    currency: "dkk",
    currencyCode: "DKK",
    symbol: " kr.",
    symbolPosition: "suffix",
    zeroDecimal: false,
    annualAmount: 44999,
    soloAnnualAmount: 26999,
    lifetimeAmount: 69999,
    team10Amount: 89999,
    team25Amount: 179999,
    team100Amount: 539999,
    sixMonthAmount: 32999,
    monthlyAmount: 8499,
    introMonthlyAmount: 1499,
    batteryCareAnnualAmount: 7999,
    batteryCareSixMonthAmount: 4999,
    batteryCareMonthlyAmount: 1499,
  },
  pln: {
    currency: "pln",
    currencyCode: "PLN",
    symbol: " zł",
    symbolPosition: "suffix",
    zeroDecimal: false,
    annualAmount: 25999,
    soloAnnualAmount: 15999,
    lifetimeAmount: 39999,
    team10Amount: 51999,
    team25Amount: 103999,
    team100Amount: 311999,
    sixMonthAmount: 18999,
    monthlyAmount: 4799,
    introMonthlyAmount: 799,
    batteryCareAnnualAmount: 4499,
    batteryCareSixMonthAmount: 2999,
    batteryCareMonthlyAmount: 799,
  },
  czk: {
    currency: "czk",
    currencyCode: "CZK",
    symbol: " Kč",
    symbolPosition: "suffix",
    zeroDecimal: false,
    annualAmount: 149999,
    soloAnnualAmount: 89999,
    lifetimeAmount: 239999,
    team10Amount: 299999,
    team25Amount: 599999,
    team100Amount: 1799999,
    sixMonthAmount: 109999,
    monthlyAmount: 27999,
    introMonthlyAmount: 4999,
    batteryCareAnnualAmount: 24999,
    batteryCareSixMonthAmount: 16999,
    batteryCareMonthlyAmount: 4499,
  },
  ron: {
    currency: "ron",
    currencyCode: "RON",
    symbol: " lei",
    symbolPosition: "suffix",
    zeroDecimal: false,
    annualAmount: 29999,
    soloAnnualAmount: 17999,
    lifetimeAmount: 46999,
    team10Amount: 59999,
    team25Amount: 119999,
    team100Amount: 359999,
    sixMonthAmount: 21999,
    monthlyAmount: 5499,
    introMonthlyAmount: 999,
    batteryCareAnnualAmount: 4999,
    batteryCareSixMonthAmount: 3499,
    batteryCareMonthlyAmount: 999,
  },
  bgn: {
    currency: "bgn",
    currencyCode: "BGN",
    symbol: " лв.",
    symbolPosition: "suffix",
    zeroDecimal: false,
    annualAmount: 11999,
    soloAnnualAmount: 6999,
    lifetimeAmount: 18999,
    team10Amount: 23999,
    team25Amount: 47999,
    team100Amount: 143999,
    sixMonthAmount: 8999,
    monthlyAmount: 2199,
    introMonthlyAmount: 399,
    batteryCareAnnualAmount: 1999,
    batteryCareSixMonthAmount: 1299,
    batteryCareMonthlyAmount: 399,
  },
  try: {
    currency: "try",
    currencyCode: "TRY",
    symbol: "₺",
    symbolPosition: "prefix",
    zeroDecimal: false,
    annualAmount: 219999,
    soloAnnualAmount: 129999,
    lifetimeAmount: 349999,
    team10Amount: 439999,
    team25Amount: 879999,
    team100Amount: 2639999,
    sixMonthAmount: 164999,
    monthlyAmount: 39999,
    introMonthlyAmount: 6999,
    batteryCareAnnualAmount: 39999,
    batteryCareSixMonthAmount: 24999,
    batteryCareMonthlyAmount: 6999,
  },
  jpy: {
    currency: "jpy",
    currencyCode: "JPY",
    symbol: "¥",
    symbolPosition: "prefix",
    zeroDecimal: true,
    annualAmount: 9980,
    soloAnnualAmount: 5980,
    lifetimeAmount: 15800,
    team10Amount: 19800,
    team25Amount: 39800,
    team100Amount: 119800,
    sixMonthAmount: 7480,
    monthlyAmount: 1880,
    introMonthlyAmount: 290,
    batteryCareAnnualAmount: 1580,
    batteryCareSixMonthAmount: 980,
    batteryCareMonthlyAmount: 290,
  },
  krw: {
    currency: "krw",
    currencyCode: "KRW",
    symbol: "₩",
    symbolPosition: "prefix",
    zeroDecimal: true,
    annualAmount: 89900,
    soloAnnualAmount: 54900,
    lifetimeAmount: 139000,
    team10Amount: 179000,
    team25Amount: 359000,
    team100Amount: 1090000,
    sixMonthAmount: 65900,
    monthlyAmount: 16900,
    introMonthlyAmount: 2900,
    batteryCareAnnualAmount: 14900,
    batteryCareSixMonthAmount: 9900,
    batteryCareMonthlyAmount: 2900,
  },
  sgd: {
    currency: "sgd",
    currencyCode: "SGD",
    symbol: "S$",
    symbolPosition: "prefix",
    zeroDecimal: false,
    annualAmount: 8499,
    soloAnnualAmount: 4999,
    lifetimeAmount: 13499,
    team10Amount: 16999,
    team25Amount: 33999,
    team100Amount: 101999,
    sixMonthAmount: 6299,
    monthlyAmount: 1599,
    introMonthlyAmount: 299,
    batteryCareAnnualAmount: 1399,
    batteryCareSixMonthAmount: 899,
    batteryCareMonthlyAmount: 249,
  },
  hkd: {
    currency: "hkd",
    currencyCode: "HKD",
    symbol: "HK$",
    symbolPosition: "prefix",
    zeroDecimal: false,
    annualAmount: 49999,
    soloAnnualAmount: 29999,
    lifetimeAmount: 79999,
    team10Amount: 99999,
    team25Amount: 199999,
    team100Amount: 599999,
    sixMonthAmount: 36999,
    monthlyAmount: 9499,
    introMonthlyAmount: 1599,
    batteryCareAnnualAmount: 7999,
    batteryCareSixMonthAmount: 5499,
    batteryCareMonthlyAmount: 1499,
  },
  twd: {
    currency: "twd",
    currencyCode: "TWD",
    symbol: "NT$",
    symbolPosition: "prefix",
    zeroDecimal: false,
    annualAmount: 209999,
    soloAnnualAmount: 124999,
    lifetimeAmount: 329999,
    team10Amount: 419999,
    team25Amount: 839999,
    team100Amount: 2519999,
    sixMonthAmount: 154999,
    monthlyAmount: 38999,
    introMonthlyAmount: 6499,
    batteryCareAnnualAmount: 34999,
    batteryCareSixMonthAmount: 22999,
    batteryCareMonthlyAmount: 6499,
  },
  inr: {
    currency: "inr",
    currencyCode: "INR",
    symbol: "₹",
    symbolPosition: "prefix",
    zeroDecimal: false,
    annualAmount: 549999,
    soloAnnualAmount: 329999,
    lifetimeAmount: 849999,
    team10Amount: 1099999,
    team25Amount: 2199999,
    team100Amount: 6599999,
    sixMonthAmount: 399999,
    monthlyAmount: 99999,
    introMonthlyAmount: 16999,
    batteryCareAnnualAmount: 89999,
    batteryCareSixMonthAmount: 59999,
    batteryCareMonthlyAmount: 16999,
  },
  brl: {
    currency: "brl",
    currencyCode: "BRL",
    symbol: "R$ ",
    symbolPosition: "prefix",
    zeroDecimal: false,
    annualAmount: 34999,
    soloAnnualAmount: 20999,
    lifetimeAmount: 54999,
    team10Amount: 69999,
    team25Amount: 139999,
    team100Amount: 419999,
    sixMonthAmount: 25999,
    monthlyAmount: 6499,
    introMonthlyAmount: 999,
    batteryCareAnnualAmount: 5999,
    batteryCareSixMonthAmount: 3999,
    batteryCareMonthlyAmount: 999,
  },
  mxn: {
    currency: "mxn",
    currencyCode: "MXN",
    symbol: "MX$",
    symbolPosition: "prefix",
    zeroDecimal: false,
    annualAmount: 129999,
    soloAnnualAmount: 77999,
    lifetimeAmount: 199999,
    team10Amount: 259999,
    team25Amount: 519999,
    team100Amount: 1559999,
    sixMonthAmount: 94999,
    monthlyAmount: 23999,
    introMonthlyAmount: 3999,
    batteryCareAnnualAmount: 21999,
    batteryCareSixMonthAmount: 14999,
    batteryCareMonthlyAmount: 3999,
  },
  zar: {
    currency: "zar",
    currencyCode: "ZAR",
    symbol: "R ",
    symbolPosition: "prefix",
    zeroDecimal: false,
    annualAmount: 114999,
    soloAnnualAmount: 68999,
    lifetimeAmount: 179999,
    team10Amount: 229999,
    team25Amount: 459999,
    team100Amount: 1379999,
    sixMonthAmount: 84999,
    monthlyAmount: 20999,
    introMonthlyAmount: 3499,
    batteryCareAnnualAmount: 19999,
    batteryCareSixMonthAmount: 12999,
    batteryCareMonthlyAmount: 3499,
  },
  aed: {
    currency: "aed",
    currencyCode: "AED",
    symbol: "AED ",
    symbolPosition: "prefix",
    zeroDecimal: false,
    annualAmount: 23999,
    soloAnnualAmount: 14499,
    lifetimeAmount: 37999,
    team10Amount: 47999,
    team25Amount: 95999,
    team100Amount: 287999,
    sixMonthAmount: 17999,
    monthlyAmount: 4499,
    introMonthlyAmount: 799,
    batteryCareAnnualAmount: 3999,
    batteryCareSixMonthAmount: 2699,
    batteryCareMonthlyAmount: 799,
  },
  sar: {
    currency: "sar",
    currencyCode: "SAR",
    symbol: "SAR ",
    symbolPosition: "prefix",
    zeroDecimal: false,
    annualAmount: 24499,
    soloAnnualAmount: 14499,
    lifetimeAmount: 37999,
    team10Amount: 48999,
    team25Amount: 97999,
    team100Amount: 293999,
    sixMonthAmount: 17999,
    monthlyAmount: 4499,
    introMonthlyAmount: 799,
    batteryCareAnnualAmount: 3999,
    batteryCareSixMonthAmount: 2699,
    batteryCareMonthlyAmount: 799,
  },
  ils: {
    currency: "ils",
    currencyCode: "ILS",
    symbol: "₪",
    symbolPosition: "prefix",
    zeroDecimal: false,
    annualAmount: 24499,
    soloAnnualAmount: 14499,
    lifetimeAmount: 37999,
    team10Amount: 48999,
    team25Amount: 97999,
    team100Amount: 293999,
    sixMonthAmount: 17999,
    monthlyAmount: 4499,
    introMonthlyAmount: 799,
    batteryCareAnnualAmount: 3999,
    batteryCareSixMonthAmount: 2699,
    batteryCareMonthlyAmount: 799,
  },
  myr: {
    currency: "myr",
    currencyCode: "MYR",
    symbol: "RM",
    symbolPosition: "prefix",
    zeroDecimal: false,
    annualAmount: 27999,
    soloAnnualAmount: 16999,
    lifetimeAmount: 43999,
    team10Amount: 55999,
    team25Amount: 111999,
    team100Amount: 335999,
    sixMonthAmount: 20999,
    monthlyAmount: 5199,
    introMonthlyAmount: 899,
    batteryCareAnnualAmount: 4499,
    batteryCareSixMonthAmount: 2999,
    batteryCareMonthlyAmount: 899,
  },
  thb: {
    currency: "thb",
    currencyCode: "THB",
    symbol: "฿",
    symbolPosition: "prefix",
    zeroDecimal: false,
    annualAmount: 219999,
    soloAnnualAmount: 129999,
    lifetimeAmount: 349999,
    team10Amount: 439999,
    team25Amount: 879999,
    team100Amount: 2639999,
    sixMonthAmount: 159999,
    monthlyAmount: 39999,
    introMonthlyAmount: 6999,
    batteryCareAnnualAmount: 34999,
    batteryCareSixMonthAmount: 22999,
    batteryCareMonthlyAmount: 6999,
  },
  php: {
    currency: "php",
    currencyCode: "PHP",
    symbol: "₱",
    symbolPosition: "prefix",
    zeroDecimal: false,
    annualAmount: 369999,
    soloAnnualAmount: 219999,
    lifetimeAmount: 579999,
    team10Amount: 739999,
    team25Amount: 1479999,
    team100Amount: 4439999,
    sixMonthAmount: 274999,
    monthlyAmount: 68999,
    introMonthlyAmount: 11999,
    batteryCareAnnualAmount: 59999,
    batteryCareSixMonthAmount: 39999,
    batteryCareMonthlyAmount: 10999,
  },
};

export const COUNTRY_TO_CURRENCY: Record<string, string> = {
  // United States & USD-using territories/countries
  US: "usd", PR: "usd", VI: "usd", GU: "usd", AS: "usd", MP: "usd",
  EC: "usd", SV: "usd", PA: "usd", ZW: "usd", TL: "usd", BS: "usd",
  BB: "usd", BM: "usd", VG: "usd", KY: "usd", TC: "usd", KH: "usd",
  LR: "usd", MH: "usd", FM: "usd", PW: "usd",
  // United Kingdom & Crown Dependencies
  GB: "gbp", UK: "gbp", IM: "gbp", JE: "gbp", GG: "gbp", GI: "gbp", FK: "gbp",
  // Eurozone & European countries
  DE: "eur", FR: "eur", ES: "eur", IT: "eur", NL: "eur", BE: "eur",
  AT: "eur", IE: "eur", PT: "eur", FI: "eur", GR: "eur", LU: "eur",
  MT: "eur", CY: "eur", SK: "eur", SI: "eur", EE: "eur", LV: "eur",
  LT: "eur", HR: "eur", AD: "eur", MC: "eur", SM: "eur", VA: "eur",
  ME: "eur", XK: "eur", AL: "eur", BA: "eur", MK: "eur", RS: "eur",
  IS: "eur", UA: "eur", MD: "eur", HU: "eur",
  // Other specific currencies
  CA: "cad",
  AU: "aud", CX: "aud", CC: "aud", NF: "aud", NR: "aud", TV: "aud", KI: "aud",
  NZ: "nzd", CK: "nzd", NU: "nzd", PN: "nzd", TK: "nzd",
  CH: "chf", LI: "chf",
  SE: "sek",
  NO: "nok",
  DK: "dkk", FO: "dkk", GL: "dkk",
  PL: "pln",
  CZ: "czk",
  RO: "ron",
  BG: "bgn",
  TR: "try",
  JP: "jpy",
  KR: "krw",
  SG: "sgd",
  HK: "hkd", MO: "hkd",
  TW: "twd",
  IN: "inr",
  BR: "brl",
  MX: "mxn",
  ZA: "zar", NA: "zar", LS: "zar", SZ: "zar",
  AE: "aed",
  SA: "sar",
  IL: "ils",
  MY: "myr",
  TH: "thb",
  PH: "php",
};

export const COUNTRY_TO_LANG: Record<string, string> = {
  // German
  DE: "de", AT: "de", CH: "de", LI: "de",
  // French
  FR: "fr", MC: "fr", BE: "fr", LU: "fr",
  // Spanish
  ES: "es", MX: "es", AR: "es", CO: "es", CL: "es", PE: "es",
  EC: "es", VE: "es", UY: "es", PY: "es", BO: "es", CR: "es",
  PA: "es", DO: "es", GT: "es", HN: "es", SV: "es", NI: "es", PR: "es",
  // Italian
  IT: "it", SM: "it", VA: "it",
  // Portuguese
  PT: "pt", BR: "pt", AO: "pt", MZ: "pt",
  // Dutch
  NL: "nl", SR: "nl",
  // Japanese
  JP: "ja",
};

export function countryCodeToFlag(country: string): string {
  const c = (country || "").trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(c)) return "🇺🇸";
  const codePoints = [c.charCodeAt(0) + 127397, c.charCodeAt(1) + 127397];
  return String.fromCodePoint(...codePoints);
}

export function formatCurrencyAmount(tier: RawCurrencyTier, amount: number): string {
  const numStr = tier.zeroDecimal
    ? Math.round(amount).toLocaleString("en-US")
    : (amount / 100).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
  return tier.symbolPosition === "suffix" ? `${numStr}${tier.symbol}` : `${tier.symbol}${numStr}`;
}

const CURRENCY_TO_DEFAULT_COUNTRY: Record<string, string> = {
  gbp: "GB",
  usd: "US",
  eur: "DE",
  cad: "CA",
  aud: "AU",
  nzd: "NZ",
  chf: "CH",
  sek: "SE",
  nok: "NO",
  dkk: "DK",
  pln: "PL",
  jpy: "JP",
  inr: "IN",
  sgd: "SG",
  brl: "BR",
  krw: "KR",
};

export function getPricingForCountryOrCurrency(
  countryInput?: string | null,
  currencyInput?: string | null
): LocalizedPlanPricing {
  const rawCountry = (countryInput || "").trim().toUpperCase();
  const rawCurrency = (currencyInput || "").trim().toLowerCase();
  const fallbackCountry =
    (rawCurrency && Object.hasOwn(CURRENCY_TO_DEFAULT_COUNTRY, rawCurrency)
      ? CURRENCY_TO_DEFAULT_COUNTRY[rawCurrency]
      : undefined) || "GB";
  const country = /^[A-Z]{2}$/.test(rawCountry) && rawCountry !== "XX" ? rawCountry : fallbackCountry;
  const normCountry = country === "UK" ? "GB" : country;

  const resolvedCurrencyKey =
    (rawCurrency && Object.hasOwn(PRICING_BY_CURRENCY, rawCurrency) ? rawCurrency : null) ||
    COUNTRY_TO_CURRENCY[normCountry] ||
    "gbp";

  const tier =
    (Object.hasOwn(PRICING_BY_CURRENCY, resolvedCurrencyKey)
      ? PRICING_BY_CURRENCY[resolvedCurrencyKey]
      : undefined) || PRICING_BY_CURRENCY.gbp;
  const language = COUNTRY_TO_LANG[normCountry] || "en";
  const countryFlag = countryCodeToFlag(normCountry);

  const annualMonthlyEq = Math.floor(tier.annualAmount / 12);
  const annualRegularTotal = tier.monthlyAmount * 12;
  const annualSavingsAmount = annualRegularTotal - tier.annualAmount;
  const annualSavingsPercent = Math.round((1 - tier.annualAmount / annualRegularTotal) * 100);

  const soloAnnualMonthlyEq = Math.floor(tier.soloAnnualAmount / 12);
  const soloAnnualSavingsPercent = Math.round((1 - tier.soloAnnualAmount / annualRegularTotal) * 100);

  const sixMonthMonthlyEq =
    tier.sixMonthAmount === 3899
      ? 650
      : Math.floor(tier.sixMonthAmount / 6);
  const sixMonthRegularTotal = tier.monthlyAmount * 6;
  const sixMonthSavingsAmount = sixMonthRegularTotal - tier.sixMonthAmount;
  const sixMonthSavingsPercent = Math.round((1 - tier.sixMonthAmount / sixMonthRegularTotal) * 100);

  const introSavingsAmount = tier.monthlyAmount - tier.introMonthlyAmount;

  const batteryCareAnnualMonthlyEq = Math.floor(tier.batteryCareAnnualAmount / 12);
  const batteryCareSixMonthMonthlyEq = Math.floor(tier.batteryCareSixMonthAmount / 6);

  const annualFormatted = formatCurrencyAmount(tier, tier.annualAmount);
  const soloAnnualFormatted = formatCurrencyAmount(tier, tier.soloAnnualAmount);
  const lifetimeFormatted = formatCurrencyAmount(tier, tier.lifetimeAmount);
  const team10Formatted = formatCurrencyAmount(tier, tier.team10Amount);
  const team25Formatted = formatCurrencyAmount(tier, tier.team25Amount);
  const team100Formatted = formatCurrencyAmount(tier, tier.team100Amount);
  const team10PerSeatFormatted = formatCurrencyAmount(tier, Math.floor(tier.team10Amount / 10));
  const team25PerSeatFormatted = formatCurrencyAmount(tier, Math.floor(tier.team25Amount / 25));
  const team100PerSeatFormatted = formatCurrencyAmount(tier, Math.floor(tier.team100Amount / 100));
  const sixMonthFormatted = formatCurrencyAmount(tier, tier.sixMonthAmount);
  const monthlyFormatted = formatCurrencyAmount(tier, tier.monthlyAmount);

  const plans: Record<PlanId, PlanMetadata> = {
    annual: {
      id: "annual",
      name: "SWEEPR Cleaner Pro (Annual)",
      maxDevices: 5,
      billingInterval: "year",
      stripeMode: "subscription",
      refundWindowDays: 30,
      isRecurring: true,
      unitAmount: tier.annualAmount,
      formatted: annualFormatted,
    },
    solo_annual: {
      id: "solo_annual",
      name: "SWEEPR Cleaner Solo (1-Device Annual)",
      maxDevices: 1,
      billingInterval: "year",
      stripeMode: "subscription",
      refundWindowDays: 30,
      isRecurring: true,
      unitAmount: tier.soloAnnualAmount,
      formatted: soloAnnualFormatted,
    },
    six_month: {
      id: "six_month",
      name: "SWEEPR Cleaner Pro (6-Month)",
      maxDevices: 5,
      billingInterval: "6 months",
      stripeMode: "subscription",
      refundWindowDays: 30,
      isRecurring: true,
      unitAmount: tier.sixMonthAmount,
      formatted: sixMonthFormatted,
    },
    monthly: {
      id: "monthly",
      name: "SWEEPR Cleaner Pro (Monthly)",
      maxDevices: 5,
      billingInterval: "month",
      stripeMode: "subscription",
      refundWindowDays: 14,
      isRecurring: true,
      unitAmount: tier.monthlyAmount,
      formatted: monthlyFormatted,
    },
    lifetime: {
      id: "lifetime",
      name: "SWEEPR Cleaner Pro (Lifetime v1.x)",
      maxDevices: 5,
      billingInterval: "one_time",
      stripeMode: "payment",
      refundWindowDays: 30,
      isRecurring: false,
      unitAmount: tier.lifetimeAmount,
      formatted: lifetimeFormatted,
    },
    team_10: {
      id: "team_10",
      name: "SWEEPR Cleaner Enterprise Team 10 (10 Seats / Annual)",
      maxDevices: 10,
      billingInterval: "year",
      stripeMode: "subscription",
      refundWindowDays: 30,
      isRecurring: true,
      unitAmount: tier.team10Amount,
      formatted: team10Formatted,
    },
    team_25: {
      id: "team_25",
      name: "SWEEPR Cleaner Enterprise Team 25 (25 Seats / Annual)",
      maxDevices: 25,
      billingInterval: "year",
      stripeMode: "subscription",
      refundWindowDays: 30,
      isRecurring: true,
      unitAmount: tier.team25Amount,
      formatted: team25Formatted,
    },
    team_100: {
      id: "team_100",
      name: "SWEEPR Cleaner Enterprise Team 100 (100 Seats / Annual)",
      maxDevices: 100,
      billingInterval: "year",
      stripeMode: "subscription",
      refundWindowDays: 30,
      isRecurring: true,
      unitAmount: tier.team100Amount,
      formatted: team100Formatted,
    },
  };

  return {
    country: normCountry,
    countryFlag,
    language,
    currency: tier.currency,
    currencyCode: tier.currencyCode,
    symbol: tier.symbol,
    symbolPosition: tier.symbolPosition,
    zeroDecimal: tier.zeroDecimal,
    annualAmount: tier.annualAmount,
    annualFormatted,
    annualMonthlyEqFormatted: formatCurrencyAmount(tier, annualMonthlyEq),
    annualRegularTotalFormatted: formatCurrencyAmount(tier, annualRegularTotal),
    annualSavingsAmountFormatted: formatCurrencyAmount(tier, annualSavingsAmount),
    annualSavingsPercent,
    soloAnnualAmount: tier.soloAnnualAmount,
    soloAnnualFormatted,
    soloAnnualMonthlyEqFormatted: formatCurrencyAmount(tier, soloAnnualMonthlyEq),
    soloAnnualSavingsPercent,
    lifetimeAmount: tier.lifetimeAmount,
    lifetimeFormatted,
    team10Amount: tier.team10Amount,
    team10Formatted,
    team10PerSeatFormatted,
    team25Amount: tier.team25Amount,
    team25Formatted,
    team25PerSeatFormatted,
    team100Amount: tier.team100Amount,
    team100Formatted,
    team100PerSeatFormatted,
    sixMonthAmount: tier.sixMonthAmount,
    sixMonthFormatted,
    sixMonthMonthlyEqFormatted: formatCurrencyAmount(tier, sixMonthMonthlyEq),
    sixMonthRegularTotalFormatted: formatCurrencyAmount(tier, sixMonthRegularTotal),
    sixMonthSavingsAmountFormatted: formatCurrencyAmount(tier, sixMonthSavingsAmount),
    sixMonthSavingsPercent,
    monthlyAmount: tier.monthlyAmount,
    monthlyFormatted,
    introMonthlyAmount: tier.introMonthlyAmount,
    introMonthlyFormatted: formatCurrencyAmount(tier, tier.introMonthlyAmount),
    introSavingsAmount,
    introSavingsFormatted: formatCurrencyAmount(tier, introSavingsAmount),
    batteryCareAnnualAmount: tier.batteryCareAnnualAmount,
    batteryCareAnnualFormatted: formatCurrencyAmount(tier, tier.batteryCareAnnualAmount),
    batteryCareAnnualMonthlyEqFormatted: formatCurrencyAmount(tier, batteryCareAnnualMonthlyEq),
    batteryCareSixMonthAmount: tier.batteryCareSixMonthAmount,
    batteryCareSixMonthFormatted: formatCurrencyAmount(tier, tier.batteryCareSixMonthAmount),
    batteryCareSixMonthMonthlyEqFormatted: formatCurrencyAmount(tier, batteryCareSixMonthMonthlyEq),
    batteryCareMonthlyAmount: tier.batteryCareMonthlyAmount,
    batteryCareMonthlyFormatted: formatCurrencyAmount(tier, tier.batteryCareMonthlyAmount),
    cloudVaultAnnualAmount: tier.batteryCareAnnualAmount,
    cloudVaultAnnualFormatted: formatCurrencyAmount(tier, tier.batteryCareAnnualAmount),
    cloudVaultAnnualMonthlyEqFormatted: formatCurrencyAmount(tier, batteryCareAnnualMonthlyEq),
    cloudVaultSixMonthAmount: tier.batteryCareSixMonthAmount,
    cloudVaultSixMonthFormatted: formatCurrencyAmount(tier, tier.batteryCareSixMonthAmount),
    cloudVaultSixMonthMonthlyEqFormatted: formatCurrencyAmount(tier, batteryCareSixMonthMonthlyEq),
    cloudVaultMonthlyAmount: tier.batteryCareMonthlyAmount,
    cloudVaultMonthlyFormatted: formatCurrencyAmount(tier, tier.batteryCareMonthlyAmount),
    plans,
  };
}

const MAX_GEO_CACHE_KEYS = 5_000;
const ipCountryCache = new Map<string, { country: string; expiresAt: number }>();

function setGeoCache(key: string, country: string, expiresAt: number, nowMs: number) {
  if (ipCountryCache.size >= MAX_GEO_CACHE_KEYS) {
    for (const [k, v] of ipCountryCache) {
      if (v.expiresAt <= nowMs) ipCountryCache.delete(k);
    }
    if (ipCountryCache.size >= MAX_GEO_CACHE_KEYS) {
      let excess = ipCountryCache.size - MAX_GEO_CACHE_KEYS + 1;
      for (const k of ipCountryCache.keys()) {
        if (excess-- <= 0) break;
        ipCountryCache.delete(k);
      }
    }
  }
  ipCountryCache.set(key, { country, expiresAt });
}

function isPrivateIpv4Parts(a: number, b: number, c = 0): boolean {
  return (
    a === 10 ||
    a === 127 ||
    a === 0 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127) ||
    a >= 224 ||
    (a === 192 && b === 0 && c === 2) ||
    (a === 198 && b === 51 && c === 100) ||
    (a === 203 && b === 0 && c === 113) ||
    (a === 198 && (b === 18 || b === 19)) ||
    (a === 192 && b === 88 && c === 99)
  );
}

function parseIpv6Words(h: string): number[] | null {
  let ipStr = h;
  const lastColon = ipStr.lastIndexOf(":");
  if (lastColon >= 0) {
    const tail = ipStr.slice(lastColon + 1);
    if (tail.includes(".")) {
      const parts = tail.split(".").map(Number);
      if (parts.length === 4 && parts.every((p) => Number.isInteger(p) && p >= 0 && p <= 255)) {
        const hi = (parts[0] << 8) | parts[1];
        const lo = (parts[2] << 8) | parts[3];
        ipStr = `${ipStr.slice(0, lastColon)}:${hi.toString(16)}:${lo.toString(16)}`;
      }
    }
  }

  const doubleColon = ipStr.indexOf("::");
  let leftParts: string[] = [];
  let rightParts: string[] = [];

  if (doubleColon >= 0) {
    const left = ipStr.slice(0, doubleColon);
    const right = ipStr.slice(doubleColon + 2);
    leftParts = left ? left.split(":") : [];
    rightParts = right ? right.split(":") : [];
  } else {
    leftParts = ipStr.split(":");
  }

  const totalKnown = leftParts.length + rightParts.length;
  if (totalKnown > 8) return null;
  const missing = 8 - totalKnown;
  const words: number[] = [];

  for (const part of leftParts) {
    const val = Number.parseInt(part, 16);
    if (Number.isNaN(val) || val < 0 || val > 0xffff) return null;
    words.push(val);
  }
  for (let i = 0; i < missing; i++) {
    words.push(0);
  }
  for (const part of rightParts) {
    const val = Number.parseInt(part, 16);
    if (Number.isNaN(val) || val < 0 || val > 0xffff) return null;
    words.push(val);
  }

  return words.length === 8 ? words : null;
}

export function isPrivateOrLoopbackIp(ip: string): boolean {
  const clean = ip.replace(/^::ffff:/i, "").replace(/^\[|\]$/g, "").trim().toLowerCase();
  if (!clean || clean === "local") return true;

  const ipv = isIP(clean);
  if (ipv === 4) {
    const parts = clean.split(".").map(Number);
    if (parts.length !== 4 || parts.some((p) => Number.isNaN(p) || p < 0 || p > 255)) {
      return true;
    }
    return isPrivateIpv4Parts(parts[0], parts[1], parts[2]);
  } else if (ipv === 6) {
    const words = parseIpv6Words(clean);
    if (!words) return true;
    // Unspecified (::)
    if (words.every((w) => w === 0)) return true;
    // Loopback (::1, 0:0:0:0:0:0:0:1, etc.)
    if (words.slice(0, 7).every((w) => w === 0) && words[7] === 1) return true;
    // Unique-local (fc00::/7)
    if ((words[0] & 0xfe00) === 0xfc00) return true;
    // Link-local (fe80::/10) and Site-local (fec0::/10)
    if ((words[0] & 0xfe00) === 0xfe00) return true;
    // Multicast (ff00::/8)
    if ((words[0] & 0xff00) === 0xff00) return true;
    // Discard prefix (100::/64)
    if (words[0] === 0x0100 && words[1] === 0 && words[2] === 0 && words[3] === 0) return true;
    // Documentation (2001:db8::/32) and Benchmarking (2001:2::/48)
    if (words[0] === 0x2001 && (words[1] === 0x0db8 || (words[1] === 0x0002 && words[2] === 0))) return true;
    // IPv4-mapped (::ffff:0:0/96) and IPv4-compatible (::/96)
    const isMapped = words.slice(0, 5).every((w) => w === 0) && words[5] === 0xffff;
    const isCompatible = words.slice(0, 6).every((w) => w === 0);
    if (isMapped || isCompatible) {
      const a = (words[6] >> 8) & 0xff;
      const b = words[6] & 0xff;
      const c = (words[7] >> 8) & 0xff;
      return isPrivateIpv4Parts(a, b, c);
    }
    return false;
  }
  // Not a valid IP literal: treat as local/invalid to prevent outbound requests with invalid targets
  return true;
}

export async function lookupCountryByIp(rawIp: string): Promise<string | null> {
  const ip = rawIp.replace(/^::ffff:/i, "").trim();
  if (!ip || ip === "local" || isPrivateOrLoopbackIp(ip)) {
    return null;
  }
  const cacheKey = ip;
  const nowMs = Date.now();
  const cached = ipCountryCache.get(cacheKey);
  if (cached && cached.expiresAt > nowMs) {
    return cached.country;
  }

  const ttlMs = 10 * 60_000;
  try {
    const url = `https://api.country.is/${encodeURIComponent(ip)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(1500) });
    if (res.ok) {
      const data: any = await res.json();
      const c = String(data?.country || "").trim().toUpperCase();
      if (/^[A-Z]{2}$/.test(c)) {
        setGeoCache(cacheKey, c, nowMs + ttlMs, nowMs);
        return c;
      }
    }
  } catch {
    // Fallback to geojs.io
  }

  try {
    const url = `https://get.geojs.io/v1/ip/country/${encodeURIComponent(ip)}.json`;
    const res = await fetch(url, { signal: AbortSignal.timeout(1500) });
    if (res.ok) {
      const data: any = await res.json();
      const c = String(data?.country || "").trim().toUpperCase();
      if (/^[A-Z]{2}$/.test(c)) {
        setGeoCache(cacheKey, c, nowMs + ttlMs, nowMs);
        return c;
      }
    }
  } catch {
    // Ignore geo lookup failure
  }

  return null;
}

export function countryFromTimezone(rawTz?: string | null): string | null {
  const tz = String(rawTz ?? "").trim().toLowerCase();
  if (!tz || tz === "utc" || tz === "etc/utc" || tz === "gmt") return null;
  if (tz.includes("london") || tz.includes("belfast") || tz.includes("guernsey") || tz.includes("jersey") || tz.includes("isle_of_man") || tz === "gb" || tz === "europe/uk") {
    return "GB";
  }
  if (tz.includes("dublin")) return "IE";
  if (tz.includes("zurich") || tz.includes("vaduz")) return "CH";
  if (tz.includes("stockholm")) return "SE";
  if (tz.includes("oslo")) return "NO";
  if (tz.includes("copenhagen")) return "DK";
  if (tz.includes("warsaw")) return "PL";
  if (tz.includes("prague")) return "CZ";
  if (tz.includes("bucharest")) return "RO";
  if (tz.includes("sofia")) return "BG";
  if (tz.includes("istanbul")) return "TR";
  if (tz.startsWith("europe/")) return "DE";
  if (
    tz.includes("toronto") ||
    tz.includes("vancouver") ||
    tz.includes("montreal") ||
    tz.includes("edmonton") ||
    tz.includes("winnipeg") ||
    tz.includes("halifax") ||
    tz.includes("st_johns") ||
    tz.includes("regina")
  ) {
    return "CA";
  }
  if (tz.includes("sao_paulo") || tz.includes("fortaleza") || tz.includes("recife") || tz.includes("manaus") || tz.includes("belem")) {
    return "BR";
  }
  if (tz.includes("mexico") || tz.includes("cancun") || tz.includes("tijuana") || tz.includes("monterrey")) {
    return "MX";
  }
  if (tz.startsWith("america/") || tz.startsWith("us/") || tz === "pacific/honolulu") {
    return "US";
  }
  if (tz.startsWith("australia/")) return "AU";
  if (tz.includes("auckland") || tz.includes("chatham")) return "NZ";
  if (tz.includes("tokyo")) return "JP";
  if (tz.includes("seoul")) return "KR";
  if (tz.includes("singapore")) return "SG";
  if (tz.includes("hong_kong")) return "HK";
  if (tz.includes("taipei")) return "TW";
  if (tz.includes("kolkata") || tz.includes("calcutta")) return "IN";
  if (tz.includes("dubai")) return "AE";
  if (tz.includes("riyadh")) return "SA";
  if (tz.includes("johannesburg")) return "ZA";
  return null;
}

export async function resolvePricingForRequest(
  c: Context,
  bodyOverride?: { country?: string; currency?: string; trustProxy?: boolean; allowQueryOverride?: boolean }
): Promise<LocalizedPlanPricing> {
  const allowQuery =
    bodyOverride?.allowQueryOverride ??
    (c.req.method === "GET" && (c.req.path === "/api/checkout-config" || c.req.path === "/api/pricing"));
  const queryCountry = (allowQuery ? c.req.query("country") : undefined) || bodyOverride?.country;
  const queryCurrency = (allowQuery ? c.req.query("currency") : undefined) || bodyOverride?.currency;

  if (queryCountry || queryCurrency) {
    return getPricingForCountryOrCurrency(queryCountry, queryCurrency);
  }

  const isCloudProxyEnv = Boolean(
    bodyOverride?.trustProxy ||
      process.env.TRUST_PROXY === "1" ||
      process.env.RENDER ||
      process.env.RENDER_SERVICE_ID ||
      process.env.RAILWAY_ENVIRONMENT ||
      process.env.RAILWAY_PROJECT_ID ||
      process.env.RAILWAY_SERVICE_NAME ||
      process.env.RAILWAY_STATIC_URL ||
      process.env.RAILWAY_PUBLIC_DOMAIN
  );

  if (isCloudProxyEnv) {
    const trustCloudflareHeader =
      process.env.TRUST_CLOUDFLARE === "1" ||
      process.env.TRUST_CLOUDFLARE === "true" ||
      (!process.env.RAILWAY_ENVIRONMENT && !process.env.RENDER && process.env.TRUST_CLOUDFLARE !== "0");
    const headerCountry = trustCloudflareHeader ? c.req.header("cf-ipcountry") : undefined;

    if (headerCountry && /^[A-Za-z]{2}$/.test(headerCountry.trim()) && headerCountry.trim().toUpperCase() !== "XX") {
      return getPricingForCountryOrCurrency(headerCountry.trim().toUpperCase(), null);
    }
  }

  // Extract visitor IP from proxy headers when behind a trusted proxy
  let ip = "";
  if (isCloudProxyEnv) {
    const trustCloudflareIp =
      process.env.TRUST_CLOUDFLARE === "1" || process.env.TRUST_CLOUDFLARE === "true";
    const cfIp = trustCloudflareIp
      ? c.req.header("cf-connecting-ip")?.trim() || c.req.header("true-client-ip")?.trim() || ""
      : "";
    const xff = c.req.header("x-forwarded-for");
    const publicXff = xff
      ? xff
          .split(",")
          .map((s) => s.trim())
          .filter((s) => Boolean(s) && !isPrivateOrLoopbackIp(s))
          .at(-1) || ""
      : "";
    const realIp = c.req.header("x-real-ip")?.trim() || "";
    ip =
      (cfIp && !isPrivateOrLoopbackIp(cfIp) ? cfIp : "") ||
      publicXff ||
      (realIp && !isPrivateOrLoopbackIp(realIp) ? realIp : "");
  }
  if (!ip) {
    try {
      ip = getConnInfo(c).remote.address ?? "local";
    } catch {
      ip = "local";
    }
  }

  const tier1TzHint = allowQuery ? c.req.query("tz") : undefined;
  const tier1TzCountry = countryFromTimezone(tier1TzHint);
  if (tier1TzCountry && ["GB", "IE", "DE", "CH", "SE", "NO", "DK", "US", "CA", "AU", "NZ", "JP", "KR", "SG", "HK", "TW", "AE", "SA"].includes(tier1TzCountry)) {
    return getPricingForCountryOrCurrency(tier1TzCountry, null);
  }

  const lookedUp = await lookupCountryByIp(ip);
  if (lookedUp) {
    return getPricingForCountryOrCurrency(lookedUp, null);
  }

  const tzHint = allowQuery ? c.req.query("tz") : undefined;
  const tzCountry = countryFromTimezone(tzHint);
  if (tzCountry) {
    return getPricingForCountryOrCurrency(tzCountry, null);
  }

  const acceptLang = c.req.header("accept-language") || "";
  const regionMatch = acceptLang.match(/\b[a-z]{2,3}-([A-Z]{2})\b/i);
  if (regionMatch && regionMatch[1]) {
    const region = regionMatch[1].toUpperCase();
    if (region !== "XX") {
      return getPricingForCountryOrCurrency(region, null);
    }
  }

  return getPricingForCountryOrCurrency("GB", "gbp");
}

export function detectLeadDevice(c: Context, hintDevice?: string | null): string {
  const hint = String(hintDevice ?? "").trim();
  const hintLower = hint.toLowerCase();
  const ua = (c.req.header("user-agent") || "").toLowerCase();

  if (hint && !["pc", "mobile", "web"].includes(hintLower)) {
    return hint.slice(0, 64);
  }

  const isApp = hintLower === "pc" || hintLower === "mobile" || /tauri|sweepr|okhttp|cfnetwork/i.test(ua);

  if (hintLower === "mobile") {
    if (/iphone|ipad|ipod|cfnetwork|darwin/i.test(ua)) return "iPhone / iOS (App)";
    if (/android|okhttp|dalvik/i.test(ua)) return "Android (App)";
    return "Mobile App";
  }

  if (hintLower === "pc") {
    if (/macintosh|mac os x/i.test(ua)) return "macOS (App)";
    if (/linux/i.test(ua) && !/android/i.test(ua)) return "Linux (App)";
    return "Windows PC (App)";
  }

  if (/ipad/i.test(ua)) return isApp ? "iPad / iOS (App)" : "iPad / iOS";
  if (/iphone|ipod/i.test(ua)) return isApp ? "iPhone / iOS (App)" : "iPhone / iOS";
  if (/android/i.test(ua)) return isApp ? "Android (App)" : "Android";
  if (/cros/i.test(ua)) return "Chromebook";
  if (/windows/i.test(ua)) return isApp ? "Windows PC (App)" : "Windows PC";
  if (/macintosh|mac os x/i.test(ua)) return isApp ? "macOS (App)" : "macOS";
  if (/linux|x11/i.test(ua)) return isApp ? "Linux (App)" : "Linux";

  return hintLower === "web" ? "Web Browser" : "Windows PC";
}

