import { prepareBundles } from "../prepare-bundles.mjs";

// Exact fragments of the published 2026.12.27 bundles. Short variable names
// are upstream's minified bindings. Only these expressions are replaced.
const targets = [
  {
    file: "stored-model-overrides-CTSyolNR.mjs",
    stock: "3ce686f1c7235fb06409ecd5022ad15a8e2b972c124e826dbe7fe2af5b362540",
    patched: "126f3d0e9f69b857d8007c4d2d7309541f83c2cf8a6b9dca83d81f15d8a25e64",
    edits: [[
      "const n=resolveSessionParentSessionKey(e.sessionKey);",
      "if(typeof e.sessionKey==='string' && /^agent:[^:]+:telegram:direct:[^:]+:thread:/.test(e.sessionKey))return null;const n=resolveSessionParentSessionKey(e.sessionKey);"
    ]],
  },
  {
    file: "reset-preserved-selection-O7TbhjfV.mjs",
    stock: "1360580271dde461cdaa164bb15d63b72624a943af4645b7281e6a400dcef67e",
    patched: "b0d93671f53eebda258dcc683360ae83d4a536ea7abca4a186282e9f3dd28dbd",
    edits: [[
      "if(resolveSessionModelOverrideSource(t)===\x60user\x60&&t.modelOverride)",
      "if(e.preserveUserModelOverride!==false && resolveSessionModelOverrideSource(t)===\x60user\x60&&t.modelOverride)"
    ]],
  },
  // This release defines resolveReplySessionRolloverState in its own bundle;
  // get-reply imports it. Patch the definition there and the one get-reply
  // call that tells an explicit /new from every other rollover. Callers that
  // pass two arguments keep the upstream result.
  {
    file: "session-rollover-state-D4_0QrIK.mjs",
    stock: "6decbcfaaa7a8a3a65fc0e64891b9550e5b3a82ebe450dc38219c331903b2ded",
    patched: "1fe6d1dad4e5c4761ef0ce37ad6e563dc6c9eff7c1b623fa12bc9a2f46b0a358",
    edits: [[
      "function resolveReplySessionRolloverState(e,t){const n=resolveResetPreservedSelection({entry:e});",
      "function resolveReplySessionRolloverState(e,t,preserveUserModelOverride){const n=resolveResetPreservedSelection({entry:e,preserveUserModelOverride});"
    ]],
  },
  {
    file: "get-reply-TbQMjHNF.mjs",
    stock: "e8516b60687a223b81cba3f7f70be916cbb25d6046e5741ee426f704e7aabaaa",
    patched: "8b19820daa74c4d4b7335a58aa9d72e427094724a182dbb34efc4bc0bc839825",
    edits: [[
      "q?selectSessionModelOverride(q):F?resolveReplySessionRolloverState(F,u):void 0",
      "q?selectSessionModelOverride(q):F?resolveReplySessionRolloverState(F,u,!(D && typeof w==='string' && /^\\/?new(?:\\s|$)/.test(w))):void 0"
    ]],
  },
  // Mark only Telegram DM auto-labels. Forward the marker to each label
  // attempt, then decide on the actual V2 authorization, not a model name.
  // Leave the relay requirement and all other callers untouched.
  {
    file: "bot-message-BKz4olhF.mjs",
    stock: "0d43df466e78323c005a3d42f84fdfc31a4882fadac9cd3087c7021df909224f",
    patched: "44749516b15ec87e44f9865eef5b78ef427a17deea044bbd638439a547d3d752",
    edits: [[
      "generateConversationLabel({userMessage:l,prompt:u.prompt,",
      "generateConversationLabel({telegramDmLabel:true,userMessage:l,prompt:u.prompt,"
    ]],
  },
  {
    file: "conversation-label-generator-C0umpPdv.mjs",
    stock: "8689dca8dea1a2473880a626b306c6e26f1085c23d02ec1db4bb1e529b062866",
    patched: "573b35aa074666889bbea1b5da469fc82dd5502c920ab8d4ca1b19b372aac8ff",
    edits: [[
      "runUtilityCompletion({purpose:`conversation-label`,config:e.cfg,",
      "runUtilityCompletion({purpose:`conversation-label`,...e.telegramDmLabel===true?{telegramDmLabel:true}:{},config:e.cfg,"
    ]],
  },
  {
    file: "isolated-completion-CWC4uHcA.mjs",
    stock: "8d5c42c17e2de47688b35c43aa39db5a3c30556513ab6a5a15ae59eca8fc52c5",
    patched: "3795cb0d46503b089d068def0747be8e2661db88eae796f9626ca7f423df646b",
    edits: [[
      "streamParams:resolveIsolatedStreamParams(y,a)}),e=>e.assistant)",
      "streamParams:y.telegramDmLabel===true&&y.purpose===\"conversation-label\"&&S.id===\"codex\"&&e.owner===\"harness\"&&e.plan?.modelRoute?.authRequirement===\"subscription\"?void 0:resolveIsolatedStreamParams(y,a)}),e=>e.assistant)"
    ]],
  },
];

export function prepareThreaded(root, checkOnly, checkSyntax) {
  return prepareBundles(targets, root, checkOnly, checkSyntax);
}
