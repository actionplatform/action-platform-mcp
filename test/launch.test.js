"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { resolve, candidates, preflight, splitCommandLine, failureMessage, childEnv, OVERRIDE, SPEC, MIN_LIBRARY } = require("../scripts/launch.js");

function ctx({ files = [], dirs = {}, vars = {}, platform = "linux", home = "/home/u", withPackage = [], withMcp = true } = {}) {
  const fold = (p) => (platform === "win32" ? p.toLowerCase() : p);
  const set = new Set(files.map(fold));
  const ok = new Set(withPackage.map(fold));
  const probe = (command, args) => {
    const code = args[args.length - 1];
    const has = ok.has(fold(command));
    const needsMcp = /\bmcp\b/.test(code);
    return { status: has && (!needsMcp || withMcp) ? 0 : 1, stderr: "" };
  };
  return { platform, vars, home, isFile: (p) => set.has(fold(p)), readdir: (p) => dirs[p] || [], probe };
}

const SERVER = ["--from", SPEC, "action-platform-mcp"];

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

test("uvx before uv before python before installed binary", () => {
  const files = ["/bin/uvx", "/bin/uv", "/bin/python3", "/bin/action-platform"];
  const withPackage = ["/bin/python3"];
  const vars = { PATH: "/bin" };
  assert.equal(resolve([], ctx({ files, vars, withPackage })).source, "uvx");
  const r = resolve([], ctx({ files: files.slice(1), vars, withPackage }));
  assert.equal(r.source, "uv tool run");
  assert.deepEqual(r.args, ["tool", "run", ...SERVER]);
  const py = resolve([], ctx({ files: files.slice(2), vars, withPackage }));
  assert.equal(py.source, "python");
  assert.equal(py.command, "/bin/python3");
  assert.deepEqual(py.args, ["-m", "action_platform.mcp"]);
  const last = resolve([], ctx({ files: files.slice(3), vars, withPackage }));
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

test("python without action_platform is skipped", () => {
  const r = resolve([], ctx({ files: ["/bin/python3", "/bin/action-platform"], vars: { PATH: "/bin" } }));
  assert.equal(r.source, "action-platform");
});

test("python server passes extra arguments through", () => {
  const r = resolve(["--http"], ctx({ files: ["/bin/python"], withPackage: ["/bin/python"], vars: { PATH: "/bin" } }));
  assert.deepEqual(r.args, ["-m", "action_platform.mcp", "--http"]);
});

test("windows prefers py -3 over a blocked action-platform.exe", () => {
  const r = resolve(
    [],
    ctx({
      platform: "win32",
      vars: { PATH: "C:\\Windows;C:\\Scripts" },
      files: ["C:\\Windows\\py.exe", "C:\\Scripts\\action-platform.exe"],
      withPackage: ["C:\\Windows\\py.exe"],
    }),
  );
  assert.equal(r.source, "python");
  assert.deepEqual(r.args, ["-3", "-m", "action_platform.mcp"]);
});

test("windows finds python.exe under LOCALAPPDATA and APPDATA, newest first", () => {
  const local = "C:\\Users\\u\\AppData\\Local";
  const roaming = "C:\\Users\\u\\AppData\\Roaming";
  const newest = `${local}\\Programs\\Python\\Python313\\python.exe`;
  const older = `${roaming}\\Python\\Python311\\python.exe`;
  const base = {
    platform: "win32",
    home: "C:\\Users\\u",
    vars: { PATH: "C:\\Windows", LOCALAPPDATA: local, APPDATA: roaming },
    dirs: { [`${local}\\Programs\\Python`]: ["Python313"], [`${roaming}\\Python`]: ["Python311"] },
    files: [newest, older],
  };
  const both = candidates([], ctx({ ...base, withPackage: [newest, older] })).list.filter((c) => c.source === "python");
  assert.deepEqual(both.map((c) => c.command), [`${roaming}\\Python\\Python311\\python.exe`, newest]);
  const only = resolve([], ctx({ ...base, withPackage: [older] }));
  assert.equal(only.command, older);
});

test("blocked exe stays a later candidate so spawn errors can fall through", () => {
  const { list } = candidates(
    [],
    ctx({ files: ["/bin/python3", "/bin/action-platform", "/home/u/.local/bin/uvx"], withPackage: ["/bin/python3"], vars: { PATH: "/bin" } }),
  );
  assert.deepEqual(list.map((c) => c.source), ["python", "action-platform", "well-known uvx"]);
});

test("override does not add fall-through candidates", () => {
  const { list } = candidates([], ctx({ files: ["/bin/uvx", "/opt/run"], vars: { PATH: "/bin", [OVERRIDE]: "/opt/run" } }));
  assert.equal(list.length, 1);
});

test("preflight reports a missing mcp extra", () => {
  const files = ["/bin/python3"];
  const c = ctx({ files, withPackage: files, withMcp: false, vars: { PATH: "/bin" } });
  const r = resolve([], c);
  const message = preflight(r, c);
  assert.equal(
    message,
    'action-platform is installed without the MCP extra: run  /bin/python3 -m pip install "action-platform[mcp]>=0.86.0"  then reconnect with /mcp\n',
  );
});

test("preflight passes with the extra and ignores non-python launchers", () => {
  const files = ["/bin/python3", "/bin/uvx"];
  const c = ctx({ files, withPackage: files, vars: { PATH: "/bin" } });
  assert.equal(preflight(resolve([], ctx({ files: ["/bin/python3"], withPackage: files, vars: { PATH: "/bin" } })), c), null);
  assert.equal(preflight(resolve([], c), c), null);
});

test("preflight names py -3 on windows", () => {
  const c = ctx({
    platform: "win32",
    vars: { PATH: "C:\\Windows" },
    files: ["C:\\Windows\\py.exe"],
    withPackage: ["C:\\Windows\\py.exe"],
    withMcp: false,
  });
  assert.match(preflight(resolve([], c), c), /run  py -3 -m pip install "action-platform\[mcp\]>=0\.86\.0"/);
});

test("uvx asks for a minimum library so a stale cached one is replaced", () => {
  assert.equal(SPEC, `action-platform[mcp]>=${MIN_LIBRARY}`);
  assert.match(MIN_LIBRARY, /^\d+\.\d+\.\d+$/);
  const r = resolve([], ctx({ files: ["/bin/uvx"], vars: { PATH: "/bin" } }));
  assert.equal(r.args[1], SPEC);
});

test("the directory manifest asks for the same minimum library", () => {
  const manifest = require("../directory/.mcp.json");
  assert.deepEqual(manifest.mcpServers["action-platform"].args, ["--from", SPEC, "action-platform-mcp"]);
});

test("the plugin manifest passes no empty templates variable", () => {
  const manifest = require("../.mcp.json");
  assert.equal(manifest.mcpServers["action-platform"].env, undefined);
});

test("empty templates variables are dropped from the server environment", () => {
  const vars = { PATH: "/bin", ACTION_PLATFORM_TEMPLATES: "", action_platform_templates_ref: " ", ACTION_PLATFORM_TEMPLATES_REPO: "https://x/t.git" };
  assert.deepEqual(childEnv(vars), { PATH: "/bin", ACTION_PLATFORM_TEMPLATES_REPO: "https://x/t.git" });
});

test("a set templates directory is kept", () => {
  assert.deepEqual(childEnv({ ACTION_PLATFORM_TEMPLATES: "/srv/t" }), { ACTION_PLATFORM_TEMPLATES: "/srv/t" });
});
