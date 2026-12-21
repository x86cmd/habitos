const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");
const prettierRecommended = require("eslint-plugin-prettier/recommended");
const reactNative = require("eslint-plugin-react-native");
const testingLibrary = require("eslint-plugin-testing-library");

module.exports = defineConfig([
  { ignores: ["dist/*", "coverage/*", "public/*"] },
  expoConfig,
  prettierRecommended,
  {
    plugins: { "react-native": reactNative },
    rules: {
      "react-hooks/exhaustive-deps": "warn",
      "react-native/no-inline-styles": "warn",
      "no-console": "warn",
    },
  },
  {
    // Único ponto que fala com o console; o resto usa createLogger.
    files: ["src/utils/logger/**"],
    rules: { "no-console": "off" },
  },
  {
    files: ["**/__tests__/**/*.{ts,tsx}", "src/test/**/*.{ts,tsx}"],
    ...testingLibrary.configs["flat/react"],
    rules: {
      ...testingLibrary.configs["flat/react"].rules,
      // No RNTL 14 o fireEvent é assíncrono.
      "testing-library/no-await-sync-events": "off",
      "@typescript-eslint/no-require-imports": "off",
    },
  },
]);
