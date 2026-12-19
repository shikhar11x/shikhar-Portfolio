import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tokenFile = path.join(root, "src", "styles", "tokens.css");
const sourceRoots = [path.join(root, "src"), path.join(root, "api")];
const extensions = new Set([".css", ".html", ".js", ".jsx", ".ts", ".tsx"]);
const rules = [
  { label: "hex color", expression: /#[\da-f]{3,8}\b/gi },
  { label: "literal duration", expression: /\b\d+(?:\.\d+)?(?:ms|s)\b/gi },
  { label: "custom cubic-bezier", expression: /cubic-bezier\s*\(/gi },
];
const violations = [];

async function collectFiles(target) {
  const info = await stat(target);
  if (!info.isDirectory()) return [target];

  const entries = await readdir(target, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => collectFiles(path.join(target, entry.name)))
  );
  return nested.flat();
}

for (const sourceRoot of sourceRoots) {
  const files = await collectFiles(sourceRoot);
  for (const file of files) {
    if (file === tokenFile || !extensions.has(path.extname(file))) continue;
    const contents = await readFile(file, "utf8");
    const lines = contents.split(/\r?\n/);
    lines.forEach((line, index) => {
      for (const rule of rules) {
        rule.expression.lastIndex = 0;
        if (rule.expression.test(line)) {
          violations.push(
            `${path.relative(root, file)}:${index + 1}: ${rule.label}`
          );
        }
      }
    });
  }
}

if (violations.length) {
  console.error("Design-token guard found hardcoded values:");
  console.error(violations.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Design-token guard passed.");
}
