#!/usr/bin/env node
/**
 * Fail if toolchain.json disagrees with package.json, .yarnrc.yml, or ci.yml env.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function fail(message) {
  console.error(`verify-toolchain: ${message}`)
  process.exit(1)
}

const tcPath = path.join(root, 'toolchain.json')
if (!fs.existsSync(tcPath)) {
  fail('missing toolchain.json')
}

const { node: nodeVer, yarn: yarnVer } = JSON.parse(fs.readFileSync(tcPath, 'utf8'))
if (!nodeVer || !yarnVer) {
  fail('toolchain.json must set "node" and "yarn"')
}

const nodeMajor = String(nodeVer).split('.')[0]
const yarnExpected = String(yarnVer)

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
const pmMatch = /^yarn@(.+)$/.exec(pkg.packageManager ?? '')
if (!pmMatch || pmMatch[1] !== yarnExpected) {
  fail(
    `package.json packageManager "${pkg.packageManager ?? ''}" expected yarn@${yarnExpected}`,
  )
}

if (pkg.engines?.node) {
  const eng = String(pkg.engines.node)
  if (!eng.includes(nodeMajor)) {
    fail(`engines.node "${eng}" does not include major ${nodeMajor}`)
  }
}

const yarnrcPath = path.join(root, '.yarnrc.yml')
if (fs.existsSync(yarnrcPath)) {
  const yarnrc = fs.readFileSync(yarnrcPath, 'utf8')
  const pathMatch = /yarnPath:\s*\.yarn\/releases\/yarn-([\d.]+)\.cjs/.exec(yarnrc)
  if (pathMatch && pathMatch[1] !== yarnExpected) {
    fail(`.yarnrc.yml yarnPath ${pathMatch[1]} != toolchain yarn ${yarnExpected}`)
  }
}

const ciPath = path.join(root, '.github/workflows/ci.yml')
if (fs.existsSync(ciPath)) {
  const ci = fs.readFileSync(ciPath, 'utf8')
  const nodeEnv = /TOOLCHAIN_NODE:\s*["']?([^"'\n]+)/.exec(ci)?.[1]?.trim()
  const yarnEnv = /TOOLCHAIN_YARN:\s*["']?([^"'\n]+)/.exec(ci)?.[1]?.trim()
  if (nodeEnv !== String(nodeVer)) {
    fail(`ci.yml TOOLCHAIN_NODE "${nodeEnv ?? 'missing'}" != ${nodeVer}`)
  }
  if (yarnEnv !== yarnExpected) {
    fail(`ci.yml TOOLCHAIN_YARN "${yarnEnv ?? 'missing'}" != ${yarnExpected}`)
  }
}

console.log(`verify-toolchain: ok (node ${nodeVer}, yarn ${yarnExpected})`)