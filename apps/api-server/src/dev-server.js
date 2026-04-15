import { createServer } from "node:http";
import { handler } from "./handler.js";

const port = Number.parseInt(process.env.PORT ?? "3000", 10);

const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? "/", `http://${request.headers.host ?? "localhost"}`);
  const lambdaResponse = await handler({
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

  response.writeHead(lambdaResponse.statusCode, lambdaResponse.headers);
  response.end(lambdaResponse.body);
});

server.listen(port, () => {
  process.stdout.write(`API server listening on http://localhost:${port}\n`);
});
