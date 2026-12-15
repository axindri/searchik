import { execSync } from "node:child_process";
import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const repoRoot = path.join(__dirname, "..");

function resolveGitSha(): string {
  const fromEnv = process.env.VITE_GIT_SHA?.trim();
  if (fromEnv) {
    return fromEnv;
  }
  try {
    return execSync("git rev-parse --short=8 HEAD", {
      encoding: "utf8",
      cwd: repoRoot,
    }).trim();
  } catch {
    return "dev";
  }
}

function resolveBuildTime(): string {
  const fromEnv = process.env.VITE_BUILD_TIME?.trim();
  if (fromEnv) {
    return fromEnv;
  }
  try {
    return execSync("git log -1 --format=%cI", {
      encoding: "utf8",
      cwd: repoRoot,
    }).trim();
  } catch {
    return "";
  }
}

const appVersion = resolveGitSha();
const appBuildTime = resolveBuildTime();

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    __APP_VERSION__: JSON.stringify(appVersion),
    __APP_BUILD_TIME__: JSON.stringify(appBuildTime),
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    host: true,
    port: 5173,
    proxy: {
      "/api": "http://127.0.0.1:8000",
    },
  },
});