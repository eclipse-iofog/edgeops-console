import path from "node:path";
import { fileURLToPath } from "node:url";
import { configDefaults, defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      globals: true,
      environment: "jsdom",
      setupFiles: ["./src/setupTests.js"],
      // The docs skill pack under .claude/ carries its own node:test suite.
      exclude: [...configDefaults.exclude, ".claude/**"],
      env: {
        VITE_DISTRIBUTION: "datasance",
      },
    },
    resolve: {
      alias: {
        "@": path.resolve(rootDir, "src"),
        "@xterm/xterm/css/xterm.css": path.resolve(rootDir, "src/__mocks__/empty.js"),
        "@xterm/xterm": path.resolve(rootDir, "src/__mocks__/xterm.js"),
        "@xterm/addon-fit": path.resolve(rootDir, "src/__mocks__/xterm-addon-fit.js"),
        "@xterm/addon-search": path.resolve(rootDir, "src/__mocks__/xterm-addon-search.js"),
        "@xterm/addon-unicode11": path.resolve(
          rootDir,
          "src/__mocks__/xterm-addon-unicode11.js",
        ),
        "@xterm/addon-web-links": path.resolve(
          rootDir,
          "src/__mocks__/xterm-addon-web-links.js",
        ),
        "@xterm/addon-webgl": path.resolve(rootDir, "src/__mocks__/xterm-addon-webgl.js"),
        "@scalar/api-reference-react/style.css": path.resolve(
          rootDir,
          "src/__mocks__/empty.js",
        ),
        "@scalar/api-reference-react": path.resolve(
          rootDir,
          "src/__mocks__/scalar-api-reference-react.js",
        ),
        "react-router-dom": path.resolve(
          rootDir,
          "node_modules/react-router-dom/dist/index.js",
        ),
        "react-router": path.resolve(
          rootDir,
          "node_modules/react-router/dist/development/index.js",
        ),
        "react-router/dom": path.resolve(
          rootDir,
          "node_modules/react-router/dist/development/dom-export.js",
        ),
      },
    },
    server: {
      deps: {
        inline: [
          "pretty-bytes",
          "react-router-dom",
          "react-router",
          "react-leaflet",
          "leaflet",
          "lucide-react",
          "@react-leaflet",
        ],
      },
    },
  }),
);
