import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import adapter from "@sveltejs/adapter-node";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repositoryRoot = path.resolve(__dirname, "../..");
const outputsPath = path.join(repositoryRoot, "platform/aws/cdk-outputs.json");

function getTrustedOrigins() {
  const trustedOrigins = new Set(["http://localhost:5173"]);
  const explicitOrigins = (process.env.TRUSTED_ORIGINS || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  for (const origin of explicitOrigins) {
    trustedOrigins.add(origin);
  }

  if (fs.existsSync(outputsPath)) {
    const outputs = JSON.parse(fs.readFileSync(outputsPath, "utf8"));
    const deployedOrigin = outputs?.FieryTrinityHelloWorld?.WebUrl;

    if (deployedOrigin) {
      trustedOrigins.add(deployedOrigin);
    }
  }

  return [...trustedOrigins];
}

const config = {
  preprocess: vitePreprocess(),
  kit: {
    adapter: adapter(),
    csrf: {
      trustedOrigins: getTrustedOrigins()
    }
  }
};

export default config;
