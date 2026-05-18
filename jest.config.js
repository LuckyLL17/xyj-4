export default {
    testEnvironment: "jsdom",
    transform: {},
    moduleFileExtensions: ["js", "json"],
    testMatch: ["**/tests/**/*.test.js"],
    coverageDirectory: "coverage",
    collectCoverageFrom: ["script.js"],
    coveragePathIgnorePatterns: ["/node_modules/"],
    coverageThreshold: {
        global: {
            branches: 0,
            functions: 10,
            lines: 10,
            statements: 10,
        },
    },
};
