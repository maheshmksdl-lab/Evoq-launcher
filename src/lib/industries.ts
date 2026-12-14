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

/** A column of an industry's solutions menu: its heading and the solutions under it. */
type SolutionGroup = readonly [label: string, solutions: readonly Solution[]]

/*
 * Hospitality, Travel & F&B covers three businesses, so its solutions are kept by business
 * and shown in one column each. A name shared by several ("Billing & accounts", "Team &
 * training") is offered once, under its first group, with the apps of every repeat.
 */
const HOSPITALITY_GROUPS: readonly SolutionGroup[] = [
  [
    "Hospitality",
    [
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
    ],
  ],
  [
    "Travel",
    [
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
    ],
  ],
  [
    "F&B",
    [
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
  ],
]

/* Field Service, Facilities & Maintenance: one column per line of business. */
const FIELD_SERVICE_GROUPS: readonly SolutionGroup[] = [
  [
    "Field Service",
    [
      ["Service requests", ["desk", "serviceops"]],
      ["Online booking of service visits", ["bookings"]],
      ["Estimate, dispatch and visit", ["serviceops"]],
    ],
  ],
  [
    "Facilities",
    [
      ["Site requests", ["desk"]],
      ["Work, inspections and assignments", ["serviceops"]],
      ["Assets and service history by site", ["serviceops"]],
      ["Room and equipment booking", ["bookings"]],
      ["Amenity, court and venue booking", ["bookings"]],
    ],
  ],
  [
    "Maintenance",
    [
      // Equipment and asset maintenance
      ["Assets, warranty and service history", ["serviceops"]],
      ["Planned and corrective maintenance", ["serviceops"]],
      ["Job costs and margin", ["inventory", "billing"]],
    ],
  ],
]

/*
 * Construction, Engineering & Real Estate: one column per sector. Developers and builders
 * sit under Construction; agencies, brokers and property operations under Real Estate.
 */
const CONSTRUCTION_GROUPS: readonly SolutionGroup[] = [
  [
    "Construction",
    [
      // Construction companies and contractors
      ["Project coordination", ["projects"]],
      ["Tender and client enquiries", ["crm"]],
      ["Quotes for configured work", ["configx"]],
      ["Site requests and snags", ["desk"]],
      ["Materials and stock", ["inventory"]],
      ["Milestone invoices and payments", ["billing"]],
      ["Handover and maintenance", ["serviceops"]],
      ["Site crew training", ["hrms", "skillberry"]],
      // Developers and builders
      ["Buyer enquiries and follow up", ["crm"]],
      ["Launch campaigns", ["campaigns"]],
      ["Site visit and show unit booking", ["bookings"]],
      ["Unit layouts, finishes and options", ["configx"]],
      ["Buyer invoices and payments", ["billing"]],
      ["Build progress", ["projects"]],
      ["Handover and snag requests", ["desk", "serviceops"]],
    ],
  ],
  [
    "Engineering",
    [
      // Engineering firms
      ["Project delivery", ["projects"]],
      ["Client relationships and proposals", ["crm"]],
      ["Team records and learning", ["hrms", "skillberry"]],
      ["Client billing", ["billing"]],
      ["Materials for contractors", ["inventory"]],
      ["Site service visits", ["serviceops"]],
    ],
  ],
  [
    "Real Estate",
    [
      // Real estate agencies and brokers
      ["Property enquiries", ["crm"]],
      ["Online booking of viewings", ["bookings"]],
      ["Prospect communication", ["campaigns"]],
      ["Feedback after a viewing", ["surveys"]],
      ["Owner and tenant requests", ["desk"]],
      // Property operations
      ["Occupier requests", ["desk"]],
      ["Work orders, assets and service plans", ["serviceops"]],
      ["Room and equipment booking", ["bookings"]],
      ["Amenity and venue booking", ["bookings"]],
      ["Service charge invoices", ["billing"]],
      ["Contractors and vendors", ["serviceops"]],
    ],
  ],
]

/** Industries whose solutions menu is split into headed columns. */
export const SOLUTION_GROUPS: Partial<Record<Industry, readonly SolutionGroup[]>> = {
  hospitality: HOSPITALITY_GROUPS,
  "field-service": FIELD_SERVICE_GROUPS,
  construction: CONSTRUCTION_GROUPS,
}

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
  construction: CONSTRUCTION_GROUPS.flatMap(([, solutions]) => solutions),
  "field-service": FIELD_SERVICE_GROUPS.flatMap(([, solutions]) => solutions),
  hospitality: HOSPITALITY_GROUPS.flatMap(([, solutions]) => solutions),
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

/** One solution as the filter offers it: its name, every app that delivers it, and its column heading if any. */
export type IndustrySolution = { name: string; appIds: readonly string[]; group?: string }

/**
 * The chosen industry's solutions, in matrix order. A name that repeats (e.g. "Billing &
 * accounts" for hotels, travel and F&B) appears once, in its first group, with the apps of
 * every repeat.
 */
export function solutionsOf(industry: Industry | null): IndustrySolution[] {
  if (!industry) return []
  const groupOf = new Map<string, string>()
  for (const [label, solutions] of SOLUTION_GROUPS[industry] ?? []) {
    for (const [name] of solutions) if (!groupOf.has(name)) groupOf.set(name, label)
  }
  const byName = new Map<string, Set<string>>()
  for (const [name, appIds] of INDUSTRY_SOLUTIONS[industry]) {
    const ids = byName.get(name) ?? new Set<string>()
    for (const appId of appIds) ids.add(appId)
    byName.set(name, ids)
  }
  return [...byName].map(([name, ids]) => ({ name, appIds: [...ids], group: groupOf.get(name) }))
}
