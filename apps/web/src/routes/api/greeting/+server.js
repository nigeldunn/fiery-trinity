import { json } from "@sveltejs/kit";
import { callInternalApi } from "$lib/server/api.js";
import { requireUser } from "$lib/server/auth.js";

export async function GET({ locals, fetch }) {
  const user = requireUser(locals);
  const response = await callInternalApi("/greeting", {
    fetchImpl: fetch,
    userId: user.id
  });
  const payload = await response.json();

  return json(payload, { status: response.status });
}
