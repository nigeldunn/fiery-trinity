import { createServer } from "node:http";
import { handler } from "./handler.js";

const port = Number.parseInt(process.env.PORT ?? "3000", 10);
const webOrigin = process.env.WEB_ORIGIN ?? "http://localhost:5173";

function createCorsHeaders(requestOrigin) {
  return {
    "access-control-allow-origin": requestOrigin === webOrigin ? requestOrigin : webOrigin,
    "access-control-allow-headers": "authorization,content-type,x-api-key,x-fiery-user-id,x-fiery-caller-type",
    "access-control-allow-methods": "GET,OPTIONS",
    vary: "origin"
  };
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? "/", `http://${request.headers.host ?? "localhost"}`);
  const corsHeaders = createCorsHeaders(request.headers.origin);

  if (request.method === "OPTIONS") {
    response.writeHead(204, corsHeaders);
    response.end();
    return;
  }

  const lambdaResponse = await handler({
    headers: request.headers,
    httpMethod: request.method,
    path: url.pathname,
    rawPath: url.pathname,
    rawQueryString: url.searchParams.toString(),
    requestContext: {
      http: {
        method: request.method,
        path: url.pathname
      }
    }
  });

  response.writeHead(lambdaResponse.statusCode, {
    ...lambdaResponse.headers,
    ...corsHeaders
  });
  response.end(lambdaResponse.body);
});

server.listen(port, () => {
  process.stdout.write(`API server listening on http://localhost:${port}\n`);
});
