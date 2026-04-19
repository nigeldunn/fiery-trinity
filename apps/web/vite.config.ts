import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";
import path from "node:path";

export default defineConfig({
  server: {
    fs: {
      allow: [path.resolve(__dirname, "../..")]
    }
  },
  plugins: [sveltekit()]
});
