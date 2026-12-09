import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    coverage: {
      provider: "v8",
      include: ["src/**/*.js"],
      exclude: ["src/server.js"], // point d'entrée : lancé, jamais importé par les tests
      reporter: ["text", "html"], // résumé dans le terminal + rapport HTML
      thresholds: {
        // en dessous, la commande échoue (code de sortie 1)
        lines: 80,
        functions: 80,
        statements: 80,
        branches: 60,
      },
    },
  },
});
