import assert from "node:assert/strict";
import test from "node:test";
import { MessageBuffer, createMessageFrame, handleRequest } from "./protocol.js";

test("message buffer parses content-length framed payloads", () => {
  const buffer = new MessageBuffer();
  const payload = {
    id: 1,
    jsonrpc: "2.0",
    method: "ping"
  };

  const messages = buffer.push(createMessageFrame(payload));

  assert.deepEqual(messages, [payload]);
});

test("initialize advertises server metadata and tool capabilities", () => {
  const response = handleRequest({
    id: 1,
    jsonrpc: "2.0",
    method: "initialize",
    params: {
      protocolVersion: "2024-11-05"
    }
  });

  assert.equal(response.result.serverInfo.name, "fiery-trinity-mcp-server");
  assert.equal(response.result.capabilities.tools.listChanged, false);
});

test("tools/call returns a deterministic greeting", () => {
  const response = handleRequest({
    id: 2,
    jsonrpc: "2.0",
    method: "tools/call",
    params: {
      name: "hello_world",
      arguments: {
        name: "friend"
      }
    }
  });

  assert.deepEqual(response, {
    id: 2,
    jsonrpc: "2.0",
    result: {
      content: [
        {
          type: "text",
          text: "Hello, friend, from the Fiery Trinity MCP server!"
        }
      ],
      isError: false
    }
  });
});
