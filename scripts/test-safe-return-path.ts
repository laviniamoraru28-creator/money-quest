import assert from "node:assert/strict";
import { isSafeReturnPath } from "../src/lib/safe-return-path";

async function main() {
  for (const value of [
    "/en/play/world/money-basics/lesson/l1",
    "/ro/entrepreneur-quest/build?stage=find-a-problem",
    "/",
  ]) assert.equal(isSafeReturnPath(value), true, value);

  for (const value of [
    undefined, null, "", "not-a-path", "//evil.example", "/\\evil.example",
    "https://evil.example/en/play", "/" + "a".repeat(2000),
    42, {}, [],
  ]) assert.equal(isSafeReturnPath(value), false, JSON.stringify(value));

  console.log("PASS: isSafeReturnPath accepts same-site relative paths and rejects protocol-relative, backslash, absolute-URL and malformed input.");
}

void main().catch((error) => { console.error(error); process.exitCode = 1; });
