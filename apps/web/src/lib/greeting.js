export async function loadGreeting(fetchImpl, input = "/api/greeting") {
  const response = await fetchImpl(input);

  if (!response.ok) {
    throw new Error(`Greeting request failed with ${response.status}`);
  }

  const payload = await response.json();
  return payload.message ?? "Hello from the API server!";
}
