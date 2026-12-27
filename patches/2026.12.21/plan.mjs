import { prepareBundles } from "../prepare-bundles.mjs";

// Exact fragments of the published 2026.12.21 bundles. Short variable names
// are upstream's minified bindings. Only these expressions are replaced.
const targets = [
  {
    file: "stored-model-overrides-y5lhWRQ5.mjs",
    stock: "60354bdd6b73fc7aea6f7cb6d4667fb23ea4314a0e6c2b8371f5477f67205e09",
    patched: "4f23bcabd98321ed3d77e5634435475acacf41b9b9ec405cb726aa51384bb938",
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
    file: "session-rollover-state-D8eagZXd.mjs",
    stock: "817def3bedb836fdc89a0e26eae75dbc366e764c33063303186c17d9658f21b2",
    patched: "6eb0680c87fe4baa210493056619860982e9921d6089bfce1cd20fe415d950b6",
    edits: [[
      "function resolveReplySessionRolloverState(e,t){const n=resolveResetPreservedSelection({entry:e});",
      "function resolveReplySessionRolloverState(e,t,preserveUserModelOverride){const n=resolveResetPreservedSelection({entry:e,preserveUserModelOverride});"
    ]],
  },
  {
    file: "get-reply-CR1vgVkK.mjs",
    stock: "2ff05a2da7c890b43f5cb336140227a1375c2b139ecefdd17bf3a408b6cb42fb",
    patched: "3bae2991388ae7b8da8b33adb04dccae4cec712cb80189c29116a88f089af6bf",
    edits: [[
      "Y?selectSessionModelOverride(Y):P?resolveReplySessionRolloverState(P,u):void 0",
      "Y?selectSessionModelOverride(Y):P?resolveReplySessionRolloverState(P,u,!(D && typeof w==='string' && /^\\/?new(?:\\s|$)/.test(w))):void 0"
    ]],
  },
  // Mark only Telegram DM auto-labels. Forward the marker to each label
  // attempt, then decide on the actual V2 authorization, not a model name.
  // Leave the relay requirement and all other callers untouched.
  {
    file: "bot-message-Buk3OAif.mjs",
    stock: "62edc611bc778873e953094fcb22b67995decc122700597fa1a93ed75602a3a0",
    patched: "6b621d2f9c05788f76d2fc68c6fa8ecef2ae961f3434c97dd0eefb356cf244c8",
    edits: [[
      "generateConversationLabel({userMessage:l,prompt:u.prompt,",
      "generateConversationLabel({telegramDmLabel:true,userMessage:l,prompt:u.prompt,"
    ]],
  },
  {
    file: "conversation-label-generator-B_L-GtiV.mjs",
    stock: "1bee73890e4a5670e812d946eb50ae6c4d02f55a4d28e64e80c8497ab4e5f57b",
    patched: "d59cd9a1f1bc76ac5b4beeb0842aab0d824d2da3b1233fd22af223461c4b0df4",
    edits: [[
      "runUtilityCompletion({purpose:`conversation-label`,config:e.cfg,",
      "runUtilityCompletion({purpose:`conversation-label`,...e.telegramDmLabel===true?{telegramDmLabel:true}:{},config:e.cfg,"
    ]],
  },
  {
    file: "isolated-completion-DMxYSnby.mjs",
    stock: "062fbf360a5dbdd56199f1e2c8ef8750f885e26089b53f9edf296ff046404094",
    patched: "d8173658fe260a6801b187927f03ad67bb5516feeae7b0c81c1cfe7f9e5cb485",
    edits: [[
      "streamParams:resolveIsolatedStreamParams(y,a)}),e=>e.assistant)",
      "streamParams:y.telegramDmLabel===true&&y.purpose===\"conversation-label\"&&S.id===\"codex\"&&e.owner===\"harness\"&&e.plan?.modelRoute?.authRequirement===\"subscription\"?void 0:resolveIsolatedStreamParams(y,a)}),e=>e.assistant)"
    ]],
  },
];

export function prepareThreaded(root, checkOnly, checkSyntax) {
  return prepareBundles(targets, root, checkOnly, checkSyntax);
}
