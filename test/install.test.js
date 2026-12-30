"use strict"

const assert = require("node:assert/strict")
const fs = require("node:fs")
const os = require("node:os")
const path = require("node:path")
const { spawnSync } = require("node:child_process")
const { test } = require("node:test")

const ROOT = path.join(__dirname, "..")
const CLI = path.join(ROOT, "bin", "install.js")
const AGENTS = ["project-agentizer.md", "agent-designer.md"]

function run(args) {
  return spawnSync(process.execPath, [CLI, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] })
}

function tempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "project-agentizer-"))
}

test("installs both agents into a custom directory", () => {
  const dir = tempDir()
  const result = run(["--dir", dir])
  assert.equal(result.status, 0, result.stderr)
  for (const file of AGENTS) {
    assert.equal(fs.readFileSync(path.join(dir, file), "utf8"), fs.readFileSync(path.join(ROOT, "agents", file), "utf8"))
  }
})

test("dry run writes nothing", () => {
  const dir = path.join(tempDir(), "agents")
  const result = run(["--dir", dir, "--dry-run"])
  assert.equal(result.status, 0, result.stderr)
  assert.equal(fs.existsSync(dir), false)
})

test("keeps a modified agent without --force and overwrites it with --force", () => {
  const dir = tempDir()
  const target = path.join(dir, "project-agentizer.md")
  fs.writeFileSync(target, "local changes")
  assert.equal(run(["--dir", dir]).status, 0)
  assert.equal(fs.readFileSync(target, "utf8"), "local changes")
  assert.equal(run(["--dir", dir, "--force"]).status, 0)
  assert.notEqual(fs.readFileSync(target, "utf8"), "local changes")
})

test("uninstall removes unmodified agents and keeps modified ones", () => {
  const dir = tempDir()
  run(["--dir", dir])
  fs.writeFileSync(path.join(dir, "agent-designer.md"), "local changes")
  assert.equal(run(["--dir", dir, "--uninstall"]).status, 0)
  assert.equal(fs.existsSync(path.join(dir, "project-agentizer.md")), false)
  assert.equal(fs.existsSync(path.join(dir, "agent-designer.md")), true)
})

test("rejects unknown options", () => {
  const result = run(["--nope"])
  assert.equal(result.status, 1)
  assert.match(result.stderr, /Unknown option/)
})

test("agent files are portable", () => {
  for (const file of AGENTS) {
    const content = fs.readFileSync(path.join(ROOT, "agents", file), "utf8")
    assert.match(content, /^---\r?\n[\s\S]*?\r?\n---\r?\n/, `${file} needs frontmatter`)
    assert.match(content, /^description: .+$/m, `${file} needs a description`)
    assert.doesNotMatch(content, /^model:/m, `${file} must not pin a model`)
    assert.doesNotMatch(content, /[A-Z]:[\\/]Users[\\/]/i, `${file} must not contain personal paths`)
  }
})
