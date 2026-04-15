const DEFAULT_API_BASE_URL = "http://localhost:3000";

export function resolveApiBaseUrl(input) {
  const baseUrl = input?.trim() || DEFAULT_API_BASE_URL;
  return baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
}

export function resolveGreetingUrl(input) {
  return new URL("greeting", resolveApiBaseUrl(input)).toString();
}

export async function loadGreeting(fetchImpl, input) {
  const response = await fetchImpl(resolveGreetingUrl(input));

  if (!response.ok) {
    throw new Error(`Greeting request failed with ${response.status}`);
  }

  const payload = await response.json();
  return payload.message ?? "Hello from the API server!";
}
