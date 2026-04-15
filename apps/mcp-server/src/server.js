import { MessageBuffer, createMessageFrame, handleRequest } from "./protocol.js";

const buffer = new MessageBuffer();

process.stdin.on("data", (chunk) => {
  for (const message of buffer.push(chunk)) {
    const response = handleRequest(message);

    if (response) {
      process.stdout.write(createMessageFrame(response));
    }
  }
});

process.stdin.resume();
