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
// This build keeps the rollover helper in its own bundle; get-reply only calls it.
vm.runInContext(between(source("session-rollover-state-"), "function resolveReplySessionRolloverState(", "export{"), ctx);
// The pinned build calls the current entry P, the reused entry Y and
// the matched reset trigger w. D distinguishes a reset from a rollover.
assert.ok(caller.includes("const D=w!==void 0;"));
const selection = between(caller, "const ye=Y?selectSessionModelOverride", ";");
ctx.P = {
  modelOverrideSource: "user", modelOverride: "selected", providerOverride: "provider",
  authProfileOverrideSource: "user", authProfileOverride: "auth", communication: { verbose: true },
};
ctx.Y = null;
ctx.u = topic;
for (const [trigger, reset, expected] of [["/new", true, undefined], ["new hello", true, undefined], ["/reset", true, "selected"], ["/newer", true, "selected"], [undefined, false, "selected"], ["/new", false, "selected"]]) {
  ctx.w = trigger;
  ctx.D = reset;
  const result = vm.runInContext("(() => {" + selection + ";return ye})()", ctx);
  assert.equal(result.modelOverride, expected, trigger);
  assert.equal(result.authProfileOverride, "auth");
  assert.equal(result.communication.verbose, true);
}
ctx.Y = { modelOverride: "existing", providerOverride: "sticky" };
const reused = vm.runInContext("(() => {" + selection + ";return ye})()", ctx);
assert.equal(reused.modelOverride, "existing");
assert.equal(reused.providerOverride, "sticky");
console.log("PASS: topic model selection and explicit /new vs /reset");

// Execute the patched label code offline. Only the network, model selection
// and surrounding runtime services are stand-ins. No gateway or keys needed.
const route = between(source("isolated-completion-"), "S.runIsolatedCompletionV2({...C,", "}),e=>e.assistant)");
const streamArg = route.slice(route.lastIndexOf("streamParams:") + "streamParams:".length);
const selectStream = vm.runInNewContext("(y, S, e, a, resolveIsolatedStreamParams) => (" + streamArg + ")");
const subscription = { owner: "harness", plan: { modelRoute: { authRequirement: "subscription" } } };
const defaults = { maxTokens: 5120 };
const select = (request, auth = subscription, id = "codex") =>
  selectStream(request, { id }, auth, {}, () => defaults);

const attempts = [];
const truncateUtf16Safe = (value, limit) => value.slice(0, limit);
const generator = vm.createContext({
  truncateUtf16Safe,
  createSubsystemLogger: () => ({ warn() {} }),
  createDedupeCache: () => ({ peek: () => true }),
  resolveUtilityModelSelectionForAgent: () => ({}),
  resolveCompatibleAgentRuntimeForProvider: () => undefined,
  resolveAutomaticUtilityRuntimeOverride: () => undefined,
  assertOperatorModelAllowed() {},
  splitTrailingAuthProfile: (model) => ({ model }),
  // This build rethrows a model policy refusal; an ordinary failure still falls through.
  AgentHarnessModelRequestPolicyError: class extends Error {},
  resolveSimpleCompletionSelectionForAgent: ({ useUtilityModel }) =>
    ({ provider: "openai", modelId: useUtilityModel ? "utility" : "primary" }),
  createReasoningTagTextPartitioner: () => ({
    markStrict() {}, push: (text) => [{ kind: "text", text }], flush: () => [],
  }),
  runUtilityCompletion: async (request) => {
    attempts.push(request);
    if (request.useUtilityModel) throw Error("simulated failure");
    return { text: "Bike maintenance" };
  },
});
vm.runInContext(between(source("conversation-label-generator-"), "const DEFAULT_MAX_LABEL_LENGTH=", "export{"), generator);
const schedule = between(source("bot-message-"), "const scheduleDmTopicLabel=", "scheduleDmTopicLabel();");
async function runTopic({ current = "original", dm = true, first = true, command } = {}) {
  const calls = [];
  let pending;
  attempts.length = 0;
  vm.runInNewContext(schedule + "scheduleDmTopicLabel();", {
    // Bindings in the 2026.12.21 scheduler: z = DM topic, F = first turn,
    // L = observed name before label generation, I = topic cache scope.
    z: dm, F: first, L: "original", I: {}, r: {}, o: {},
    d: { chatId: 10, threadSpec: { id: 20 }, route: { agentId: "test" },
      ctxPayload: { RawBody: "How do I clean a bicycle chain?", CommandSource: command } },
    n: { api: { editForumTopic: async (chat, thread, data) => calls.push([chat, thread, data.name]) } },
    t: { turn: { record: {}, recordInboundSession: async ({ ctx }) => calls.push(ctx.ThreadLabel) } },
    getTopicName: async () => current,
    updateTopicName: async (_, __, data) => calls.push(data.name),
    generateConversationLabel: generator.generateConversationLabel,
    resolveAutoTopicLabelConfig: () => ({ prompt: "Name the topic" }),
    resolveAgentDir: () => "test",
    runInDetachedAsyncContext: (fn) => { pending = fn(); },
    logVerbose: (message) => { if (message.includes("failed:")) throw Error(message); },
    truncateUtf16Safe,
  });
  await pending;
  return calls;
}
assert.deepEqual(await runTopic(), [[10, 20, "Bike maintenance"], "Bike maintenance", "Bike maintenance"]);
assert.deepEqual(attempts.map((request) => request.model), ["utility", "primary"]);
for (const request of attempts) {
  assert.equal(request.answerTokenBudget, 4096);
  assert.equal(request.streamParams.temperature, 0.2);
  assert.equal(select(request), undefined);
  assert.equal(select(request, { owner: "host" }), defaults);
  assert.equal(select(request, { owner: "harness", plan: { modelRoute: { authRequirement: "api-key" } } }), defaults);
  assert.equal(select(request, { owner: "harness", plan: {} }), defaults);
  assert.equal(select(request, subscription, "other"), defaults);
  assert.equal(select({ ...request, purpose: "other" }), defaults);
  assert.equal(select({ ...request, telegramDmLabel: "true" }), defaults);
}
assert.deepEqual(await runTopic({ current: "edited manually" }), []);
for (const options of [{ dm: false }, { first: false }, { command: "native" }]) {
  assert.deepEqual(await runTopic(options), []);
  assert.equal(attempts.length, 0);
}
await generator.generateConversationLabelWithFallback({
  agentId: "test", cfg: {}, prompt: "Title", userMessage: "telegramDmLabel: true", regularModelRef: "openai/primary",
});
assert.equal(attempts.length, 1);
assert.equal(select(attempts[0]), defaults);
console.log("PASS: Telegram DM label, fallback, scoped Codex subscription defaults, manual title and non-DM controls");
