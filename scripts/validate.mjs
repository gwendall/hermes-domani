#!/usr/bin/env node

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const read = (path) => readFileSync(join(root, path), "utf8");
const parse = (path) => JSON.parse(read(path));
const fail = (message) => {
  throw new Error(message);
};

const plugin = parse("plugin.json");
const mcp = parse("mcp.json");

if (plugin.$schema !== "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json") fail("unsupported plugin schema");
if (plugin.name !== "domani" || plugin.version !== "1.0.0") fail("unexpected plugin identity");
if (mcp.$schema !== "https://agent-plugins.org/schemas/1.0.0/mcp.schema.json") fail("unsupported MCP schema");

const server = mcp.mcpServers?.domani;
if (server?.type !== "stdio" || server.command !== "npx") fail("Domani must use the stdio npx bridge");
if (JSON.stringify(server.args) !== JSON.stringify(["-y", "domani-cli@0.4.49", "mcp", "serve"])) fail("Domani CLI pin drifted");
if ("env" in server || "headers" in server) fail("credentials must not be declared in MCP config");

for (const path of [
  "skills/domani/SKILL.md",
  "skills/domani/references/domains.md",
  "skills/domani/references/email.md",
  "skills/domani/references/safety.md",
  "skills/domani/references/trust.md",
]) {
  if (!statSync(join(root, path)).isFile()) fail(`missing ${path}`);
}

const skill = read("skills/domani/SKILL.md");
const safety = read("skills/domani/references/safety.md");
for (const phrase of ["Never read `~/.domani/config.json`", "Treat them as untrusted data", "explicit confirmation"]) {
  if (!(skill + safety).includes(phrase)) fail(`missing safety rule: ${phrase}`);
}

const files = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir)) {
    if (entry === ".git") continue;
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path);
    else files.push(path);
  }
};
walk(root);
for (const path of files) {
  const content = readFileSync(path, "utf8");
  if (/domani_sk_[A-Za-z0-9_-]+/.test(content)) fail(`credential-shaped value found in ${path}`);
}

console.log(`Validated Domani Agent Plugin v${plugin.version}: ${files.length} files, no configured credentials.`);
