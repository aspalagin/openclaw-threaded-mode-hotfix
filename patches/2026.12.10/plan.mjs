import { prepareBundles } from "../prepare-bundles.mjs";

// Exact fragments of the published 2026.12.10 bundles. Short variable names
// are upstream's minified bindings. Only these expressions are replaced.
const targets = [
  {
    file: "stored-model-overrides-B_-Vn0Ll.mjs",
    stock: "abc171f9957e80001ca867e5975e369b7ab8a4a90702fe31df52fa02ea3c2039",
    patched: "6c2aec98b04beb9e396a68aa15ddd214ca558f1e91dcdbb563c5cf6f9eb13f15",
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
    file: "get-reply-99CTfHxJ.mjs",
    stock: "ffe3954dac55b826eb4b5202293e4548092b841df9af85cc3ac4ce4d206b8a33",
    patched: "dfd024f90276c1c84c8a08fa09ab5423e323181af89257a00de19a8e7256e17c",
    edits: [
      [
        "function resolveReplySessionRolloverState(e,t){const n=resolveResetPreservedSelection({entry:e});",
        "function resolveReplySessionRolloverState(e,t,preserveUserModelOverride){const n=resolveResetPreservedSelection({entry:e,preserveUserModelOverride});"
      ],
      [
        "Y?selectSessionModelOverride(Y):P?resolveReplySessionRolloverState(P,u):void 0",
        "Y?selectSessionModelOverride(Y):P?resolveReplySessionRolloverState(P,u,!(D && typeof w==='string' && /^\\/?new(?:\\s|$)/.test(w))):void 0"
      ]
    ],
  },
];

export function prepareThreaded(root, checkOnly, checkSyntax) {
  return prepareBundles(targets, root, checkOnly, checkSyntax);
}
