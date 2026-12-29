import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  clearFailedLogins,
  createAdminSessionToken,
  hashPassword,
  isLoginRateLimited,
  recordFailedLogin,
  verifyAdminSessionToken,
  verifyPassword,
} from './adminAuth';

describe('adminAuth password hashing', () => {
  it('hashes with scrypt and verifies valid vs wrong passwords', async () => {
    const hash = await hashPassword('RahasiaKuat#2026');
    assert.ok(hash.startsWith('scrypt:'));
    assert.equal(await verifyPassword('RahasiaKuat#2026', hash), true);
    assert.equal(await verifyPassword('salah', hash), false);
    assert.equal(await verifyPassword('RahasiaKuat#2026', 'invalid-hash'), false);
    assert.equal(await verifyPassword('', hash), false);
  });

  it('produces different salts for the same password', async () => {
    const h1 = await hashPassword('SamePassword123');
    const h2 = await hashPassword('SamePassword123');
    assert.notEqual(h1, h2);
  });
});

describe('adminAuth session token signing', () => {
  it('creates and verifies valid HMAC-SHA256 session tokens', () => {
    const { token, expiresAt } = createAdminSessionToken({
      userId: 42,
      uid: 'local:testuser',
      username: 'testuser',
      email: 'testuser@local.goldengemilang',
      role: 'editor',
    });
    assert.ok(token.startsWith('gg.'));
    assert.ok(expiresAt > Date.now());
    const decoded = verifyAdminSessionToken(token);
    assert.ok(decoded);
    assert.equal(decoded.userId, 42);
    assert.equal(decoded.username, 'testuser');
    assert.equal(decoded.role, 'editor');
  });

  it('rejects tampered tokens and malformed values', () => {
    const { token } = createAdminSessionToken({
      userId: 7,
      uid: 'local:ops',
      username: 'ops',
      email: 'ops@local.goldengemilang',
      role: 'editor',
    });
    const parts = token.split('.');
    const tamperedSig = `${parts[0]}.${parts[1]}.${parts[2]}x`;
    assert.equal(verifyAdminSessionToken(tamperedSig), null);

    const forgedPayload = Buffer.from(
      JSON.stringify({
        userId: 1,
        uid: 'local:hacker',
        username: 'hacker',
        email: 'h@x',
        role: 'administrator',
        exp: Date.now() + 60_000,
      }),
      'utf8'
    ).toString('base64url');
    assert.equal(verifyAdminSessionToken(`gg.${forgedPayload}.${parts[2]}`), null);
    assert.equal(verifyAdminSessionToken('not-a-token'), null);
  });
});

describe('adminAuth rate limiter', () => {
  it('blocks after repeated failures and clears on success', () => {
    const key = `test-ip:${Date.now()}`;
    clearFailedLogins(key);
    assert.equal(isLoginRateLimited(key), false);
    for (let i = 0; i < 8; i += 1) {
      recordFailedLogin(key);
    }
    assert.equal(isLoginRateLimited(key), true);
    clearFailedLogins(key);
    assert.equal(isLoginRateLimited(key), false);
  });
});
