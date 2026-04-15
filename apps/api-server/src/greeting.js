export function createGreeting(name = "world") {
  return {
    message: `Hello, ${name}, from the API server!`,
    source: "api-server"
  };
}

export function jsonResponse(body, statusCode = 200) {
  return {
    statusCode,
    headers: {
      "access-control-allow-origin": "*",
      "content-type": "application/json; charset=utf-8"
    },
    body: JSON.stringify(body)
  };
}
