import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "build",
    manifest: "bundles.json",
    assetsDir: "static",
    sourcemap: false,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: "three-core", test: /three[\\/]build[\\/]three\.core\.js$/ }],
        },
      },
    },
  },
});
