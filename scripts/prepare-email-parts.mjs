#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const [sourcePath, outputDirectory, maxBytesArg] = process.argv.slice(2);
if (!sourcePath || !outputDirectory) {
  throw new Error("Usage: node scripts/prepare-email-parts.mjs <source-file> <output-directory> [max-bytes]");
}

const MAX_PART_BYTES = maxBytesArg === undefined ? 1024 * 1024 : Number(maxBytesArg);
if (!Number.isSafeInteger(MAX_PART_BYTES) || MAX_PART_BYTES < 1 || MAX_PART_BYTES > 1024 * 1024) {
  throw new Error("Maximum attachment size must be an integer between 1 and 1,048,576 bytes.");
}

const source = fs.readFileSync(sourcePath);
if (!source.length) throw new Error("Standalone source file is empty.");

// Split only at UTF-8 code-point boundaries. The resulting attachment bytes
// are otherwise copied verbatim: no headers, footers, labels, or metadata.
const chunks = [];
for (let offset = 0; offset < source.length;) {
  let end = Math.min(offset + MAX_PART_BYTES, source.length);
  if (end < source.length) {
    while (end > offset && (source[end] & 0xc0) === 0x80) end -= 1;
  }
  if (end <= offset) throw new Error("Could not split the source at a UTF-8 boundary.");
  chunks.push(source.subarray(offset, end));
  offset = end;
}

fs.rmSync(outputDirectory, { recursive: true, force: true });
fs.mkdirSync(outputDirectory, { recursive: true });
const total = chunks.length;
const names = chunks.map((chunk, index) => {
  const name = "alfacode-part-" + String(index + 1).padStart(3, "0") +
    "-of-" + String(total).padStart(3, "0") + ".bin";
  const destination = path.join(outputDirectory, name);
  fs.writeFileSync(destination, chunk);
  if (fs.statSync(destination).size > MAX_PART_BYTES) {
    throw new Error("Attachment exceeds the configured maximum size: " + name);
  }
  return name;
});

const reconstructed = Buffer.concat(names.map(name => fs.readFileSync(path.join(outputDirectory, name))));
const sourceHash = crypto.createHash("sha256").update(source).digest("hex");
const reconstructedHash = crypto.createHash("sha256").update(reconstructed).digest("hex");
if (!reconstructed.equals(source) || reconstructedHash !== sourceHash) {
  throw new Error("Attachment parts do not reconstruct the original standalone file byte-for-byte.");
}

const result = {
  files: names,
  attachments: names.map(name => path.join(outputDirectory, name)).join(","),
  totalParts: total,
  sourceBytes: source.length,
  maxPartBytes: MAX_PART_BYTES,
  sha256: sourceHash
};
process.stdout.write("attachments=" + result.attachments + "\n");
process.stdout.write("total_parts=" + result.totalParts + "\n");
process.stdout.write("source_bytes=" + result.sourceBytes + "\n");
process.stdout.write("sha256=" + result.sha256 + "\n");
