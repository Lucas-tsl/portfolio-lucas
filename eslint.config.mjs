// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from "eslint-plugin-storybook";

import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [{
  ignores: ["next-env.d.ts", ".next/**", ".open-next/**", "storybook-static/**", "node_modules/**", "public/ville/labo/vendor/**"],
}, ...compat.extends("next/core-web-vitals", "next/typescript"), {
  rules: {
    "react/no-unescaped-entities": "off",
    "@next/next/no-html-link-for-pages": "off",
    "@typescript-eslint/no-explicit-any": "off"
  }
}, ...storybook.configs["flat/recommended"]];

export default eslintConfig;
