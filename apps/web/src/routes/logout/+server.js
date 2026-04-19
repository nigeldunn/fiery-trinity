import { handleLogout } from "$lib/server/auth.js";

export async function POST(event) {
  return handleLogout(event);
}
