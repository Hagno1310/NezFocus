import { Injectable } from '@nestjs/common';
import { rateLimited } from '../../common/app-error.js';
import { KeyValueStore } from '../../redis/key-value-store.js';

const FAILS_PER_ACCOUNT_IP = 5;
const ACCOUNT_IP_WINDOW = 10 * 60;
const BLOCK_SECONDS = 10 * 60;
const FAILS_PER_IP = 20;
const IP_WINDOW = 60 * 60;

export type LoginAttempt = {
  // Wrong password or no such account.
  failed(): Promise<void>;
  // Right password: the attempt gives its slots back.
  succeeded(): Promise<void>;
};

// REQ-AUTH-02, also the admin web (REQ-ADMIN-01). No account lockout: limits are per
// (email, IP) and per IP, never per account alone. `scope` keeps each sign-in's counters apart.
@Injectable()
export class LoginLimiter {
  constructor(private readonly kv: KeyValueStore) {}

  // Throws 40029 when the caller must wait.
  async begin(scope: string, email: string, ip: string): Promise<LoginAttempt> {
    const pairKey = `${scope}:fail:${email}:${ip}`;
    const blockKey = `${scope}:block:${email}:${ip}`;
    const ipKey = `${scope}:fail-ip:${ip}`;

    const block = await this.kv.peek(blockKey);
    if (block.count > 0) throw rateLimited(block.resetIn);

    // Each attempt takes its slot before the password is checked, so parallel requests
    // cannot slip past the limits.
    const perIp = await this.kv.increment(ipKey, IP_WINDOW);
    if (perIp.count > FAILS_PER_IP) throw rateLimited(perIp.resetIn);
    const perPair = await this.kv.increment(pairKey, ACCOUNT_IP_WINDOW);
    if (perPair.count > FAILS_PER_ACCOUNT_IP) {
      await this.kv.decrement(ipKey);
      throw rateLimited(await this.blockPair(blockKey));
    }

    return {
      failed: async () => {
        // AC3: the 5th wrong try starts a full 10-minute wait.
        if (perPair.count === FAILS_PER_ACCOUNT_IP)
          await this.blockPair(blockKey);
      },
      succeeded: async () => {
        await this.kv.delete(pairKey);
        await this.kv.decrement(ipKey);
      },
    };
  }

  // Returns the seconds left on the block (an earlier parallel request may have set it).
  private async blockPair(blockKey: string) {
    const existing = await this.kv.peek(blockKey);
    if (existing.count > 0) return existing.resetIn;
    await this.kv.set(blockKey, '1', BLOCK_SECONDS);
    return BLOCK_SECONDS;
  }
}
