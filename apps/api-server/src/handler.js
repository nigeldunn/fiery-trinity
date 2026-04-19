import { createGreeting, jsonResponse } from "./greeting.js";
import { createAuthContext } from "./auth-context.js";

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
  const authContext = await createAuthContext(event.headers);

  if (method === "GET" && path === "/greeting") {
    if (!authContext) {
      return jsonResponse({ error: "Unauthorized" }, 401);
    }

    return jsonResponse(createGreeting(getName(event), authContext));
  }

  return jsonResponse({ error: "Not Found" }, 404);
}
