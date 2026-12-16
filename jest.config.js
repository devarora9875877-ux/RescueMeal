export default {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/test/setup.js"],
  restoreMocks: true,
  moduleNameMapper: {
    "\\.(css|png|webp|svg)$": "<rootDir>/test/assetMock.js"
  },
  transform: {
    "^.+\\.jsx?$": ["babel-jest", {
      presets: [["@babel/preset-react", { runtime: "automatic" }]],
      plugins: ["@babel/plugin-transform-dynamic-import", "@babel/plugin-transform-modules-commonjs", "transform-vite-meta-env"]
    }]
  }
};
