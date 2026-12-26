import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  define: {
    "import.meta.env.VITE_VERSION": JSON.stringify(
      "0.1." + (process.env.GITHUB_RUN_NUMBER ?? "0-local"),
    ),
  },
  build: { license: { fileName: "licenses.txt" } },
});
