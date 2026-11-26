import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "public/**",
      "brand/**",
      "references/**",
      "social-assets/**",
      "documents/**",
      "next-env.d.ts",
    ],
  },
];

export default config;
