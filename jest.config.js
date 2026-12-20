const nextJest = require("next/jest");
module.exports = nextJest({ dir: "./" })({
  testEnvironment: "node",
  testPathIgnorePatterns: ["/node_modules/", "<rootDir>/e2e/"],
  moduleNameMapper: { "^@/(.*)$": "<rootDir>/src/$1" },
});
