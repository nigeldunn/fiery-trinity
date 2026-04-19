import { fail } from "@sveltejs/kit";
import { createApiKey, listApiKeysForUser, revokeApiKey } from "@fiery-trinity/auth/store";
import { callInternalApi } from "$lib/server/api.js";
import { requireUser } from "$lib/server/auth.js";

export async function load({ locals, fetch }) {
  const user = requireUser(locals);
  const response = await callInternalApi("/greeting", {
    fetchImpl: fetch,
    userId: user.id
  });

  if (!response.ok) {
    throw new Error(`Unable to load greeting: ${response.status}`);
  }

  const greeting = await response.json();

  return {
    user,
    greeting: greeting.message,
    apiKeys: await listApiKeysForUser(user.id)
  };
}

const handlers = {
  createApiKey: async ({ locals, request }, formData = null) => {
    const user = requireUser(locals);
    formData ||= await request.formData();
    const name = String(formData.get("name") || "").trim();

    if (!name) {
      return fail(400, {
        apiKeyError: "Key name is required."
      });
    }

    const created = await createApiKey({
      userId: user.id,
      name,
      scopes: ["mcp:connect"]
    });

    return {
      apiKeyCreated: created.secret,
      apiKeyMessage: `Created API key "${created.apiKey.name}".`
    };
  },
  revokeApiKey: async ({ locals, request }, formData = null) => {
    const user = requireUser(locals);
    formData ||= await request.formData();
    const apiKeyId = String(formData.get("apiKeyId") || "");

    if (!apiKeyId) {
      return fail(400, {
        apiKeyError: "Missing API key selection."
      });
    }

    const revoked = await revokeApiKey({ userId: user.id, apiKeyId });

    if (!revoked) {
      return fail(404, {
        apiKeyError: "API key not found."
      });
    }

    return {
      apiKeyMessage: "API key revoked."
    };
  }
};

export const actions = {
  default: async (event) => {
    const formData = await event.request.formData();
    const intent = String(formData.get("intent") || "");
    const handler = handlers[intent];

    if (!handler) {
      return fail(400, {
        apiKeyError: "Unknown form submission."
      });
    }

    return handler(event, formData);
  }
};
