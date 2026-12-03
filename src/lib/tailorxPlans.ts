/*
 * TailorX packages for the landing page, read from the same place the app reads them: the TailorX API's /config
 * (the developer edits packages in the app's admin console → Packages). The page is refreshed from it every
 * 5 minutes, so a price or limit changed in the app shows here too. If the API cannot be reached, the built-in
 * packages below (the app's defaults, tailor-management: src/constants/plans.ts) are shown.
 */

const API = "https://tailor-management-api-2026-fxdbbtgaarc9gfb9.southeastasia-01.azurewebsites.net/api";
/** seconds between refreshes of the prices */
export const PLANS_REVALIDATE = 300;

type PlanId = "FREE" | "BASIC" | "PRO";
type Feature = "invoicePdf" | "digitalInvoice" | "jobSheetPdf" | "referenceImages" | "staffPayroll" | "reports" | "staffPdf" | "analytics" | "prioritySupport";
type Limits = { clients: number; orders: number; staff: number };
type PlanEdit = { name?: string; tagline?: string; priceMonthly?: number; limits?: Partial<Limits>; features?: Feature[]; known?: Feature[] };

export type TxPlan = {
  id: PlanId;
  name: string;
  note: string;
  /** monthly price in PKR */
  monthly: number;
  items: string[];
  popular?: boolean;
  icon: "spool" | "machine" | "crown";
};

const ORDER: PlanId[] = ["FREE", "BASIC", "PRO"];

/** the app's built-in packages */
const BASE: Record<PlanId, { name: string; tagline: string; priceMonthly: number; limits: Limits; features: Feature[] }> = {
  FREE: { name: "Free", tagline: "Start small, try the app", priceMonthly: 0, limits: { clients: 30, orders: 30, staff: 2 }, features: ["invoicePdf"] },
  BASIC: {
    name: "Standard", tagline: "For a growing tailor shop", priceMonthly: 300, limits: { clients: 300, orders: 500, staff: 6 },
    features: ["invoicePdf", "digitalInvoice", "jobSheetPdf", "referenceImages", "staffPayroll", "reports"],
  },
  PRO: {
    name: "Premium", tagline: "Unlimited, with full analysis", priceMonthly: 700, limits: { clients: -1, orders: -1, staff: -1 },
    features: ["invoicePdf", "digitalInvoice", "jobSheetPdf", "referenceImages", "staffPayroll", "reports", "staffPdf", "analytics", "prioritySupport"],
  },
};

/** features in the order the page lists them, with short labels */
const FEATURES: [Feature, string][] = [
  ["invoicePdf", "Customer invoice PDF"],
  ["digitalInvoice", "Digital invoice"],
  ["jobSheetPdf", "Job sheet PDF"],
  ["referenceImages", "Reference pictures"],
  ["staffPayroll", "Employee hisaab"],
  ["reports", "Business reports"],
  ["staffPdf", "Employee PDF, profile & ID card"],
  ["analytics", "Data analysis dashboard"],
  ["prioritySupport", "Priority support"],
];
/** features that existed before the admin console remembered which features it knew (same rule as the app) */
const LEGACY: Feature[] = ["invoicePdf", "jobSheetPdf", "referenceImages", "staffPayroll", "reports", "staffPdf", "analytics", "prioritySupport"];

const ICONS: Record<PlanId, TxPlan["icon"]> = { FREE: "spool", BASIC: "machine", PRO: "crown" };

const count = (n: number, one: string, many: string) => (n < 0 ? `Unlimited ${many}` : `${n.toLocaleString("en-PK")} ${n === 1 ? one : many}`);

/** Same merge as the app (AppConfigContext applyLive / mergedFeatures). */
function build(edits: Partial<Record<PlanId, PlanEdit>>): TxPlan[] {
  return ORDER.map((id) => {
    const b = BASE[id];
    const e = edits[id] ?? {};
    const limits = { ...b.limits, ...e.limits };
    let features = b.features;
    if (e.features) {
      const known = e.known ?? LEGACY;
      features = [...e.features, ...b.features.filter((f) => !known.includes(f) && !e.features!.includes(f))];
    }
    return {
      id,
      name: e.name || b.name,
      note: e.tagline || b.tagline,
      monthly: id === "FREE" ? 0 : Number(e.priceMonthly ?? b.priceMonthly) || 0,
      items: [
        count(limits.clients, "client", "clients"),
        count(limits.orders, "order", "orders"),
        count(limits.staff, "employee", "employees"),
        ...FEATURES.filter(([f]) => features.includes(f)).map(([, label]) => label),
      ],
      popular: id === "BASIC",
      icon: ICONS[id],
    };
  });
}

export async function getTailorxPlans(): Promise<TxPlan[]> {
  try {
    const res = await fetch(`${API}/config`, { next: { revalidate: PLANS_REVALIDATE }, signal: AbortSignal.timeout(6000) });
    if (!res.ok) throw new Error(String(res.status));
    const body = await res.json();
    const edits = (body?.data ?? body)?.planEdits;
    return build(edits && typeof edits === "object" ? edits : {});
  } catch {
    return build({});
  }
}
