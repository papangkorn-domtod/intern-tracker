import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    env: {
      DB_NAME: "intern_tracker_test",
      JWT_SECRET: "test-secret",
    },
  },
});