import { prepareBundles } from "../prepare-bundles.mjs";

// Exact fragments of the published 2026.12.15 bundles. Short variable names
// are upstream's minified bindings. Only these expressions are replaced.
const targets = [
  {
    file: "stored-model-overrides-C-FDmLuU.mjs",
    stock: "4c1f2e65bde85d2c7dfb46f12407456a8b8719e966d8cd6a4aea7a4caea572cc",
    patched: "2bb51be031900c155ba1b9b9eaf8db519bea112a5598a1bce754a982fd54cddf",
    edits: [[
      "const n=resolveSessionParentSessionKey(e.sessionKey);",
      "if(typeof e.sessionKey==='string' && /^agent:[^:]+:telegram:direct:[^:]+:thread:/.test(e.sessionKey))return null;const n=resolveSessionParentSessionKey(e.sessionKey);"
    ]],
  },
  {
    file: "reset-preserved-selection-BuW2NSSL.mjs",
    stock: "4020eaca89e898a27191ecafab76a720b86a06afd9a2924866bbfa62e2ecc482",
    patched: "f8ce68781020fe52a5a24b9f683bdaba5eded6ac3ade3224a69e2b2fbd36d655",
    edits: [[
      "if(resolveSessionModelOverrideSource(t)===\x60user\x60&&t.modelOverride)",
      "if(e.preserveUserModelOverride!==false && resolveSessionModelOverrideSource(t)===\x60user\x60&&t.modelOverride)"
    ]],
  },
  {
    file: "get-reply-NMIceGUB.mjs",
    stock: "582099fe233ffc5febef773bcc3f30587b6b5a9a3ccd357bb12912fa1fc6b686",
    patched: "80e28d1138cc8cb7aac6913ebd6ba0c23d1302a485eb5e4c5eb4bf787dc40e70",
    edits: [
      [
        "function resolveReplySessionRolloverState(e,t){const n=resolveResetPreservedSelection({entry:e});",
        "function resolveReplySessionRolloverState(e,t,preserveUserModelOverride){const n=resolveResetPreservedSelection({entry:e,preserveUserModelOverride});"
      ],
      [
        "J?selectSessionModelOverride(J):P?resolveReplySessionRolloverState(P,u):void 0",
        "J?selectSessionModelOverride(J):P?resolveReplySessionRolloverState(P,u,!(D && typeof w==='string' && /^\\/?new(?:\\s|$)/.test(w))):void 0"
      ]
    ],
  },
];

export function prepareThreaded(root, checkOnly, checkSyntax) {
  return prepareBundles(targets, root, checkOnly, checkSyntax);
}
