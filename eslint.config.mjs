// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from "eslint-plugin-storybook";
import coreWebVitals from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

const eslintConfig = [{
  ignores: ["next-env.d.ts", ".next/**", ".open-next/**", "storybook-static/**", "node_modules/**", "public/ville/labo/vendor/**"],
}, ...coreWebVitals, ...typescript, {
  rules: {
    "react/no-unescaped-entities": "off",
    "@next/next/no-html-link-for-pages": "off",
    "@typescript-eslint/no-explicit-any": "off",
    // Règles du React Compiler, qui n'est pas activé ici : signalées sans bloquer le contrôle.
    // Lire localStorage ou l'URL dans un effet, après l'hydratation, est voulu (pages statiques identiques pour tous).
    "react-hooks/set-state-in-effect": "warn",
    "react-hooks/purity": "warn",
    "react-hooks/preserve-manual-memoization": "warn"
  }
}, ...storybook.configs["flat/recommended"]];

export default eslintConfig;
