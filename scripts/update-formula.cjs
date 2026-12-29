#!/usr/bin/env node
// Updates Formula/raccode.rb from a published Raccode CLI release.
// Usage: node scripts/update-formula.cjs [vX.Y.Z]  (default: latest release)
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const REPO = "crazymartincrazy/raccode-cli";
const FORMULA = path.join(__dirname, "..", "Formula", "raccode.rb");

async function get(url, extra = {}) {
  const res = await fetch(url, { ...extra, signal: AbortSignal.timeout(120000) });
  if (!res.ok) throw new Error(`GET ${url} failed: HTTP ${res.status}`);
  return res;
}

function parseVersion(tag) {
  const m = /^v(\d+)\.(\d+)\.(\d+)$/.exec(tag);
  if (!m) throw new Error(`Expected a stable release tag like v1.2.3, got: ${tag}`);
  return m.slice(1).map(BigInt);
}

function compare(a, b) {
  const x = parseVersion(a), y = parseVersion(b);
  for (let i = 0; i < 3; i++) {
    if (x[i] !== y[i]) return x[i] > y[i] ? 1 : -1;
  }
  return 0;
}

function parseChecksums(text) {
  const sums = new Map();
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const m = /^([0-9a-fA-F]{64}) [ *](\S+)$/.exec(line);
    if (!m) throw new Error(`Invalid checksum line: ${line}`);
    if (sums.has(m[2])) throw new Error(`Duplicate checksum for ${m[2]}`);
    sums.set(m[2], m[1].toLowerCase());
  }
  return sums;
}

async function main() {
  const headers = { Accept: "application/vnd.github+json", "User-Agent": "raccode-homebrew" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const requested = process.argv[2];
  if (requested) parseVersion(requested);
  const endpoint = requested ? `tags/${requested}` : "latest";
  const release = await (await get(`https://api.github.com/repos/${REPO}/releases/${endpoint}`, { headers })).json();
  const tag = release.tag_name;
  parseVersion(tag);
  if (release.draft || release.prerelease) throw new Error(`${tag} is not a stable published release`);

  const original = fs.readFileSync(FORMULA, "utf8");
  const current = /^  version "(\d+\.\d+\.\d+)"$/m.exec(original);
  if (!current) throw new Error("Cannot read the current formula version");
  const cmp = compare(tag, `v${current[1]}`);
  if (cmp < 0) throw new Error(`Refusing to downgrade from v${current[1]} to ${tag}`);
  if (cmp === 0) {
    console.log(`Formula is already at ${tag}`);
    return;
  }

  const download = `https://github.com/${REPO}/releases/download/${tag}`;
  const sums = parseChecksums(await (await get(`${download}/SHA256SUMS.txt`)).text());
  const re = /url "https:\/\/github\.com\/crazymartincrazy\/raccode-cli\/releases\/download\/v[0-9.]+\/(raccode-cli-[a-z]+-[a-z0-9_]+\.tar\.gz)"\n(\s+)sha256 "[0-9a-f]{64}"/g;
  const matches = [...original.matchAll(re)];
  if (matches.length !== 4) throw new Error(`Expected 4 platform archives in the formula, found ${matches.length}`);

  for (const m of matches) {
    const asset = m[1];
    const expected = sums.get(asset);
    if (!expected) throw new Error(`No checksum for ${asset}`);
    const data = Buffer.from(await (await get(`${download}/${asset}`)).arrayBuffer());
    const actual = crypto.createHash("sha256").update(data).digest("hex");
    if (actual !== expected) throw new Error(`SHA-256 verification failed for ${asset}`);
    const tar = require("zlib").gunzipSync(data);
    const name = tar.subarray(0, 100).toString("utf8").replace(/\0.*$/s, "");
    if (name !== "raccode-cli") throw new Error(`Unexpected contents in ${asset}: ${name}`);
  }

  let next = original.replace(re, (_, asset, indent) =>
    `url "${download}/${asset}"\n${indent}sha256 "${sums.get(asset)}"`);
  next = next.replace(/^  version ".*"$/m, `  version "${tag.slice(1)}"`);
  fs.writeFileSync(FORMULA, next);
  console.log(`Updated formula to ${tag}`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
