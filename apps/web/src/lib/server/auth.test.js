import test from "node:test";
import assert from "node:assert/strict";
import { getServerAuthInfo } from "./auth.js";

test("server auth exposes sqlite persistence info", async () => {
  const info = await getServerAuthInfo();

  assert.equal(info.driver, "sqlite");
  assert.match(info.databasePath, /fiery-trinity-auth\.sqlite$/);
});
