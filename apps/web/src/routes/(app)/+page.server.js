import { callInternalApi } from "$lib/server/api.js";

export async function load({ locals, fetch }) {
  try {
    const response = await callInternalApi("/greeting", {
      fetchImpl: fetch,
      userId: locals.user.id
    });

    if (!response.ok) {
      return { greeting: null, greetingError: `API returned ${response.status}` };
    }

    const greeting = await response.json();
    return { greeting: greeting.message, greetingError: null };
  } catch (error) {
    return {
      greeting: null,
      greetingError: error instanceof Error ? error.message : "Unable to reach API"
    };
  }
}
