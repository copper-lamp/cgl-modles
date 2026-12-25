import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url));
export default defineConfig(({ mode }) => {
  const android = mode === "native-android";
  const native = android || mode === "native-sample";
  const manifestUrl = new URL(android ? "./examples/native-android/module.json" : native ? "./examples/native/module.json" : "./module.json", import.meta.url);
  const { frontend } = JSON.parse(readFileSync(manifestUrl, "utf8"));
  const outDir = fileURLToPath(new URL(frontend.dist, android ? manifestUrl : import.meta.url));
  return {
    plugins: [vue()],
    clearScreen: false,
    server: { port: 1520, strictPort: true },
    build: {
      outDir,
      emptyOutDir: true,
      lib: {
        entry: fromRoot(native ? "./src/native/register.ts" : "./src/register.ts"),
        formats: ["es"],
        fileName: () => frontend.register,
        cssFileName: "module",
      },
      rolldownOptions: {
        // Keep the launcher's Vue and router singletons via the host import map.
        external: ["vue", "vue-router"],
        output: {
          assetFileNames: "assets/[name][extname]",
          chunkFileNames: "assets/[name]-[hash].js",
        },
      },
    },
  };
});
