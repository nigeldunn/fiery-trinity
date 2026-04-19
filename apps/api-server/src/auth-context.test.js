import test from "node:test";
import assert from "node:assert/strict";
import { createAuthContext } from "./auth-context.js";

test("accepts trusted internal web calls", async () => {
  const context = await createAuthContext({
    authorization: "Bearer fiery-trinity-dev-internal-token",
    "x-fiery-user-id": "usr_test"
  });

  assert.deepEqual(context, {
    actorType: "user",
    authMethod: "internal_service",
    userId: "usr_test",
    scopes: ["web:trusted"]
  });
});

test("rejects missing user context on internal calls", async () => {
  assert.equal(
    await createAuthContext({
      authorization: "Bearer fiery-trinity-dev-internal-token"
    }),
    null
  );
});
