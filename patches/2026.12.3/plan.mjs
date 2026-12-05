import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

// Exact fragments of the published 2026.12.3 bundles. Short variable names
// are upstream's minified bindings. Only these expressions are replaced.
const targets = [
  {
    file: "stored-model-overrides-DtTsi-Zu.mjs",
    stock: "b8d96b0887c92a13fc84462c205b5436b7ecd77fcd316b61c3e03d1224454fe5",
    patched: "31782ec85f0c2be738f9690a0e032f18702cb50d477dc85d7aa37a21d69970d9",
    edits: [[
      "const n=resolveSessionParentSessionKey(e.sessionKey);",
      "if(typeof e.sessionKey==='string' && /^agent:[^:]+:telegram:direct:[^:]+:thread:/.test(e.sessionKey))return null;const n=resolveSessionParentSessionKey(e.sessionKey);"
    ]],
  },
  {
    file: "reset-preserved-selection-5zr3xVkS.mjs",
    stock: "017f32fbf70dedd2bb8f49c3268bac87a2496b9cf5fe4d022ea09939c20dcc73",
    patched: "b543cede99a1263710b762c6df6cd56008a09fcf2d43b07eeb290109cae07f64",
    edits: [[
      "if(resolveSessionModelOverrideSource(t)===\x60user\x60&&t.modelOverride)",
      "if(e.preserveUserModelOverride!==false && resolveSessionModelOverrideSource(t)===\x60user\x60&&t.modelOverride)"
    ]],
  },
  {
    file: "get-reply-iCEOA3Z7.mjs",
    stock: "6c3124247be2978d00e4ed674eead3dd12fb5d6a6435f6cc7424be6df5506c73",
    patched: "d32910cbded81f7dc0a4308266bc99bf39b86f95d0a7c6a4e0d616ac44efdee1",
    edits: [
      [
        "function resolveReplySessionRolloverState(e,t){const n=resolveResetPreservedSelection({entry:e});",
        "function resolveReplySessionRolloverState(e,t,preserveUserModelOverride){const n=resolveResetPreservedSelection({entry:e,preserveUserModelOverride});"
      ],
      [
        "J?selectSessionModelOverride(J):F?resolveReplySessionRolloverState(F,u):void 0",
        "J?selectSessionModelOverride(J):F?resolveReplySessionRolloverState(F,u,!(O && typeof T==='string' && /^\\/?new(?:\\s|$)/.test(T))):void 0"
      ]
    ],
  },
];

const sha256 = (text) => createHash("sha256").update(text).digest("hex");

export function prepareThreaded(root, checkOnly, checkSyntax) {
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
