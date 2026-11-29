"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { resolve, splitCommandLine, failureMessage, OVERRIDE } = require("../scripts/launch.js");

function ctx({ files = [], dirs = {}, vars = {}, platform = "linux", home = "/home/u" } = {}) {
  const fold = (p) => (platform === "win32" ? p.toLowerCase() : p);
  const set = new Set(files.map(fold));
  return { platform, vars, home, isFile: (p) => set.has(fold(p)), readdir: (p) => dirs[p] || [] };
}

const SERVER = ["--from", "action-platform[mcp]", "action-platform-mcp"];

test("override wins over everything", () => {
  const r = resolve([], ctx({ files: ["/bin/uvx", "/opt/x/run"], vars: { PATH: "/bin", [OVERRIDE]: "/opt/x/run mcp --http" } }));
  assert.equal(r.source, OVERRIDE);
  assert.equal(r.command, "/opt/x/run");
  assert.deepEqual(r.args, ["mcp", "--http"]);
});

test("override is resolved on PATH", () => {
  const r = resolve([], ctx({ files: ["/bin/action-platform"], vars: { PATH: "/bin", [OVERRIDE]: "action-platform mcp" } }));
  assert.equal(r.command, "/bin/action-platform");
});

test("missing override does not fall back", () => {
  const r = resolve([], ctx({ files: ["/bin/uvx"], vars: { PATH: "/bin", [OVERRIDE]: "nope mcp" } }));
  assert.equal(r.command, null);
  assert.equal(r.overrideMissing, "nope");
  assert.match(failureMessage(r), /ACTION_PLATFORM_MCP_COMMAND/);
});

test("uvx before uv before installed binary", () => {
  const files = ["/bin/uvx", "/bin/uv", "/bin/action-platform"];
  assert.equal(resolve([], ctx({ files, vars: { PATH: "/bin" } })).source, "uvx");
  const r = resolve([], ctx({ files: files.slice(1), vars: { PATH: "/bin" } }));
  assert.equal(r.source, "uv tool run");
  assert.deepEqual(r.args, ["tool", "run", ...SERVER]);
  const last = resolve([], ctx({ files: files.slice(2), vars: { PATH: "/bin" } }));
  assert.equal(last.source, "action-platform");
  assert.deepEqual(last.args, ["mcp"]);
});

test("uvx args keep the package spec", () => {
  const r = resolve(["--http"], ctx({ files: ["/bin/uvx"], vars: { PATH: "/bin" } }));
  assert.deepEqual(r.args, [...SERVER, "--http"]);
});

test("falls back to well-known locations", () => {
  const r = resolve([], ctx({ files: ["/home/u/.local/bin/uvx"], vars: { PATH: "/bin" } }));
  assert.equal(r.source, "well-known uvx");
  assert.equal(r.command, "/home/u/.local/bin/uvx");
  const c = resolve([], ctx({ files: ["/home/u/.cargo/bin/uvx"], vars: { PATH: "" } }));
  assert.equal(c.command, "/home/u/.cargo/bin/uvx");
});

test("windows finds pip user-scheme uvx.exe, newest Python first", () => {
  const root = "C:\\Users\\u\\AppData\\Roaming\\Python";
  const r = resolve(
    [],
    ctx({
      platform: "win32",
      home: "C:\\Users\\u",
      vars: { PATH: "C:\\Windows", APPDATA: "C:\\Users\\u\\AppData\\Roaming" },
      dirs: { [root]: ["Python311", "Python312", "site-packages"] },
      files: [`${root}\\Python311\\Scripts\\uvx.exe`, `${root}\\Python312\\Scripts\\uvx.exe`],
    }),
  );
  assert.equal(r.command, `${root}\\Python312\\Scripts\\uvx.exe`);
});

test("windows finds LOCALAPPDATA install and uvx.exe on PATH", () => {
  const local = "C:\\Users\\u\\AppData\\Local";
  const r = resolve(
    [],
    ctx({
      platform: "win32",
      home: "C:\\Users\\u",
      vars: { PATH: "C:\\Windows", LOCALAPPDATA: local },
      dirs: { [`${local}\\Programs\\Python`]: ["Python313"] },
      files: [`${local}\\Programs\\Python\\Python313\\Scripts\\uvx.exe`],
    }),
  );
  assert.equal(r.source, "well-known uvx");
  const onPath = resolve([], ctx({ platform: "win32", vars: { Path: "C:\\uv" }, files: ["C:\\uv\\uvx.exe"] }));
  assert.equal(onPath.command.toLowerCase(), "c:\\uv\\uvx.exe");
});

test("nothing found yields an actionable message", () => {
  const r = resolve([], ctx({ vars: { PATH: "" } }));
  assert.equal(r.command, null);
  const msg = failureMessage(r);
  assert.match(msg, /winget install astral-sh\.uv/);
  assert.match(msg, /install\.ps1/);
  assert.match(msg, /install\.sh/);
  assert.match(msg, /ACTION_PLATFORM_MCP_COMMAND/);
});

test("splitCommandLine handles quotes", () => {
  assert.deepEqual(splitCommandLine('"C:\\Program Files\\uv\\uvx.exe" --from "a b" x'), [
    "C:\\Program Files\\uv\\uvx.exe",
    "--from",
    "a b",
    "x",
  ]);
});
