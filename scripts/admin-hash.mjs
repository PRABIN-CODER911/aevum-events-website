#!/usr/bin/env node
// Generate an ADMIN_PASSWORD_HASH value for the AEVUM admin dashboard.
// Usage:
//   node scripts/admin-hash.mjs "a long strong passphrase"
//   printf '%s' "a long strong passphrase" | node scripts/admin-hash.mjs

import { hashPassword } from "../server/auth.js";

async function readPassword() {
  if (process.argv[2]) return process.argv[2];
  if (process.stdin.isTTY) {
    console.error("Usage: node scripts/admin-hash.mjs \"your strong admin passphrase\"");
    process.exit(1);
  }
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks.map((chunk) => Buffer.from(chunk))).toString("utf8").replace(/\r?\n$/, "");
}

const password = await readPassword();
if (password.length < 10) {
  console.error("Please use an admin passphrase of at least 10 characters.");
  process.exit(1);
}

console.log(hashPassword(password));
console.log("");
console.log("Store the line above as ADMIN_PASSWORD_HASH in Settings → Environment variables.");
console.log("Also set SESSION_SECRET to a separate random string of at least 32 characters.");
