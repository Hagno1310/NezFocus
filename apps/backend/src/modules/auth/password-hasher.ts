import { Injectable } from '@nestjs/common';
import { hash, verify } from '@node-rs/argon2';

// SRS 8.2: Argon2id (the library default). Its own class so unit tests can skip the slow hash.
@Injectable()
export class PasswordHasher {
  hash(password: string): Promise<string> {
    return hash(password);
  }

  verify(passwordHash: string, password: string): Promise<boolean> {
    return verify(passwordHash, password);
  }
}

const dummyHashes = new WeakMap<PasswordHasher, Promise<string>>();

// Hashes even when there is no account to compare with, so timing does not reveal which
// emails are registered (REQ-AUTH-02, REQ-ADMIN-01).
export async function verifyAccountPassword(
  hasher: PasswordHasher,
  passwordHash: string | null | undefined,
  password: string,
): Promise<boolean> {
  if (passwordHash) return hasher.verify(passwordHash, password);
  let dummy = dummyHashes.get(hasher);
  if (!dummy) dummyHashes.set(hasher, (dummy = hasher.hash('no-such-account')));
  await hasher.verify(await dummy, password);
  return false;
}
