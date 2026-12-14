#!/usr/bin/env -S node

import createError from '@fastify/error'
import { execFileSync, execSync } from 'node:child_process'
import { readFile, writeFile } from 'node:fs/promises'
import { gt, inc, valid, type ReleaseType } from 'semver'

type UserInfo = [string, string]

const InvalidVersionError = createError(
  'SKELETON_INVALID_VERSION',
  'Supply a valid release version or one of patch, minor, or major.'
)
const InvalidCurrentVersionError = createError(
  'SKELETON_INVALID_CURRENT_VERSION',
  'The package manifest must contain a valid current version.'
)
const NonIncreasingVersionError = createError(
  'SKELETON_NON_INCREASING_VERSION',
  'Release version %s must be greater than current version %s.'
)

function getUserInfo (): UserInfo {
  const username = process.argv[3] ?? process.env.GITHUB_ACTOR
  const defaultUser = 'mcollina'

  const users: Record<string, UserInfo> = {
    mcollina: ['Matteo Collina', 'hello@matteocollina.com'],
    ShogunPanda: ['Paolo Insogna', 'paolo@cowtech.it']
  }

  let userInfo = users[username]

  if (!userInfo) {
    userInfo = users[defaultUser]
  }

  return userInfo
}

async function getVersion (): Promise<string> {
  const input = process.argv[2]
  if (!input) {
    throw new InvalidVersionError()
  }

  const contents = await readFile('package.json', 'utf8')
  const packageJson = JSON.parse(contents)
  const currentVersion = valid(packageJson.version)
  if (!currentVersion) {
    throw new InvalidCurrentVersionError()
  }

  const version = ['minor', 'major', 'patch'].includes(input)
    ? inc(currentVersion, input as ReleaseType)
    : valid(input)
  if (!version) {
    throw new InvalidVersionError()
  }
  if (!gt(version, currentVersion)) {
    throw new NonIncreasingVersionError(version, currentVersion)
  }

  return version
}

async function updatePackageJson (version: string): Promise<void> {
  const contents = await readFile('package.json', 'utf8')
  const packageJson = JSON.parse(contents)
  packageJson.version = version
  await writeFile('package.json', `${JSON.stringify(packageJson, null, 2)}\n`)

  // Keep the release manifest and lockfile in sync before recording the bump.
  execFileSync('pnpm', ['install', '--lockfile-only', '--no-frozen-lockfile', '--ignore-scripts'], {
    stdio: 'inherit'
  })
}

const userInfo = getUserInfo()
const version = await getVersion()

await updatePackageJson(version)

if (process.env.GITHUB_ACTIONS === 'true') {
  execSync(`git config --global user.name "${userInfo[0]}"`)
  execSync(`git config --global user.email "${userInfo[1]}"`)
}

// Leave unrelated staged and unstaged changes out of the release commit.
execFileSync('git', [
  'commit',
  '--only',
  '-m',
  `chore: Bumped v${version}.`,
  '-m',
  `Signed-off-by: ${userInfo[0]} <${userInfo[1]}>`,
  '--',
  'package.json',
  'pnpm-lock.yaml'
], { stdio: 'inherit' })
