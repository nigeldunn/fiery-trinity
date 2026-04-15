import assert from "node:assert/strict";
import test from "node:test";
import { createGreeting } from "./greeting.js";
import { handler } from "./handler.js";

test("createGreeting returns the default greeting", () => {
  assert.deepEqual(createGreeting(), {
    message: "Hello, world, from the API server!",
    source: "api-server"
  });
});

test("handler returns the greeting payload for GET /greeting", async () => {
  const response = await handler({
    requestContext: {
      http: {
        method: "GET",
        path: "/greeting"
      }
    },
    rawPath: "/greeting",
    rawQueryString: "name=friend"
  });

  assert.equal(response.statusCode, 200);
  assert.equal(response.headers["content-type"], "application/json; charset=utf-8");
  assert.deepEqual(JSON.parse(response.body), {
    message: "Hello, friend, from the API server!",
    source: "api-server"
  });
});

test("handler returns not found for unsupported routes", async () => {
  const response = await handler({
    requestContext: {
      http: {
        method: "GET",
        path: "/missing"
      }
    }
  });

  assert.equal(response.statusCode, 404);
});
