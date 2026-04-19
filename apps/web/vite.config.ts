import { sveltekit } from "@sveltejs/kit/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import path from "node:path";

export default defineConfig({
  server: {
    fs: {
      allow: [path.resolve(__dirname, "../..")]
    }
  },
  plugins: [tailwindcss(), sveltekit()]
});
