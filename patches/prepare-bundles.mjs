import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

const sha256 = (text) => createHash("sha256").update(text).digest("hex");

export function prepareBundles(targets, root, checkOnly, checkSyntax) {
  return targets.map((target) => {
    const file = path.join(root, "dist", target.file);
    const before = fs.readFileSync(file, "utf8");
    const digest = sha256(before);
    if (digest === target.patched) return { file, before, after: before };
    if (digest !== target.stock) throw new Error("Unrecognized bundle: " + target.file);
    if (checkOnly) throw new Error("Hotfix missing from " + target.file);
    let after = before;
    for (const [original, replacement] of target.edits) {
      if (after.split(original).length !== 2) throw new Error("Expected one matching expression in " + target.file);
      after = after.replace(original, () => replacement);
    }
    if (sha256(after) !== target.patched) throw new Error("Unexpected patch result for " + target.file);
    checkSyntax(after, target.file);
    return { file, before, after };
  });
}
