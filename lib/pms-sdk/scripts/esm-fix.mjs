import fs from "node:fs";
import path from "node:path";

const distDir = path.resolve("dist");
const jsFiles = [];

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath);
    } else if (entry.isFile() && fullPath.endsWith(".js")) {
      jsFiles.push(fullPath);
    }
  }
}

function needsExtension(specifier) {
  return !specifier.endsWith(".js") &&
    !specifier.endsWith(".mjs") &&
    !specifier.endsWith(".cjs") &&
    !specifier.endsWith(".json");
}

function rewriteSpecifier(specifier) {
  if (!specifier.startsWith("./") && !specifier.startsWith("../")) return specifier;
  if (!needsExtension(specifier)) return specifier;
  return `${specifier}.js`;
}

function fixFile(filePath) {
  const content = fs.readFileSync(filePath, "utf8");
  const importExportRegex = /\b(from\s+["'])(\.{1,2}\/[^"']+)(["'])/g;
  const sideEffectRegex = /\bimport\s+(["'])(\.{1,2}\/[^"']+)\1/g;
  let updated = content.replace(importExportRegex, (_match, start, specifier, end) => {
    return `${start}${rewriteSpecifier(specifier)}${end}`;
  });
  updated = updated.replace(sideEffectRegex, (_match, quote, specifier) => {
    return `import ${quote}${rewriteSpecifier(specifier)}${quote}`;
  });
  if (updated !== content) {
    fs.writeFileSync(filePath, updated, "utf8");
  }
}

walk(distDir);
jsFiles.forEach(fixFile);