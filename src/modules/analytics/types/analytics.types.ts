export interface AnalyticsSummary {
  currency: string;
  mrr: string;
  activeSubscriptions: number;
  trialing: number;
  pastDue: number;
  newThisMonth: number;
  canceledThisMonth: number;
  renewalsNext30Days: number;
  overdueAmount: string;
}

export interface MrrPoint {
  label: string;
  mrr: string;
  currency?: string;
}

export interface ChurnPoint {
  label: string;
  canceled: number;
  churnRate: string;
}
