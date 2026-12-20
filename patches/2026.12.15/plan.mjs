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
  // Mark only Telegram DM auto-labels. Forward the marker to each label
  // attempt, then decide on the actual V2 authorization, not a model name.
  // Leave the relay requirement and all other callers untouched.
  {
    file: "bot-message-RP7iHHl4.mjs",
    stock: "26f461ca5ca6badb85f3f9b2e4acfa6ebead055d61ad97e9befed7a07712b6e4",
    patched: "45fcc6134f231e1fef5bddd64cfa905499230477a5e45f3866066c3b9aa1ea36",
    edits: [[
      "generateConversationLabel({userMessage:l,prompt:u.prompt,",
      "generateConversationLabel({telegramDmLabel:true,userMessage:l,prompt:u.prompt,"
    ]],
  },
  {
    file: "conversation-label-generator-CYmPmfO3.mjs",
    stock: "12a57a84ba5676328e65c6e89a3be6004aad42d7a954274f6e2dbe5019c534fb",
    patched: "6ac2e5dd7b934a39f15dca1270954aad411d5d2e39bfd68cc3eb22403cb4394c",
    edits: [[
      "runUtilityCompletion({purpose:`conversation-label`,config:e.cfg,",
      "runUtilityCompletion({purpose:`conversation-label`,...e.telegramDmLabel===true?{telegramDmLabel:true}:{},config:e.cfg,"
    ]],
  },
  {
    file: "isolated-completion-CFaITACr.mjs",
    stock: "caa61d7aff04f3a50cb8bbe8afba281022821497145861bc0d27e001b0b56cbb",
    patched: "2012ff4ff2e3f18f6288f47b8cb9e10053e8ead9d07c8ed87f4a8c89c5b50461",
    edits: [[
      "streamParams:resolveIsolatedStreamParams(y,a)}),e=>e.assistant)",
      "streamParams:y.telegramDmLabel===true&&y.purpose===\"conversation-label\"&&S.id===\"codex\"&&e.owner===\"harness\"&&e.plan?.modelRoute?.authRequirement===\"subscription\"?void 0:resolveIsolatedStreamParams(y,a)}),e=>e.assistant)"
    ]],
  },
];

export function prepareThreaded(root, checkOnly, checkSyntax) {
  return prepareBundles(targets, root, checkOnly, checkSyntax);
}
