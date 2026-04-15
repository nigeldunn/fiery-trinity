const SERVER_INFO = {
  name: "fiery-trinity-mcp-server",
  version: "0.1.0"
};

const HELLO_WORLD_TOOL = {
  name: "hello_world",
  description: "Return a deterministic greeting from the Fiery Trinity MCP server.",
  inputSchema: {
    type: "object",
    properties: {
      name: {
        type: "string",
        description: "Optional name to greet."
      }
    },
    additionalProperties: false
  }
};

export class MessageBuffer {
  #buffer = Buffer.alloc(0);

  push(chunk) {
    const nextChunk = typeof chunk === "string" ? Buffer.from(chunk, "utf8") : chunk;
    this.#buffer = Buffer.concat([this.#buffer, nextChunk]);

    const messages = [];

    while (true) {
      const separatorIndex = this.#buffer.indexOf("\r\n\r\n");

      if (separatorIndex === -1) {
        break;
      }

      const headerBlock = this.#buffer.subarray(0, separatorIndex).toString("utf8");
      const headers = new Map(
        headerBlock
          .split("\r\n")
          .map((line) => line.split(":"))
          .map(([name, ...rest]) => [name.trim().toLowerCase(), rest.join(":").trim()])
      );
      const contentLength = Number.parseInt(headers.get("content-length") ?? "", 10);

      if (!Number.isFinite(contentLength)) {
        throw new Error("Missing Content-Length header.");
      }

      const bodyStart = separatorIndex + 4;
      const bodyEnd = bodyStart + contentLength;

      if (this.#buffer.length < bodyEnd) {
        break;
      }

      const body = this.#buffer.subarray(bodyStart, bodyEnd).toString("utf8");
      messages.push(JSON.parse(body));
      this.#buffer = this.#buffer.subarray(bodyEnd);
    }

    return messages;
  }
}

function success(id, result) {
  return {
    id,
    jsonrpc: "2.0",
    result
  };
}

function failure(id, code, message) {
  return {
    id,
    jsonrpc: "2.0",
    error: {
      code,
      message
    }
  };
}

export function createMessageFrame(message) {
  const body = JSON.stringify(message);
  const contentLength = Buffer.byteLength(body, "utf8");

  return `Content-Length: ${contentLength}\r\nContent-Type: application/json\r\n\r\n${body}`;
}

export function handleRequest(message) {
  const messageId = message.id ?? null;

  switch (message.method) {
    case "initialize":
      return success(messageId, {
        protocolVersion: typeof message.params?.protocolVersion === "string" ? message.params.protocolVersion : "2024-11-05",
        capabilities: {
          tools: {
            listChanged: false
          }
        },
        serverInfo: SERVER_INFO
      });
    case "notifications/initialized":
      return null;
    case "ping":
      return success(messageId, {});
    case "tools/list":
      return success(messageId, {
        tools: [HELLO_WORLD_TOOL]
      });
    case "tools/call": {
      const toolName = typeof message.params?.name === "string" ? message.params.name : "";
      const toolArguments = message.params?.arguments;
      const name =
        toolArguments && typeof toolArguments === "object" && typeof toolArguments.name === "string"
          ? toolArguments.name || "world"
          : "world";

      if (toolName !== HELLO_WORLD_TOOL.name) {
        return failure(messageId, -32602, `Unknown tool: ${toolName}`);
      }

      return success(messageId, {
        content: [
          {
            type: "text",
            text: `Hello, ${name}, from the Fiery Trinity MCP server!`
          }
        ],
        isError: false
      });
    }
    default:
      return message.id === undefined ? null : failure(messageId, -32601, `Method not found: ${message.method}`);
  }
}
