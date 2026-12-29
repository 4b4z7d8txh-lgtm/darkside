/**
 * Counts requests in memory, one window at a time. When a window ends, everything about it is
 * forgotten. Each server process counts for itself.
 */
export class Limiter {
  private started = 0;
  private total = 0;
  private readonly clients = new Map<string, number>();

  constructor(
    private readonly rules: { windowMs: number; perClient: number; overall: number },
  ) {}

  allow(client: string, now: number): boolean {
    const { windowMs, perClient, overall } = this.rules;
    if (now - this.started >= windowMs) {
      this.started = now;
      this.total = 0;
      this.clients.clear();
    }
    const count = this.clients.get(client) ?? 0;
    if (count >= perClient || this.total >= overall) return false;
    this.clients.set(client, count + 1);
    this.total += 1;
    return true;
  }
}
