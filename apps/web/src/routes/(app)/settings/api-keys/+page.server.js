import { fail } from "@sveltejs/kit";
import { createApiKey, listApiKeysForUser, revokeApiKey } from "@fiery-trinity/auth/store";

export async function load({ locals }) {
  return {
    apiKeys: await listApiKeysForUser(locals.user.id)
  };
}

const handlers = {
  createApiKey: async ({ locals, request }, formData) => {
    const name = String(formData.get("name") || "").trim();

    if (!name) {
      return fail(400, { apiKeyError: "Key name is required." });
    }

    const created = await createApiKey({
      userId: locals.user.id,
      name,
      scopes: ["mcp:connect"]
    });

    return {
      apiKeyCreated: created.secret,
      apiKeyMessage: `Created API key "${created.apiKey.name}".`
    };
  },
  revokeApiKey: async ({ locals }, formData) => {
    const apiKeyId = String(formData.get("apiKeyId") || "");

    if (!apiKeyId) {
      return fail(400, { apiKeyError: "Missing API key selection." });
    }

    const revoked = await revokeApiKey({ userId: locals.user.id, apiKeyId });

    if (!revoked) {
      return fail(404, { apiKeyError: "API key not found." });
    }

    return { apiKeyMessage: "API key revoked." };
  }
};

export const actions = {
  default: async (event) => {
    const formData = await event.request.formData();
    const intent = String(formData.get("intent") || "");
    const handler = handlers[intent];

    if (!handler) {
      return fail(400, { apiKeyError: "Unknown form submission." });
    }

    return handler(event, formData);
  }
};
