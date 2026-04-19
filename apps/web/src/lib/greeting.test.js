import assert from "node:assert/strict";
import test from "node:test";
import { loadGreeting } from "./greeting.js";

test("loadGreeting returns the browser-friendly greeting message", async () => {
  let receivedUrl = "";
  let receivedOptions;

  const fetchImpl = async (url, options) => {
    receivedUrl = url;
    receivedOptions = options;

    return new Response(JSON.stringify({ message: "Hello, world, from the API server!" }), {
      status: 200,
      headers: {
        "content-type": "application/json"
      }
    });
  };

  const greeting = await loadGreeting(fetchImpl, "/api/greeting");

  assert.equal(greeting, "Hello, world, from the API server!");
  assert.equal(receivedUrl, "/api/greeting");
  assert.equal(receivedOptions, undefined);
});
