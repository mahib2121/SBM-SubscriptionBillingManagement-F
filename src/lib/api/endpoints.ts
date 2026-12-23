/**
 * The auth paths below match the implemented Express backend.
 * The remaining paths follow the approved system design contract and are
 * centralized here so they can be corrected in one place if route names change.
 */
export const ENDPOINTS = {
  AUTH: {
    REGISTER: "/auth/register",
    LOGIN: "/auth/login",
    ME: "/auth/me",
    REFRESH_TOKEN: "/auth/refresh-token",
    LOGOUT: "/auth/logout",
  },
  MERCHANT: {
    DETAIL: "/merchant",
    UPDATE: "/merchant",
  },
  MEMBERS: {
    LIST: "/members",
    CREATE: "/members",
    DETAIL: (id: string) => `/members/${encodeURIComponent(id)}`,
    UPDATE: (id: string) => `/members/${encodeURIComponent(id)}`,
    DELETE: (id: string) => `/members/${encodeURIComponent(id)}`,
  },
  PRODUCTS: {
    LIST: "/products",
    CREATE: "/products",
    DETAIL: (id: string) => `/products/${encodeURIComponent(id)}`,
    UPDATE: (id: string) => `/products/${encodeURIComponent(id)}`,
    DELETE: (id: string) => `/products/${encodeURIComponent(id)}`,
  },
  PLANS: {
    LIST: "/plans",
    CREATE: "/plans",
    DETAIL: (id: string) => `/plans/${encodeURIComponent(id)}`,
    UPDATE: (id: string) => `/plans/${encodeURIComponent(id)}`,
    ARCHIVE: (id: string) => `/plans/${encodeURIComponent(id)}/archive`,
  },
  CUSTOMERS: {
    LIST: "/customers",
    CREATE: "/customers",
    DETAIL: (id: string) => `/customers/${encodeURIComponent(id)}`,
    UPDATE: (id: string) => `/customers/${encodeURIComponent(id)}`,
    SUBSCRIPTIONS: (id: string) =>
      `/customers/${encodeURIComponent(id)}/subscriptions`,
  },
  SUBSCRIPTIONS: {
    LIST: "/subscriptions",
    CREATE: "/subscriptions",
    DETAIL: (id: string) => `/subscriptions/${encodeURIComponent(id)}`,
    CANCEL: (id: string) => `/subscriptions/${encodeURIComponent(id)}/cancel`,
    PAUSE: (id: string) => `/subscriptions/${encodeURIComponent(id)}/pause`,
    RESUME: (id: string) => `/subscriptions/${encodeURIComponent(id)}/resume`,
  },
  INVOICES: {
    LIST: "/invoices",
    DETAIL: (id: string) => `/invoices/${encodeURIComponent(id)}`,
    PDF: (id: string) => `/invoices/${encodeURIComponent(id)}/pdf`,
    SEND: (id: string) => `/invoices/${encodeURIComponent(id)}/send`,
    VOID: (id: string) => `/invoices/${encodeURIComponent(id)}/void`,
    PAY_LINK: (id: string) => `/invoices/${encodeURIComponent(id)}/pay-link`,
  },
  PAYMENTS: {
    LIST: "/payments",
    RECORD_FOR_INVOICE: (invoiceId: string) =>
      `/invoices/${encodeURIComponent(invoiceId)}/payments`,
  },
  GATEWAYS: {
    DETAIL: (gateway: string) => `/gateways/${encodeURIComponent(gateway)}`,
    UPDATE: (gateway: string) => `/gateways/${encodeURIComponent(gateway)}`,
  },
  ANALYTICS: {
    SUMMARY: "/analytics/summary",
    MRR: "/analytics/mrr",
    CHURN: "/analytics/churn",
  },
  ACTIVITY: {
    LIST: "/activity",
  },
} as const;

export type Endpoints = typeof ENDPOINTS;

export default ENDPOINTS;
