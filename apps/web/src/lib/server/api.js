const DEFAULT_API_SERVER_BASE_URL = "http://localhost:3000";
const DEFAULT_INTERNAL_API_TOKEN = "fiery-trinity-dev-internal-token";

function trimTrailingSlash(input) {
  return input.replace(/\/+$/, "");
}

export function getApiServerBaseUrl() {
  return trimTrailingSlash(process.env.API_SERVER_BASE_URL?.trim() || DEFAULT_API_SERVER_BASE_URL);
}

export function getInternalApiToken() {
  return process.env.INTERNAL_API_TOKEN?.trim() || DEFAULT_INTERNAL_API_TOKEN;
}

export async function callInternalApi(pathname, { fetchImpl = fetch, userId, method = "GET", headers, body } = {}) {
  return fetchImpl(`${getApiServerBaseUrl()}${pathname}`, {
    method,
    headers: {
      authorization: `Bearer ${getInternalApiToken()}`,
      "x-fiery-user-id": userId,
      "x-fiery-caller-type": "web-app",
      ...headers
    },
    body
  });
}
