#!/usr/bin/env node
/**
 * RecallNest MCP Server launcher
 */
import { spawn, execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const mcpServer = join(__dirname, "..", "src", "mcp-server.ts");

function run(command, commandArgs) {
  const child = spawn(command, commandArgs, { stdio: "inherit" });
  child.on("close", (code) => process.exit(code || 0));
  child.on("error", (err) => {
    console.error(`Failed to start ${command}: ${err.message}`);
    process.exit(1);
  });
}

// Try bun first, fallback to node + tsx
try {
  execFileSync("bun", ["--version"], { stdio: "ignore" });
  run("bun", ["run", mcpServer]);
} catch {
  const tsxBin = join(__dirname, "..", "node_modules", ".bin", "tsx");
  if (existsSync(tsxBin)) {
    run(tsxBin, [mcpServer]);
  } else {
    console.error("Neither bun nor tsx found. Please install bun or run: npm install -g tsx");
    process.exit(1);
  }
}