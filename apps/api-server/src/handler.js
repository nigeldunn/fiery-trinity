import { createGreeting, jsonResponse } from "./greeting.js";

function getMethod(event) {
  return event.requestContext?.http?.method ?? event.httpMethod ?? "GET";
}

function getPath(event) {
  return event.requestContext?.http?.path ?? event.rawPath ?? event.path ?? "/";
}

function getName(event) {
  const rawQuery = event.rawQueryString ?? "";
  const params = new URLSearchParams(rawQuery);
  return params.get("name") ?? "world";
}

export async function handler(event = {}) {
  const method = getMethod(event);
  const path = getPath(event);

  if (method === "GET" && path === "/greeting") {
    return jsonResponse(createGreeting(getName(event)));
  }

  return jsonResponse({ error: "Not Found" }, 404);
}
