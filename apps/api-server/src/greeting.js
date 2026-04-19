export function createGreeting(name = "world", authContext = null) {
  return {
    message: `Hello, ${name}, from the API server!`,
    source: "api-server",
    auth: authContext
      ? {
          actorType: authContext.actorType,
          authMethod: authContext.authMethod,
          userId: authContext.userId
        }
      : null
  };
}

export function jsonResponse(body, statusCode = 200) {
  return {
    statusCode,
    headers: {
      "content-type": "application/json; charset=utf-8"
    },
    body: JSON.stringify(body)
  };
}
