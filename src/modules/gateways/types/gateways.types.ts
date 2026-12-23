export interface GatewayConfig {
  gateway?: string;
  storeId?: string | null;
  isSandbox?: boolean;
  isActive?: boolean;
  /** Optional flags: secrets are never returned by the API. */
  hasSecret?: boolean;
  hasStorePassword?: boolean;
  updatedAt?: string;
}

export interface GatewayConfigPayload {
  storeId: string;
  storePassword?: string;
  isSandbox: boolean;
  isActive: boolean;
}
