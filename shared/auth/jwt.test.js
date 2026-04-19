import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, sign, createPublicKey } from "node:crypto";
import { verifyCognitoIdToken, __resetJwksCacheForTests } from "./jwt.js";

const ISSUER = "https://cognito-idp.us-east-1.amazonaws.com/us-east-1_Test";
const CLIENT_ID = "test-client-id";

function base64Url(buffer) {
  return Buffer.from(buffer).toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function createSignedToken({ privateKey, kid, claims }) {
  const header = { alg: "RS256", typ: "JWT", kid };
  const headerSegment = base64Url(JSON.stringify(header));
  const payloadSegment = base64Url(JSON.stringify(claims));
  const signingInput = `${headerSegment}.${payloadSegment}`;
  const signature = sign("RSA-SHA256", Buffer.from(signingInput, "utf8"), privateKey);
  return `${signingInput}.${base64Url(signature)}`;
}

function setupKey() {
  const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const jwk = { ...publicKey.export({ format: "jwk" }), kid: "test-kid", alg: "RS256", use: "sig" };
  return { jwk, privateKey };
}

function mockJwksFetch(jwks) {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({ keys: jwks })
  });
  return () => {
    globalThis.fetch = originalFetch;
  };
}

function validClaims(overrides = {}) {
  const now = Math.floor(Date.now() / 1000);
  return {
    iss: ISSUER,
    aud: CLIENT_ID,
    token_use: "id",
    sub: "user-123",
    email: "alice@example.com",
    exp: now + 3600,
    iat: now,
    ...overrides
  };
}

test("verifies a well-formed Cognito ID token", async () => {
  __resetJwksCacheForTests();
  const { jwk, privateKey } = setupKey();
  const restore = mockJwksFetch([jwk]);
  const token = createSignedToken({ privateKey, kid: jwk.kid, claims: validClaims() });

  try {
    const claims = await verifyCognitoIdToken(token, { issuer: ISSUER, clientId: CLIENT_ID });
    assert.equal(claims.sub, "user-123");
    assert.equal(claims.email, "alice@example.com");
  } finally {
    restore();
  }
});

test("rejects a token with a tampered payload", async () => {
  __resetJwksCacheForTests();
  const { jwk, privateKey } = setupKey();
  const restore = mockJwksFetch([jwk]);
  const token = createSignedToken({ privateKey, kid: jwk.kid, claims: validClaims() });
  const [header, , signature] = token.split(".");
  const forgedPayload = base64Url(JSON.stringify(validClaims({ sub: "attacker" })));
  const forged = `${header}.${forgedPayload}.${signature}`;

  try {
    await assert.rejects(
      () => verifyCognitoIdToken(forged, { issuer: ISSUER, clientId: CLIENT_ID }),
      /signature/i
    );
  } finally {
    restore();
  }
});

test("rejects a token signed by an unknown key", async () => {
  __resetJwksCacheForTests();
  const { jwk } = setupKey();
  const { privateKey: attackerKey } = setupKey();
  const restore = mockJwksFetch([jwk]);
  const token = createSignedToken({ privateKey: attackerKey, kid: jwk.kid, claims: validClaims() });

  try {
    await assert.rejects(
      () => verifyCognitoIdToken(token, { issuer: ISSUER, clientId: CLIENT_ID }),
      /signature/i
    );
  } finally {
    restore();
  }
});

test("rejects an expired token", async () => {
  __resetJwksCacheForTests();
  const { jwk, privateKey } = setupKey();
  const restore = mockJwksFetch([jwk]);
  const token = createSignedToken({
    privateKey,
    kid: jwk.kid,
    claims: validClaims({ exp: Math.floor(Date.now() / 1000) - 10 })
  });

  try {
    await assert.rejects(
      () => verifyCognitoIdToken(token, { issuer: ISSUER, clientId: CLIENT_ID }),
      /expired/i
    );
  } finally {
    restore();
  }
});

test("rejects a token with the wrong audience", async () => {
  __resetJwksCacheForTests();
  const { jwk, privateKey } = setupKey();
  const restore = mockJwksFetch([jwk]);
  const token = createSignedToken({
    privateKey,
    kid: jwk.kid,
    claims: validClaims({ aud: "some-other-client" })
  });

  try {
    await assert.rejects(
      () => verifyCognitoIdToken(token, { issuer: ISSUER, clientId: CLIENT_ID }),
      /audience/i
    );
  } finally {
    restore();
  }
});

test("rejects a token with the wrong issuer", async () => {
  __resetJwksCacheForTests();
  const { jwk, privateKey } = setupKey();
  const restore = mockJwksFetch([jwk]);
  const token = createSignedToken({
    privateKey,
    kid: jwk.kid,
    claims: validClaims({ iss: "https://evil.example.com/" })
  });

  try {
    await assert.rejects(
      () => verifyCognitoIdToken(token, { issuer: ISSUER, clientId: CLIENT_ID }),
      /issuer/i
    );
  } finally {
    restore();
  }
});

test("rejects access tokens (token_use=access) when expecting ID", async () => {
  __resetJwksCacheForTests();
  const { jwk, privateKey } = setupKey();
  const restore = mockJwksFetch([jwk]);
  const token = createSignedToken({
    privateKey,
    kid: jwk.kid,
    claims: validClaims({ token_use: "access" })
  });

  try {
    await assert.rejects(
      () => verifyCognitoIdToken(token, { issuer: ISSUER, clientId: CLIENT_ID }),
      /token_use/i
    );
  } finally {
    restore();
  }
});

test("accepts an audience array that includes the configured client ID", async () => {
  __resetJwksCacheForTests();
  const { jwk, privateKey } = setupKey();
  const restore = mockJwksFetch([jwk]);
  const token = createSignedToken({
    privateKey,
    kid: jwk.kid,
    claims: validClaims({ aud: [CLIENT_ID, "other"] })
  });

  try {
    const claims = await verifyCognitoIdToken(token, { issuer: ISSUER, clientId: CLIENT_ID });
    assert.deepEqual(claims.aud, [CLIENT_ID, "other"]);
  } finally {
    restore();
  }
});

test("refreshes JWKS when a fresh token presents an unknown kid", async () => {
  __resetJwksCacheForTests();
  const firstKey = setupKey();
  const secondKey = setupKey();
  const keyA = { ...firstKey.jwk, kid: "kid-1" };
  const keyB = { ...secondKey.jwk, kid: "kid-2" };
  let callCount = 0;
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    callCount += 1;
    return {
      ok: true,
      json: async () => ({
        keys: callCount === 1 ? [keyA] : [keyA, keyB]
      })
    };
  };

  try {
    const tokenA = createSignedToken({
      privateKey: firstKey.privateKey,
      kid: "kid-1",
      claims: validClaims()
    });
    await verifyCognitoIdToken(tokenA, { issuer: ISSUER, clientId: CLIENT_ID });
    assert.equal(callCount, 1);

    const tokenB = createSignedToken({
      privateKey: secondKey.privateKey,
      kid: "kid-2",
      claims: validClaims()
    });
    const claims = await verifyCognitoIdToken(tokenB, { issuer: ISSUER, clientId: CLIENT_ID });
    assert.equal(claims.sub, "user-123");
    assert.equal(callCount, 2);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
