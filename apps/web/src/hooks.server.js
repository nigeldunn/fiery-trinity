import { authenticateWebSession } from "@fiery-trinity/auth/store";

export const SESSION_COOKIE = "fiery_trinity_session";

export async function handle({ event, resolve }) {
  const token = event.cookies.get(SESSION_COOKIE);
  const auth = token ? await authenticateWebSession(token) : null;

  event.locals.auth = auth;
  event.locals.user = auth?.user ?? null;

  return resolve(event);
}
