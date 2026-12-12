#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawn, spawnSync } = require("node:child_process");

const MIN_LIBRARY = "0.86.0";
const SPEC = `action-platform[mcp]>=${MIN_LIBRARY}`;
const ENTRY = "action-platform-mcp";
const OVERRIDE = "ACTION_PLATFORM_MCP_COMMAND";
const EARLY_EXIT_MS = 3000;
const STDERR_LIMIT = 8192;
const FALL_THROUGH = new Set(["EACCES", "EPERM", "ENOENT", "UNKNOWN"]);
const UNSET_WHEN_EMPTY = ["ACTION_PLATFORM_TEMPLATES", "ACTION_PLATFORM_TEMPLATES_REF", "ACTION_PLATFORM_TEMPLATES_REPO"];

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
  probe(command, args) {
    const r = spawnSync(command, args, { encoding: "utf8", timeout: 20000, windowsHide: true });
    return { status: r.status, stderr: r.stderr || "" };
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

function windowsPythonDirs(ctx) {
  const appData = lookup(ctx.vars, "APPDATA");
  const localAppData = lookup(ctx.vars, "LOCALAPPDATA");
  const roots = [
    appData && path.win32.join(appData, "Python"),
    localAppData && path.win32.join(localAppData, "Programs", "Python"),
  ].filter(Boolean);
  const dirs = [];
  for (const root of roots) {
    const versions = ctx
      .readdir(root)
      .filter((d) => /^Python3/i.test(d))
      .sort()
      .reverse();
    for (const v of versions) dirs.push(path.win32.join(root, v));
  }
  return dirs;
}

function wellKnownUvx(ctx) {
  const win = ctx.platform === "win32";
  const join = win ? path.win32.join : path.posix.join;
  const exe = win ? "uvx.exe" : "uvx";
  const found = [join(ctx.home, ".local", "bin", exe), join(ctx.home, ".cargo", "bin", exe)];
  if (win) for (const dir of windowsPythonDirs(ctx)) found.push(join(dir, "Scripts", exe));
  return found;
}

function pythonCandidates(ctx) {
  const win = ctx.platform === "win32";
  const list = [];
  const py = which("py", ctx);
  if (win && py) list.push({ command: py, prefix: ["-3"], label: "py -3" });
  for (const name of ["python", "python3"]) {
    const found = which(name, ctx);
    if (found) list.push({ command: found, prefix: [], label: found });
  }
  if (win) {
    for (const dir of windowsPythonDirs(ctx)) {
      const exe = path.win32.join(dir, "python.exe");
      if (ctx.isFile(exe)) list.push({ command: exe, prefix: [], label: exe });
    }
  }
  const seen = new Set();
  return list.filter((c) => {
    const key = [c.command.toLowerCase(), ...c.prefix].join(" ");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function pythonServer(py, passthrough) {
  return {
    command: py.command,
    args: [...py.prefix, "-m", "action_platform.mcp", ...passthrough],
    source: "python",
    python: py,
  };
}

function candidates(passthrough = [], overrides = {}) {
  const ctx = { ...defaults, ...overrides };
  const tried = [];
  const list = [];
  const serverArgs = ["--from", SPEC, ENTRY, ...passthrough];

  const override = (lookup(ctx.vars, OVERRIDE) || "").trim();
  if (override) {
    const [cmd, ...args] = splitCommandLine(override);
    const direct = path.isAbsolute(cmd) || /^[A-Za-z]:[\\/]/.test(cmd) || /[\\/]/.test(cmd);
    const found = direct ? (ctx.isFile(cmd) ? cmd : null) : which(cmd, ctx);
    tried.push(`${OVERRIDE}=${override}`);
    return found
      ? { list: [{ command: found, args: [...args, ...passthrough], source: OVERRIDE }], tried }
      : { list, tried, overrideMissing: cmd };
  }

  const uvx = which("uvx", ctx);
  tried.push("uvx on PATH");
  if (uvx) list.push({ command: uvx, args: serverArgs, source: "uvx" });

  const uv = which("uv", ctx);
  tried.push("uv on PATH");
  if (uv) list.push({ command: uv, args: ["tool", "run", ...serverArgs], source: "uv tool run" });

  for (const py of pythonCandidates(ctx)) {
    tried.push(`python with action_platform: ${py.label}`);
    const probe = ctx.probe(py.command, [...py.prefix, "-c", "import action_platform"]);
    if (probe.status === 0) list.push(pythonServer(py, passthrough));
  }

  const installed = which("action-platform", ctx);
  tried.push("action-platform on PATH");
  if (installed) list.push({ command: installed, args: ["mcp", ...passthrough], source: "action-platform" });

  for (const candidate of wellKnownUvx(ctx)) {
    tried.push(candidate);
    if (ctx.isFile(candidate)) list.push({ command: candidate, args: serverArgs, source: "well-known uvx" });
  }
  return { list, tried };
}

function resolve(passthrough = [], overrides = {}) {
  const { list, tried, overrideMissing } = candidates(passthrough, overrides);
  const first = list[0];
  if (!first) return { command: null, args: [], source: null, tried, ...(overrideMissing ? { overrideMissing } : {}) };
  return { ...first, tried, all: list };
}

function preflight(candidate, overrides = {}) {
  if (!candidate.python) return null;
  const ctx = { ...defaults, ...overrides };
  const py = candidate.python;
  const probe = ctx.probe(py.command, [...py.prefix, "-c", "import action_platform, mcp"]);
  if (probe.status === 0) return null;
  const shown = py.prefix.length ? py.label : quoteForCmd(py.command);
  return (
    "action-platform is installed without the MCP extra: run  " +
    `${shown} -m pip install "${SPEC}"  then reconnect with /mcp\n`
  );
}

function failureMessage(result) {
  const lines = ["action-platform: cannot start the MCP server."];
  if (result.overrideMissing) {
    lines.push(`${OVERRIDE} points to "${result.overrideMissing}", which was not found.`);
    lines.push(`Fix the path or unset ${OVERRIDE}.`);
    return lines.join("\n") + "\n";
  }
  lines.push("No launcher found: uvx, uv, a Python with action_platform, an installed action-platform, or uvx in a well-known folder.");
  lines.push("Checked: " + result.tried.join(", "));
  lines.push("");
  lines.push("Install uv, then reconnect with /mcp:");
  lines.push("  Windows:      winget install astral-sh.uv");
  lines.push('  Windows:      powershell -c "irm https://astral.sh/uv/install.ps1 | iex"');
  lines.push("  macOS/Linux:  curl -LsSf https://astral.sh/uv/install.sh | sh");
  lines.push("");
  lines.push(`Or set ${OVERRIDE} to a full command line that starts the server over stdio,`);
  lines.push(`for example: action-platform mcp  (after: pip install "${SPEC}").`);
  return lines.join("\n") + "\n";
}

function childEnv(vars) {
  const env = { ...vars };

  for (const key of Object.keys(env)) {
    if (UNSET_WHEN_EMPTY.includes(key.toUpperCase()) && !String(env[key]).trim()) delete env[key];
  }

  return env;
}

function quoteForCmd(arg) {
  return /[\s"&|<>^()%!]/.test(arg) ? `"${arg.replace(/"/g, '""')}"` : arg;
}

function describe(candidate) {
  return candidate.python ? `${candidate.python.label} -m action_platform.mcp` : `${candidate.command} (${candidate.source})`;
}

function launch(candidate, onFallThrough) {
  const needsShell = process.platform === "win32" && /\.(cmd|bat)$/i.test(candidate.command);
  const stdio = ["inherit", "inherit", "pipe"];
  const env = childEnv(process.env);
  const started = Date.now();
  const child = needsShell
    ? spawn([candidate.command, ...candidate.args].map(quoteForCmd).join(" "), { stdio, env, shell: true })
    : spawn(candidate.command, candidate.args, { stdio, env });

  let captured = "";
  child.stderr.on("data", (chunk) => {
    process.stderr.write(chunk);
    if (Date.now() - started < EARLY_EXIT_MS && captured.length < STDERR_LIMIT) captured += chunk.toString();
  });

  const handlers = ["SIGINT", "SIGTERM", "SIGHUP"].map((s) => [
    s,
    () => {
      try {
        child.kill(s);
      } catch {}
    },
  ]);
  for (const [s, h] of handlers) process.on(s, h);
  const detach = () => {
    for (const [s, h] of handlers) process.removeListener(s, h);
  };

  child.on("error", (err) => {
    detach();
    if (FALL_THROUGH.has(err.code) && onFallThrough(candidate, err)) return;
    process.stderr.write(
      `action-platform: failed to start ${describe(candidate)}: ${err.message}\n` +
        `Set ${OVERRIDE} to a working command line, or install uv: https://docs.astral.sh/uv/getting-started/installation/\n`,
    );
    process.exit(127);
  });
  child.on("exit", (code, signal) => {
    detach();
    if (signal) process.kill(process.pid, signal);
    if (code && Date.now() - started < EARLY_EXIT_MS) {
      process.stderr.write(
        `\naction-platform: the server exited with code ${code} right after starting, using ${describe(candidate)}.\n` +
          `Fix the error above, or set ${OVERRIDE} to a working command line, then reconnect with /mcp.\n`,
      );
    }
    process.exit(code ?? 1);
  });
}

function run(argv) {
  const result = resolve(argv);
  if (!result.command) {
    process.stderr.write(failureMessage(result));
    return 127;
  }
  const list = result.all;
  let index = 0;
  const next = () => {
    while (index < list.length) {
      const candidate = list[index++];
      const message = preflight(candidate);
      if (message) {
        process.stderr.write(message);
        process.exit(1);
      }
      launch(candidate, (failed, err) => {
        process.stderr.write(`action-platform: ${describe(failed)} cannot run (${err.code}); trying the next launcher.\n`);
        return next();
      });
      return true;
    }
    return false;
  };
  const started = next();
  return started ? null : 127;
}

module.exports = { resolve, candidates, preflight, splitCommandLine, which, wellKnownUvx, failureMessage, childEnv, OVERRIDE, SPEC, MIN_LIBRARY };

if (require.main === module) {
  const code = run(process.argv.slice(2));
  if (code !== null) process.exit(code);
}
