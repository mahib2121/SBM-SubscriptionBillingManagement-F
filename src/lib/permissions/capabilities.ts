export type Role = "OWNER" | "ADMIN" | "FINANCE" | "VIEWER";

export type Capability =
  | "dashboard.view"
  | "products.view"
  | "products.manage"
  | "plans.view"
  | "plans.manage"
  | "customers.view"
  | "customers.manage"
  | "subscriptions.view"
  | "subscriptions.manage"
  | "invoices.view"
  | "invoices.manage"
  | "invoices.void"
  | "payments.view"
  | "payments.record"
  | "analytics.view"
  | "team.manage"
  | "settings.manage"
  | "gateways.manage"
  | "activity.view";

const VIEW_CAPABILITIES: Capability[] = [
  "dashboard.view",
  "products.view",
  "plans.view",
  "customers.view",
  "subscriptions.view",
  "invoices.view",
  "payments.view",
  "analytics.view",
  "activity.view",
];

const CAPABILITIES: Record<Role, ReadonlySet<Capability>> = {
  OWNER: new Set<Capability>([
    ...VIEW_CAPABILITIES,
    "products.manage",
    "plans.manage",
    "customers.manage",
    "subscriptions.manage",
    "invoices.manage",
    "invoices.void",
    "payments.record",
    "team.manage",
    "settings.manage",
    "gateways.manage",
  ]),
  ADMIN: new Set<Capability>([
    ...VIEW_CAPABILITIES,
    "products.manage",
    "plans.manage",
    "customers.manage",
    "subscriptions.manage",
    "invoices.manage",
  ]),
  FINANCE: new Set<Capability>([
    ...VIEW_CAPABILITIES,
    "invoices.void",
    "payments.record",
  ]),
  VIEWER: new Set<Capability>(VIEW_CAPABILITIES),
};

export function can(role: Role | null | undefined, capability: Capability): boolean {
  if (!role) return false;
  return CAPABILITIES[role]?.has(capability) ?? false;
}

export const ROLE_LABELS: Record<Role, string> = {
  OWNER: "Owner",
  ADMIN: "Admin",
  FINANCE: "Finance",
  VIEWER: "Viewer",
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  OWNER: "Full access, including team, settings and payment gateways.",
  ADMIN: "Manage products, plans, customers, subscriptions and invoices.",
  FINANCE: "View records, record payments, void invoices and view analytics.",
  VIEWER: "Read-only access to dashboards and business records.",
};

export const ALL_ROLES: Role[] = ["OWNER", "ADMIN", "FINANCE", "VIEWER"];
