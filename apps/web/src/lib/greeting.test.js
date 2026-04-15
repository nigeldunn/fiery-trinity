import assert from "node:assert/strict";
import test from "node:test";
import { loadGreeting, resolveApiBaseUrl, resolveGreetingUrl } from "./greeting.js";

test("resolveApiBaseUrl falls back to the local API server", () => {
  assert.equal(resolveApiBaseUrl(), "http://localhost:3000/");
});

test("resolveGreetingUrl appends the greeting path", () => {
  assert.equal(resolveGreetingUrl("https://api.example.com"), "https://api.example.com/greeting");
});

test("loadGreeting returns the browser-friendly greeting message", async () => {
  const fetchImpl = async () =>
    new Response(JSON.stringify({ message: "Hello, world, from the API server!" }), {
      status: 200,
      headers: {
        "content-type": "application/json"
      }
    });

  const greeting = await loadGreeting(fetchImpl, "https://api.example.com");

  assert.equal(greeting, "Hello, world, from the API server!");
});
