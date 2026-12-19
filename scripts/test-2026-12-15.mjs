#!/usr/bin/env node
import { assert, path, prepared, vm } from "./test-support-2026-11-1.mjs";

const source = (prefix) => prepared.find(({ file }) => path.basename(file).startsWith(prefix)).after;
function between(text, start, end) {
  const i = text.indexOf(start);
  const j = text.indexOf(end, i + start.length);
  assert.ok(i >= 0 && j > i, "Missing published code around " + start);
  return text.slice(i, j);
}

const model = vm.createContext({
  normalizeOptionalString: (value) => value?.trim(),
  resolveSessionParentSessionKey: () => "derived-parent",
});
vm.runInContext(between(source("stored-model-overrides-"), "function resolveParentSessionKeyCandidate(", "function resolveStoredModelOverride("), model);
const topic = "agent:main:telegram:direct:100:thread:101";
assert.equal(model.resolveParentSessionKeyCandidate({ sessionKey: topic }), null);
assert.equal(model.resolveParentSessionKeyCandidate({ sessionKey: topic, parentSessionKey: "chosen-parent" }), "chosen-parent");
assert.equal(model.resolveParentSessionKeyCandidate({ sessionKey: "agent:main:other:thread:101" }), "derived-parent");

const ctx = vm.createContext({
  resolveSessionModelOverrideSource: (entry) => entry.modelOverrideSource,
  resolveSessionAuthProfileOverrideSource: (entry) => entry.authProfileOverrideSource,
  selectSessionModelOverride: ({ modelOverride, providerOverride }) => ({ modelOverride, providerOverride }),
  preserveCreationStamp: () => ({}),
  isSubagentSessionKey: () => false,
  isAcpSessionKey: () => false,
});
const caller = source("get-reply-");
vm.runInContext(between(source("reset-preserved-selection-"), "function resolveResetPreservedSelection(", "export{"), ctx);
const start = caller.indexOf("function resolveReplySessionRolloverState(");
const end = caller.indexOf("\n//!", start);
assert.ok(start >= 0 && end > start);
vm.runInContext(caller.slice(start, end), ctx);
// The pinned build calls the current entry P, the reused entry J and
// the matched reset trigger w. D distinguishes a reset from a rollover.
assert.ok(caller.includes("const D=w!==void 0;"));
const selection = between(caller, "const be=J?selectSessionModelOverride", ";");
ctx.P = {
  modelOverrideSource: "user", modelOverride: "selected", providerOverride: "provider",
  authProfileOverrideSource: "user", authProfileOverride: "auth", communication: { verbose: true },
};
ctx.J = null;
ctx.u = topic;
for (const [trigger, reset, expected] of [["/new", true, undefined], ["new hello", true, undefined], ["/reset", true, "selected"], ["/newer", true, "selected"], [undefined, false, "selected"], ["/new", false, "selected"]]) {
  ctx.w = trigger;
  ctx.D = reset;
  const result = vm.runInContext("(() => {" + selection + ";return be})()", ctx);
  assert.equal(result.modelOverride, expected, trigger);
  assert.equal(result.authProfileOverride, "auth");
  assert.equal(result.communication.verbose, true);
}
ctx.J = { modelOverride: "existing", providerOverride: "sticky" };
const reused = vm.runInContext("(() => {" + selection + ";return be})()", ctx);
assert.equal(reused.modelOverride, "existing");
assert.equal(reused.providerOverride, "sticky");
console.log("PASS: topic model selection and explicit /new vs /reset");
