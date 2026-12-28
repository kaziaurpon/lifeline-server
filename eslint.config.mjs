import tseslint from "typescript-eslint";
const config = [
  ...tseslint.configs.recommended,
  { ignores: ["dist/**", "node_modules/**"] },
];
export default config;
