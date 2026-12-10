export const industries = [
  { id: "healthcare", name: "Healthcare", sub: "Connected care workflows" },
  { id: "manufacturing", name: "Manufacturing", sub: "From enquiry to the field" },
  { id: "hospitality", name: "Hospitality, Travel & F&B", sub: "Guests, bookings and service" },
  { id: "field-service", name: "Field Service, Facilities & Maintenance", sub: "Dispatch, assets and upkeep" },
  { id: "financial-services", name: "Financial Services", sub: "Clients, follow-ups and service" },
  { id: "construction", name: "Construction, Engineering & Real Estate", sub: "Projects, technical work and property" },
] as const

export type Industry = (typeof industries)[number]["id"]

/** One solution an industry needs, and the EVOQ products (app ids) that deliver it. */
type Solution = readonly [name: string, appIds: readonly string[]]

/*
 * The industry → solution → product matrix. App ids without a launcher card yet
 * (analytics, surveys, loyalty, pos) are kept so they light up once those apps ship.
 */
export const INDUSTRY_SOLUTIONS: Record<Industry, readonly Solution[]> = {
  healthcare: [
    ["Patient Relationships", ["crm"]],
    ["Practice Operations", ["healthcare-pms", "healthcare"]],
    ["Patient Engagement", ["campaigns"]],
    ["Patient Access & Payments", ["bookings", "billing"]],
    ["Growth and Insights", ["analytics"]],
  ],
  manufacturing: [
    ["Enquiries and Customer Relationships", ["crm", "campaigns"]],
    ["Configuration and Quotes", ["configx", "crm"]],
    ["Orders and Invoicing", ["billing", "crm"]],
    ["Production and Delivery", ["projects"]],
    ["Stock and Supply", ["inventory"]],
    ["Installation and Service", ["serviceops", "desk"]],
    ["Customer Support", ["desk", "serviceops"]],
    ["Plant and Field Teams", ["projects", "bookings"]],
    ["Connected to Your Systems", ["sync"]],
  ],
  construction: [
    // Construction companies and contractors
    ["Project coordination", ["projects"]],
    ["Tender and client enquiries", ["crm"]],
    ["Quotes for configured work", ["configx"]],
    ["Site requests and snags", ["desk"]],
    ["Materials and stock", ["inventory"]],
    ["Milestone invoices and payments", ["billing"]],
    ["Handover and maintenance", ["serviceops"]],
    ["Site crew training", ["hrms", "skillberry"]],
    // Engineering firms
    ["Project delivery", ["projects"]],
    ["Client relationships and proposals", ["crm"]],
    ["Team records and learning", ["hrms", "skillberry"]],
    ["Client billing", ["billing"]],
    ["Materials for contractors", ["inventory"]],
    ["Site service visits", ["serviceops"]],
    // Real estate agencies and brokers
    ["Property enquiries", ["crm"]],
    ["Online booking of viewings", ["bookings"]],
    ["Prospect communication", ["campaigns"]],
    ["Feedback after a viewing", ["surveys"]],
    ["Owner and tenant requests", ["desk"]],
    // Developers and builders
    ["Buyer enquiries and follow up", ["crm"]],
    ["Launch campaigns", ["campaigns"]],
    ["Site visit and show unit booking", ["bookings"]],
    ["Unit layouts, finishes and options", ["configx"]],
    ["Buyer invoices and payments", ["billing"]],
    ["Build progress", ["projects"]],
    ["Handover and snag requests", ["desk", "serviceops"]],
    // Property operations
    ["Occupier requests", ["desk"]],
    ["Work orders, assets and service plans", ["serviceops"]],
    ["Room and equipment booking", ["bookings"]],
    ["Amenity and venue booking", ["bookings"]],
    ["Service charge invoices", ["billing"]],
    ["Contractors and vendors", ["serviceops"]],
  ],
  "field-service": [
    // Field service
    ["Service requests", ["desk", "serviceops"]],
    ["Online booking of service visits", ["bookings"]],
    ["Estimate, dispatch and visit", ["serviceops"]],
    // Facilities management
    ["Site requests", ["desk"]],
    ["Work, inspections and assignments", ["serviceops"]],
    ["Assets and service history by site", ["serviceops"]],
    ["Room and equipment booking", ["bookings"]],
    ["Amenity, court and venue booking", ["bookings"]],
    // Equipment and asset maintenance
    ["Assets, warranty and service history", ["serviceops"]],
    ["Planned and corrective maintenance", ["serviceops"]],
    ["Job costs and margin", ["inventory", "billing"]],
  ],
  hospitality: [
    // Hotels & resorts
    ["Guest relationships", ["crm"]],
    ["Space & appointment bookings", ["bookings"]],
    ["Events & groups", ["projects", "bookings", "billing"]],
    ["Guest requests", ["desk"]],
    ["Property upkeep", ["serviceops"]],
    ["Stock & supplies", ["inventory"]],
    ["Billing & accounts", ["billing"]],
    ["Team & training", ["hrms", "skillberry"]],
    ["Guest engagement", ["campaigns", "surveys", "loyalty"]],
    // Travel & tour operators
    ["Enquiry management", ["crm"]],
    ["Traveller records", ["crm"]],
    ["Consultation bookings", ["bookings"]],
    ["Trip preparation", ["projects"]],
    ["Group tours & events", ["projects", "bookings"]],
    ["Traveller support", ["desk"]],
    ["Billing & accounts", ["billing"]],
    ["Team & guide training", ["hrms", "skillberry"]],
    ["Trip packages & quotes", ["configx"]],
    ["Agents & suppliers", ["serviceops"]],
    ["Post-trip engagement", ["campaigns", "surveys", "loyalty"]],
    // F&B: restaurants & cafés
    ["Customer relationships", ["crm"]],
    ["Point of sale", ["pos"]],
    ["Private dining & events", ["projects", "bookings"]],
    ["Customer requests", ["desk"]],
    ["Stock & ingredients", ["inventory"]],
    ["Kitchen equipment upkeep", ["serviceops"]],
    ["Billing & accounts", ["billing"]],
    ["Team & training", ["hrms", "skillberry"]],
    ["Customer engagement", ["campaigns", "surveys", "loyalty"]],
  ],
  "financial-services": [
    // Banking & lending
    ["Customer relationships", ["crm"]],
    ["Service requests", ["desk"]],
    ["Internal coordination", ["projects"]],
    ["Customer engagement", ["campaigns", "surveys"]],
    // Insurance & brokerages
    ["Prospect management", ["crm"]],
    ["Client communication", ["desk"]],
    ["Service coordination", ["projects"]],
    ["Renewal-related engagement", ["campaigns"]],
    ["Customer feedback", ["surveys"]],
    // Wealth management & financial advisory
    ["Client relationships", ["crm"]],
    ["Appointment coordination", ["bookings"]],
    ["Ongoing communication", ["campaigns", "desk"]],
    ["Service requests", ["desk"]],
    ["Client feedback", ["surveys"]],
  ],
}

const byIndustry = <T,>(make: (industry: Industry) => T) =>
  Object.fromEntries(industries.map(({ id }) => [id, make(id)])) as unknown as Record<Industry, T>

/** Apps that serve each industry: every app with at least one solution in it, in matrix order. */
export const INDUSTRY_APPS: Record<Industry, readonly string[]> = byIndustry((industry) => [
  ...new Set(INDUSTRY_SOLUTIONS[industry].flatMap(([, appIds]) => appIds)),
])

/** One solution as the filter offers it: its name and every app that delivers it. */
export type IndustrySolution = { name: string; appIds: readonly string[] }

/**
 * The solutions of the chosen industries, in industry then matrix order. A name that repeats,
 * within one industry (e.g. "Billing & accounts" for hotels, travel and F&B) or across several,
 * appears once with the apps of every repeat.
 */
export function solutionsOf(selected: readonly Industry[]): IndustrySolution[] {
  const byName = new Map<string, Set<string>>()
  for (const { id } of industries) {
    if (!selected.includes(id)) continue
    for (const [name, appIds] of INDUSTRY_SOLUTIONS[id]) {
      const ids = byName.get(name) ?? new Set<string>()
      for (const appId of appIds) ids.add(appId)
      byName.set(name, ids)
    }
  }
  return [...byName].map(([name, ids]) => ({ name, appIds: [...ids] }))
}
