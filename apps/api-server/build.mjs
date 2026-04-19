import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repositoryRoot = path.resolve(__dirname, "../..");
const entryFile = path.join(__dirname, "src/handler.js");
const outputDirectory = path.join(__dirname, "dist");
const outputFile = path.join(outputDirectory, "handler.js");
const esbuildBinary = path.join(repositoryRoot, "platform/aws/node_modules/.bin/esbuild");

function runEsbuild() {
  return new Promise((resolve, reject) => {
    const child = spawn(
      esbuildBinary,
      [
        entryFile,
        "--bundle",
        "--platform=node",
        "--target=node22",
        "--format=cjs",
        `--outfile=${outputFile}`,
        "--sourcemap"
      ],
      {
        stdio: "inherit"
      }
    );

    child.on("exit", (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(`esbuild exited with code ${code}`));
    });

    child.on("error", reject);
  });
}

await rm(outputDirectory, { recursive: true, force: true });
await mkdir(outputDirectory, { recursive: true });
await runEsbuild();
await writeFile(
  path.join(outputDirectory, "package.json"),
  JSON.stringify(
    {
      private: true
    },
    null,
    2
  )
);
