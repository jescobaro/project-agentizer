#!/usr/bin/env node
"use strict"

const fs = require("node:fs")
const os = require("node:os")
const path = require("node:path")
const readline = require("node:readline/promises")

const AGENTS = ["project-agentizer.md", "agent-designer.md"]
const SOURCE_DIR = path.join(__dirname, "..", "agents")

const HELP = `Install the project-agentizer and agent-designer agents for OpenCode.

Usage:
  npx github:jescobaro/project-agentizer [options]

Options:
  --project      Install into ./.opencode/agents (current project only)
  --dir <path>   Install into a custom agents directory
  --uninstall    Remove the installed agents
  --force        Overwrite or remove without asking
  --dry-run      Show what would happen without writing anything
  -h, --help     Show this help

By default the agents are installed globally into
$XDG_CONFIG_HOME/opencode/agents or ~/.config/opencode/agents.`

function parseArgs(argv) {
  const options = { project: false, dir: undefined, uninstall: false, force: false, dryRun: false, help: false }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === "--project") options.project = true
    else if (arg === "--uninstall") options.uninstall = true
    else if (arg === "--force") options.force = true
    else if (arg === "--dry-run") options.dryRun = true
    else if (arg === "-h" || arg === "--help") options.help = true
    else if (arg === "--dir") {
      const value = argv[++i]
      if (!value) throw new Error("--dir needs a path")
      options.dir = value
    } else throw new Error(`Unknown option: ${arg}`)
  }
  if (options.project && options.dir) throw new Error("Use either --project or --dir, not both")
  return options
}

function targetDir(options) {
  if (options.dir) return path.resolve(options.dir)
  if (options.project) return path.resolve(".opencode", "agents")
  const configHome = process.env.XDG_CONFIG_HOME || path.join(os.homedir(), ".config")
  return path.join(configHome, "opencode", "agents")
}

async function confirm(question, options) {
  if (options.force) return true
  if (!process.stdin.isTTY) return false
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  try {
    const answer = await rl.question(`${question} [y/N] `)
    return /^y(es)?$/i.test(answer.trim())
  } finally {
    rl.close()
  }
}

async function install(dir, options) {
  if (!options.dryRun) fs.mkdirSync(dir, { recursive: true })
  for (const file of AGENTS) {
    const source = fs.readFileSync(path.join(SOURCE_DIR, file), "utf8")
    const target = path.join(dir, file)
    if (fs.existsSync(target)) {
      if (fs.readFileSync(target, "utf8") === source) {
        console.log(`  up to date  ${target}`)
        continue
      }
      if (!(await confirm(`${target} already exists and differs. Overwrite?`, options))) {
        console.log(`  skipped     ${target} (use --force to overwrite)`)
        continue
      }
      if (!options.dryRun) fs.writeFileSync(target, source)
      console.log(`  updated     ${target}`)
      continue
    }
    if (!options.dryRun) fs.writeFileSync(target, source)
    console.log(`  installed   ${target}`)
  }
}

async function uninstall(dir, options) {
  for (const file of AGENTS) {
    const target = path.join(dir, file)
    if (!fs.existsSync(target)) {
      console.log(`  not found   ${target}`)
      continue
    }
    const source = fs.readFileSync(path.join(SOURCE_DIR, file), "utf8")
    const modified = fs.readFileSync(target, "utf8") !== source
    if (modified && !(await confirm(`${target} has local changes. Remove anyway?`, options))) {
      console.log(`  kept        ${target} (use --force to remove)`)
      continue
    }
    if (!options.dryRun) fs.rmSync(target)
    console.log(`  removed     ${target}`)
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2))
  if (options.help) {
    console.log(HELP)
    return
  }
  const dir = targetDir(options)
  console.log(`${options.uninstall ? "Uninstalling from" : "Installing into"} ${dir}${options.dryRun ? " (dry run)" : ""}`)
  if (options.uninstall) await uninstall(dir, options)
  else await install(dir, options)
  if (!options.uninstall && !options.dryRun) {
    console.log("\nDone. OpenCode reloads agents automatically; run /reload if they do not appear.")
  }
}

main().catch((error) => {
  console.error(`Error: ${error.message}`)
  process.exitCode = 1
})
