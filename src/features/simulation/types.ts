import type { IsoDateString } from "@/types/api";

/**
 * Simulation clock, normalised by `simulationApi` (the endpoint is not built yet, so the exact
 * field names are guessed from the design document §4.3 and read tolerantly).
 */
export interface SimulationClock {
  /** The simulated "now" the billing engine uses. */
  simulatedNow: IsoDateString;
  /** Real server time, if the API returns it. */
  realNow: IsoDateString | null;
  /** True when the clock is ahead of real time. */
  isSimulated: boolean;
}

/** What one billing run did. Missing counts are 0. */
export interface BillingRunResult {
  renewed: number;
  trialsEnded: number;
  invoicesCreated: number;
  overdue: number;
  pastDue: number;
}

/** Result of POST /simulation/clock, POST /simulation/run-billing or DELETE /simulation/clock. */
export interface SimulationActionResult {
  clock: SimulationClock | null;
  run: BillingRunResult | null;
}

/** POST /simulation/clock body (design document §4.3). */
export interface AdvanceClockInput {
  advanceDays: number;
}
