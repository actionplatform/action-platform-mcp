#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");

const SPEC = "action-platform[mcp]";
const ENTRY = "action-platform-mcp";
const OVERRIDE = "ACTION_PLATFORM_MCP_COMMAND";

const defaults = {
  platform: process.platform,
  vars: process.env,
  home: os.homedir(),
  isFile(p) {
    try {
      return fs.statSync(p).isFile();
    } catch {
      return false;
    }
  },
  readdir(p) {
    try {
      return fs.readdirSync(p);
    } catch {
      return [];
    }
  },
};

function splitCommandLine(line) {
  const parts = [];
  let current = "";
  let quote = null;
  let started = false;
  for (const ch of line) {
    if (quote) {
      if (ch === quote) quote = null;
      else current += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      started = true;
    } else if (/\s/.test(ch)) {
      if (started || current) parts.push(current);
      current = "";
      started = false;
    } else {
      current += ch;
    }
  }
  if (started || current) parts.push(current);
  return parts;
}

function lookup(vars, name) {
  const key = Object.keys(vars).find((k) => k.toUpperCase() === name.toUpperCase());
  return key ? vars[key] : undefined;
}

function which(name, ctx) {
  const win = ctx.platform === "win32";
  const dirs = (lookup(ctx.vars, "PATH") || "").split(win ? ";" : ":").filter(Boolean);
  const exts = win ? ["", ...(lookup(ctx.vars, "PATHEXT") || ".COM;.EXE;.BAT;.CMD").split(";").filter(Boolean)] : [""];
  const join = win ? path.win32.join : path.posix.join;
  const hasExt = win && /\.[A-Za-z0-9]+$/.test(name);
  for (const dir of dirs) {
    for (const ext of hasExt ? [""] : exts) {
      const full = join(dir.replace(/^"|"$/g, ""), name + ext);
      if (ctx.isFile(full)) return full;
    }
  }
  return null;
}

function wellKnownUvx(ctx) {
  const win = ctx.platform === "win32";
  const join = win ? path.win32.join : path.posix.join;
  const exe = win ? "uvx.exe" : "uvx";
  const found = [join(ctx.home, ".local", "bin", exe), join(ctx.home, ".cargo", "bin", exe)];
  if (win) {
    const appData = lookup(ctx.vars, "APPDATA");
    const localAppData = lookup(ctx.vars, "LOCALAPPDATA");
    const roots = [
      appData && join(appData, "Python"),
      localAppData && join(localAppData, "Programs", "Python"),
    ].filter(Boolean);
    for (const root of roots) {
      const versions = ctx
        .readdir(root)
        .filter((d) => /^Python3/i.test(d))
        .sort()
        .reverse();
      for (const v of versions) found.push(join(root, v, "Scripts", exe));
    }
  }
  return found;
}

function resolve(passthrough = [], overrides = {}) {
  const ctx = { ...defaults, ...overrides };
  const tried = [];
  const serverArgs = ["--from", SPEC, ENTRY, ...passthrough];

  const override = (lookup(ctx.vars, OVERRIDE) || "").trim();
  if (override) {
    const [cmd, ...args] = splitCommandLine(override);
    const direct = path.isAbsolute(cmd) || /^[A-Za-z]:[\\/]/.test(cmd) || /[\\/]/.test(cmd);
    const found = direct ? (ctx.isFile(cmd) ? cmd : null) : which(cmd, ctx);
    tried.push(`${OVERRIDE}=${override}`);
    return found
      ? { command: found, args: [...args, ...passthrough], source: OVERRIDE, tried }
      : { command: null, args: [], source: null, tried, overrideMissing: cmd };
  }

  const uvx = which("uvx", ctx);
  tried.push("uvx on PATH");
  if (uvx) return { command: uvx, args: serverArgs, source: "uvx", tried };

  const uv = which("uv", ctx);
  tried.push("uv on PATH");
  if (uv) return { command: uv, args: ["tool", "run", ...serverArgs], source: "uv tool run", tried };

  const installed = which("action-platform", ctx);
  tried.push("action-platform on PATH");
  if (installed) return { command: installed, args: ["mcp", ...passthrough], source: "action-platform", tried };

  for (const candidate of wellKnownUvx(ctx)) {
    tried.push(candidate);
    if (ctx.isFile(candidate)) return { command: candidate, args: serverArgs, source: "well-known uvx", tried };
  }
  return { command: null, args: [], source: null, tried };
}

function failureMessage(result) {
  const lines = ["action-platform: cannot start the MCP server."];
  if (result.overrideMissing) {
    lines.push(`${OVERRIDE} points to "${result.overrideMissing}", which was not found.`);
    lines.push(`Fix the path or unset ${OVERRIDE}.`);
    return lines.join("\n") + "\n";
  }
  lines.push("No launcher found: uvx, uv, an installed action-platform, or uvx in a well-known folder.");
  lines.push("Checked: " + result.tried.join(", "));
  lines.push("");
  lines.push("Install uv, then reconnect with /mcp:");
  lines.push("  Windows:      winget install astral-sh.uv");
  lines.push('  Windows:      powershell -c "irm https://astral.sh/uv/install.ps1 | iex"');
  lines.push("  macOS/Linux:  curl -LsSf https://astral.sh/uv/install.sh | sh");
  lines.push("");
  lines.push(`Or set ${OVERRIDE} to a full command line that starts the server over stdio,`);
  lines.push('for example: action-platform mcp  (after: pip install "action-platform[mcp]").');
  return lines.join("\n") + "\n";
}

function quoteForCmd(arg) {
  return /[\s"&|<>^()%!]/.test(arg) ? `"${arg.replace(/"/g, '""')}"` : arg;
}

function run(argv) {
  const result = resolve(argv);
  if (!result.command) {
    process.stderr.write(failureMessage(result));
    return 127;
  }
  const needsShell = process.platform === "win32" && /\.(cmd|bat)$/i.test(result.command);
  const child = needsShell
    ? spawn([result.command, ...result.args].map(quoteForCmd).join(" "), { stdio: "inherit", shell: true })
    : spawn(result.command, result.args, { stdio: "inherit" });

  const handlers = ["SIGINT", "SIGTERM", "SIGHUP"].map((s) => [
    s,
    () => {
      try {
        child.kill(s);
      } catch {}
    },
  ]);
  for (const [s, h] of handlers) process.on(s, h);

  child.on("error", (err) => {
    process.stderr.write(
      `action-platform: failed to start "${result.command}" (${result.source}): ${err.message}\n` +
        `Set ${OVERRIDE} to a working command line, or install uv: https://docs.astral.sh/uv/getting-started/installation/\n`,
    );
    process.exit(127);
  });
  child.on("exit", (code, signal) => {
    for (const [s, h] of handlers) process.removeListener(s, h);
    if (signal) process.kill(process.pid, signal);
    else process.exit(code ?? 1);
  });
  return null;
}

module.exports = { resolve, splitCommandLine, which, wellKnownUvx, failureMessage, OVERRIDE };

if (require.main === module) {
  const code = run(process.argv.slice(2));
  if (code !== null) process.exit(code);
}
