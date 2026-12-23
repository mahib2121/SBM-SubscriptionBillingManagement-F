type TokenListener = (token: string | null) => void;

let accessToken: string | null = null;
let sessionExpired = false;
const tokenListeners = new Set<TokenListener>();
const expiredListeners = new Set<() => void>();

/**
 * Access tokens live in memory only. Refresh tokens stay in the API's
 * httpOnly cookie and are never read by frontend code.
 */
export const tokenStore = {
  get(): string | null {
    return accessToken;
  },
  set(token: string): void {
    accessToken = token;
    sessionExpired = false;
    tokenListeners.forEach((listener) => listener(token));
  },
  clear(options: { expired?: boolean } = {}): void {
    accessToken = null;
    sessionExpired = options.expired ?? false;
    tokenListeners.forEach((listener) => listener(null));
    if (options.expired) expiredListeners.forEach((listener) => listener());
  },
  isSessionExpired(): boolean {
    return sessionExpired;
  },
  subscribe(listener: TokenListener): () => void {
    tokenListeners.add(listener);
    return () => tokenListeners.delete(listener);
  },
  onExpired(listener: () => void): () => void {
    expiredListeners.add(listener);
    return () => expiredListeners.delete(listener);
  },
};
