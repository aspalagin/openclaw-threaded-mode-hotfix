# OpenClaw Telegram Threaded Mode hotfix

Portable hotfix scripts for OpenClaw Telegram Threaded Mode (private bot
topics) and for the sub-agent tooling used from those sessions. Each hotfix is
pinned to one OpenClaw release and refuses to run on any other version:

- OpenClaw `2026.12.27`, `2026.12.21` and `2026.12.15`: Telegram DM auto-titles on Codex subscriptions, topic model isolation and explicit `/new` reset.
- OpenClaw `2026.12.10` and `2026.12.3`: topic model isolation and explicit `/new` reset.
- OpenClaw `2026.11.3`: **topic model isolation, `/new` model reset, and sub-agent owner scope**; DM topic adoption is not installed.
- OpenClaw `2026.11.1`: **DM topic adopt, topic model isolation, `/new` model reset, and sub-agent owner scope** — the retained version-specific port.
- OpenClaw `2026.9.7`: **DM topic adopt** — a user message that Telegram sends
  to the root chat right after creating a topic is routed into that topic.
- OpenClaw `2026.9.7`: **sub-agent owner scope** — a sub-agent spawned from an
  owner's run inherits the owner's tool access instead of being denied the
  owner-only core tools (`nodes`, `computer`, `sessions`, …).
- OpenClaw `2026.7.1-2`: **thread model** — DM topics do not inherit a model
  override from the parent DM; `/new` clears the override, `/reset` keeps it.

Older full-layer scripts for `2026.6.10` and `2026.6.11` were removed from
`main` and remain available in git history (tag `v2026.6.11-1`).

This repository is an operator patch, not an upstream OpenClaw release. It
patches built bundles under `dist/` in an installed OpenClaw package, so review
it before running it on a production host.

## Support matrix

| OpenClaw version | Status | Verification |
| --- | --- | --- |
| `2026.12.27` from npm | DM auto-titles on Codex subscriptions, model isolation and explicit `/new` reset | Exact bundle hashes, offline behavior, clean install and repeat apply. |
| `2026.12.21` from npm | DM auto-titles on Codex subscriptions, model isolation and explicit `/new` reset | Exact bundle hashes, offline behavior, clean install and repeat apply. |
| `2026.12.15` from npm | DM auto-titles on Codex subscriptions, model isolation and explicit `/new` reset | Exact bundle hashes, offline behavior, clean install, upgrade from `v2026.12.15-1` and repeat apply. |
| `2026.12.10` from npm | Topic model isolation and explicit `/new` reset | Exact bundle hashes, offline behavior tests and apply/check. |
| `2026.12.3` from npm | Topic model isolation and explicit `/new` reset | Exact bundle hashes, offline behavior tests and apply/check. |
| `2026.11.3` from npm | DM topic adoption disabled | Pristine-artifact guards, apply/check, idempotence and offline behavior tests; composition with Rich Media and Guest Mode 1.5.4. |
| `2026.11.1` from npm | Retained version-specific port | Pristine npm artifact: dry-run without writes, vanilla checker rejection, apply/check, idempotence, version/drift guards and offline behavior tests. |
| `2026.9.7` from npm | Supported for the DM topic adopt patch and the sub-agent owner scope patch | CI, per hotfix: syntax, non-writing dry run, checker failing on vanilla, functional test (13 scenarios for DM topic adopt, 20 for sub-agent owner scope) on a patched copy, apply + checker + test on a disposable npm install, re-apply is a no-op, version guard; both patches are then checked together on the same install. |
| `2026.7.1-2` from npm | Retained, not re-verified in production | CI still runs syntax, dry run, apply to a disposable npm install, and the checker. |
| `2026.6.11` | Removed, see git history | Use tag `v2026.6.11-1` if you still need the legacy full-layer scripts. |
| `2026.6.10` | Removed, see git history | Legacy scripts and the reference patch were deleted from `main`. |
| Any other version | Unsupported | Do not apply without a version-specific review and test. |

Node.js 20 or later runs the apply and check scripts. The functional test for
`2026.9.7` imports the OpenClaw bundle and therefore needs a Node.js version
that OpenClaw itself supports (`>=24.16.0 <25 || >=26.1.0`).

## OpenClaw 2026.12.27

The three fixes from 2026.12.21 still apply. Telegram DM topics keep their own
model selection, `/new` clears the user override and `/reset` preserves it.
DM auto-titles use Codex subscription defaults when appropriate. The installer
pins seven bundles, including the updated rollover call in `get-reply`.

Use the exact `openclaw@2026.12.27` npm package. Keep backups outside it.
Guest Mode modifies shared files. Test that kit on a separate clean copy.

```bash
npm run dry-run:12.27 -- --package-root /path/to/openclaw
npm run test:12.27 -- --package-root /path/to/openclaw
npm run apply:12.27 -- --package-root /path/to/openclaw --backup-dir /path/to/backups
npm run check:installed:12.27 -- --package-root /path/to/openclaw
```

Restore the backed-up files to their original paths under `dist/` to roll back.

## OpenClaw 2026.12.21

This port carries the three 2026.12.15 fixes over to the 2026.12.21 bundles
with the same behavior. OpenClaw 2026.12.21 moved the session rollover helper
out of `get-reply` into its own `session-rollover-state` bundle, so the `/new`
reset now patches the helper there and its call in `get-reply`. The kit
therefore changes seven files instead of six.

**Do not combine this kit with another kit that changes the same bundles**,
for example a Guest Mode port for this release. For each target the installer
accepts only the published file or this kit's own output.

As on 2026.12.15, a new Telegram DM topic can get a generated title even when
the regular reply succeeds but the label request fails with
`Prepared Codex request requires an owned inference relay`. See
[OpenClaw #204135](https://github.com/openclaw/openclaw/issues/204135).

For Telegram DM auto-titles only, the patch uses native sampling defaults
on a Codex subscription. It omits the label generator's internal token
budget and temperature on that route, even when a relay is available. The
decision is made for each attempt, including fallback. It does not change
relay checks, API-key requests, ordinary replies, dashboard titles or recaps.
The label timeout, length limit and protection against overwriting a manual
rename remain in effect. Existing topics are not retroactively renamed.

Telegram DM topics ignore a model pin inherited from the chat. An explicit
fork or spawn parent still takes precedence. On session rollover, an explicit
`/new` clears the user-selected model; `/reset` and automatic rollover keep it.
This patch does not change Telegram routing or child-session permissions.

Use the unmodified npm package. The installer verifies all seven target files
before writing. It accepts only the stock or expected patched hash of each
file. Keep the backup outside the package.

```bash
npm run dry-run:12.21 -- --package-root /path/to/openclaw
npm run test:12.21 -- --package-root /path/to/openclaw
npm run apply:12.21 -- --package-root /path/to/openclaw --backup-dir /path/to/backups
npm run check:installed:12.21 -- --package-root /path/to/openclaw
```

Restart the gateway from an external shell after applying. With auto-labeling
enabled, send a message in a new private bot topic and check the title after
the first reply. The offline test uses a mock model and Telegram API.

To roll back, restore the backed-up `dist/` files to the same installation
and restart.

## OpenClaw 2026.12.15

**Do not combine this kit with the 2026.12.15 Guest Mode port.** Both change
the `get-reply` and `bot-message` bundles.

Starting with `v2026.12.15-2`, a new Telegram DM topic can get a generated
title even when the regular reply succeeds but the label request fails with
`Prepared Codex request requires an owned inference relay`. See
[OpenClaw #204135](https://github.com/openclaw/openclaw/issues/204135).

For Telegram DM auto-titles only, the patch uses native sampling defaults
on a Codex subscription. It omits the label generator's internal token
budget and temperature on that route, even when a relay is available. The
decision is made for each attempt, including fallback. It does not change
relay checks, API-key requests, ordinary replies, dashboard titles or recaps.
The label timeout, length limit and protection against overwriting a manual
rename remain in effect. Existing topics are not retroactively renamed.

Telegram DM topics ignore a model pin inherited from the chat. An explicit
fork or spawn parent still takes precedence. On session rollover, an explicit
`/new` clears the user-selected model; `/reset` and automatic rollover keep it.
This patch does not change Telegram routing or child-session permissions.

Use the unmodified npm package or an installation patched with
`v2026.12.15-1`. The installer verifies all six target files before writing.
It accepts only the stock or expected patched hash of each file. A clean
install changes six files; upgrading from `-1` changes only the three new
ones. Keep the backups for each installation outside the package.

```bash
npm run dry-run:12.15 -- --package-root /path/to/openclaw
npm run test:12.15 -- --package-root /path/to/openclaw
npm run apply:12.15 -- --package-root /path/to/openclaw --backup-dir /path/to/backups
npm run check:installed:12.15 -- --package-root /path/to/openclaw
```

Restart the gateway from an external shell after applying. With auto-labeling
enabled, send a message in a new private bot topic and check the title after
the first reply. The offline test uses a mock model and Telegram API.

To roll back, restore the backed-up `dist/` files to the same installation
and restart. Restoring just the upgrade backup returns you to `-1`, not stock.

## OpenClaw 2026.12.10

Use a pristine npm installation. The installer checks the hashes of all three
target bundles before writing any file. Keep the backup outside the package.

```bash
npm run dry-run:12.10 -- --package-root /path/to/openclaw
npm run test:12.10 -- --package-root /path/to/openclaw
npm run apply:12.10 -- --package-root /path/to/openclaw --backup-dir /path/to/backups
npm run check:installed:12.10 -- --package-root /path/to/openclaw
```

A Telegram DM topic ignores the model pinned to its parent chat. An explicit
parent still takes precedence. An explicit `/new` clears the user-selected
model, while `/reset` preserves it. OpenClaw handles child-session permissions
and message routing. Use the existing commands below for older releases.

## OpenClaw 2026.12.3

The December port keeps model pins local to Telegram DM topics and clears a user-selected model on an explicit `/new`. The usual `/reset` keeps the model. OpenClaw handles child-session permissions and direct-message routing.

```bash
npm run dry-run:12.3 -- --package-root /path/to/openclaw
npm run apply:12.3 -- --package-root /path/to/openclaw --backup-dir /path/to/backups
npm run check:installed:12.3 -- --package-root /path/to/openclaw
```

The installer checks the three affected files against the published npm build and the expected patched files. Any other contents stop the operation before it writes a file.

## OpenClaw 2026.11.3

```bash
npm run dry-run:11.3 -- --package-root /usr/lib/node_modules/openclaw
npm run apply:11.3 -- --package-root /usr/lib/node_modules/openclaw --backup-dir /var/backups/openclaw-threaded
npm run check:installed:11.3 -- --package-root /usr/lib/node_modules/openclaw
npm run test:11.3 -- --package-root /usr/lib/node_modules/openclaw
```

These commands accept exactly `openclaw@2026.11.3` and retain topic model
isolation, `/new` model reset and native child owner scope. They do not install
DM topic adoption: guessed topics can fail with Telegram `BOT_TOPIC_WRONG_HOME`.
They do not remove an adoption patch installed earlier; restore that patch's
backup separately if it is present. The retained 11.1 commands keep their
historical behavior and remain pinned to 11.1.

The validation, backup and rollback behavior below also applies to 11.3. If
combining the kits, apply rich media, this port, then Guest Mode **1.5.4 or later**;
run all three checkers before restarting the gateway.

## OpenClaw 2026.11.1

Use the version-specific commands; the existing unsuffixed commands remain
aliases for the legacy `2026.9.7` scripts.

```bash
npm run check:syntax
npm run dry-run:11.1 -- --package-root /usr/lib/node_modules/openclaw
npm run apply:11.1 -- --package-root /usr/lib/node_modules/openclaw --backup-dir /var/backups/openclaw-threaded
npm run check:installed:11.1 -- --package-root /usr/lib/node_modules/openclaw
npm run test:11.1 -- --package-root /usr/lib/node_modules/openclaw
```

This port changes five Gateway bundles, located by unique code signatures:

- Adopt an unthreaded private message into the same user's newly created topic
  within three seconds. Normal threaded messages, groups and bot-created topics
  retain their behavior.
- Keep model overrides local to each DM topic. Explicit fork/spawn parent
  inheritance still works. `/new` clears the user model pin; `/reset` preserves it.
- Launch a native child with `operator.admin` only when the parent context has
  `senderIsOwner === true`. OpenClaw already forwards the owner flag through tool
  options and spawn context. The port verifies the inherited spawn context and
  leaves the upstream forwarding code unchanged.

The owner-scope change covers the native child launch used by the existing
public hotfix. Separate visible-session placement/dispatch changes are outside
this port. No Telegram transport or session data is rewritten.

The scripts accept only `openclaw@2026.11.1`. They compute all changes, verify
assertions and syntax, and back up all affected files before replacing any.
An already applied patch is checked and left unchanged. A failed write restores
files already replaced from that run's backup. The default backup directory is
`./openclaw-hotfix-backups/`; `OPENCLAW_PACKAGE_ROOT` and
`OPENCLAW_HOTFIX_BACKUP_DIR` are supported. Dry-run and check write nothing.
Tests use temporary copies and mocked contexts; they do not start a gateway or
send Telegram requests. CI runs on Node.js 26.

If using this together with the rich-media and
[Telegram Guest Mode](https://github.com/aspalagin/openclaw-telegram-guest-mode)
kits, apply rich media first, this threaded-mode port next, and guest kit
**1.5.1 or later** last. Re-apply guest mode after any later rich-media apply,
then run all three checkers before restarting.

After applying, restart the gateway from an external shell. To roll back,
restore the printed backup's `dist/` files to the same package and restart.
The `2026.9.7` and `2026.7.1-2` scripts below remain unchanged and version-pinned.

## OpenClaw 2026.9.7: DM topic adopt

### Symptom

Threaded Mode is enabled for the bot (`has_topics_enabled: true`). The user
writes a new message in the private chat with the bot. Telegram creates a new
topic named after the message, but the bot answers in the root chat and the new
topic stays empty. Observed since 2026-10-09 with the Telegram client for
Android; other clients send the message inside the topic as expected.

### Mechanism

The bot receives two updates in the same second:

1. a service message with `forum_topic_created` (it carries the new
   `message_thread_id`, `is_name_implicit: true`, the message text as the topic
   name, and the user as `from`);
2. the user's actual message **without** `message_thread_id`.

Vanilla `resolveTelegramMessageThreadSpec` resolves the second update to scope
`dm` without a topic id, so it goes to the root DM session and the reply is
delivered to the root chat.

### What the patch changes

One bundle under `dist/` (expected name `helpers-*.mjs`, located by code
signatures, never by file name). The resolver `resolveTelegramMessageThreadSpec`
is prefixed with an adoption step:

- In a private chat where `from` is not a bot, a `forum_topic_created` message
  with a thread id is remembered as pending for the pair `chat:user`.
- The next message from the same user that has no `message_thread_id`, arrives
  within 3 seconds (by `date`) and has a larger `message_id` adopts that topic
  id and resolves to `{ id: <topic>, scope: "dm" }`, which yields the normal
  `...:thread:<chat>:<topic>` session, typing and delivery inside the topic.
- Adoption is cached by `chat:message_id`, so repeated resolver calls for the
  same message (edits, reply chains, dedupe) return the same topic id.
- A message that arrives with `message_thread_id` equal to the pending topic
  consumes the pending entry (the normal client path), so a later unthreaded
  message stays in the root chat.
- Topics created by the bot (`from.is_bot`) and group chats are untouched.
- State is process-local (a `Symbol.for` singleton; adopted ids capped at 512).

### Apply

```bash
git clone https://github.com/aspalagin/openclaw-threaded-mode-hotfix.git
cd openclaw-threaded-mode-hotfix
npm run check:syntax

# dry run (writes nothing)
node scripts/apply-dm-topic-adopt-hotfix-2026-9-7.mjs --package-root /usr/lib/node_modules/openclaw --dry-run

# apply (backup goes to ./openclaw-hotfix-backups/dm-topic-adopt-hotfix/<timestamp>/ unless --backup-dir is set)
node scripts/apply-dm-topic-adopt-hotfix-2026-9-7.mjs --package-root /usr/lib/node_modules/openclaw \
  --backup-dir /var/backups/openclaw-hotfixes/dm-topic-adopt

# verify signatures
node scripts/check-dm-topic-adopt-hotfix-2026-9-7.mjs --package-root /usr/lib/node_modules/openclaw

# functional test against the installed (or still vanilla) bundle; never writes the bundle itself
node scripts/test-dm-topic-adopt-hotfix-2026-9-7.mjs --package-root /usr/lib/node_modules/openclaw
```

`--package-root` defaults to `OPENCLAW_PACKAGE_ROOT`, then to
`<npm root -g>/openclaw`. `OPENCLAW_HOTFIX_BACKUP_DIR` is an alternative to
`--backup-dir`. The apply script checks that the package is `openclaw@2026.9.7`,
locates exactly one bundle by content, is idempotent (marker guard), writes the
patched bundle to a temporary file, runs `node --check` on it and only then
replaces the original; if the check fails the original is left untouched (or
restored from the backup).

Then restart the OpenClaw gateway from a shell you control:

```bash
sudo systemctl restart openclaw-gateway
```

### Verify in production

Send a new message to the bot from the affected client. The reply must land in
the new topic. The gateway log shows one line per adopted message:

```text
[hotfix][dm-topic-adopt] adopted chat=<chat> user=<user> message=<id> thread=<topic> topicCreatedBy=<service message id> delaySec=<0..3>
```

No such line means the client sent the message inside the topic by itself (the
normal path) and the patch did nothing.

### Rollback

Restore `dist/helpers-*.mjs` from the backup directory printed by the apply
script, then restart the gateway. For a full package rollback, reinstall
`openclaw@2026.9.7`.

### Limitations

- The user's original message itself remains in the root chat on the Telegram
  side; only OpenClaw's session, typing and reply move into the topic. The
  topic therefore starts with the bot's answer.
- The 3-second window and the "larger `message_id`" rule are deliberately
  strict. A message that arrives later than that is treated as a normal root
  message.
- Pending/adopted state lives in the gateway process; a restart between the
  service message and the user message loses the pairing.

## OpenClaw 2026.9.7: sub-agent owner scope

### Symptom

A sub-agent started with the `sessions_spawn` tool from the owner's session
(a DM topic, the root DM or a guest turn of the owner) cannot use the
owner-only core tools: `nodes`, `computer`, `mobile_ui`, `sessions`,
`terminal`, `portal`, `conversations_*`, `openclaw`, `screen`. The child run
fails with messages such as `Unknown tool id: openclaw:core:nodes`, and its
code-mode catalog is noticeably smaller than the parent's (72 tools instead of
97 on the reference install). Observed on 2026-10-15.

### Mechanism

`sessions_spawn` launches the child through the in-process gateway call
`agent`. The dispatcher (`callSubagentGatewayWithDispatchMode`) picks
least-privilege operator scopes for that call unless the request carries an
explicit `scopes` list, and the only cases that set one are the launch
authorization and the out-of-process model override. Without `operator.admin`
the gateway `agent` handler derives `senderIsOwner = false` for the child and
applies the owner-only core tool denylist, regardless of who started the
parent run.

### What the patch changes

Two bundles under `dist/` (expected names `openclaw-tools-*.mjs` and
`sessions-spawn-tool-*.mjs`, located by code signatures, never by file name;
the standalone updater bundle `package-update-activation-recovery.mjs`, which
duplicates the gateway code, is skipped):

- `createOpenClawTools` already receives `options.senderIsOwner` and forwards
  it to the message, nodes and sessions tools; the patch forwards it to
  `createSessionsSpawnTool` as well.
- The spawn context handed to `spawnSubagentDirect` carries `senderIsOwner`,
  and `launchChildRun` adds `scopes: ["operator.admin"]` to the gateway
  `agent` request when `ctx.senderIsOwner === true` — the same `params.scopes`
  contract the dispatcher already honours.

A child inherits owner access only when the parent run itself was an owner
run. Group chats and non-owner senders keep the previous least-privilege
launch; collector runs (`collect: true`) are not touched. Any other value of
`senderIsOwner` (missing, `false`, a non-boolean) leaves the request as it was.

### Apply

```bash
# dry run (writes nothing)
node scripts/apply-subagent-owner-scope-hotfix-2026-9-7.mjs --package-root /usr/lib/node_modules/openclaw --dry-run

# apply (backups go to ./openclaw-hotfix-backups/subagent-owner-scope-hotfix/<timestamp>/ unless --backup-dir is set)
node scripts/apply-subagent-owner-scope-hotfix-2026-9-7.mjs --package-root /usr/lib/node_modules/openclaw \
  --backup-dir /var/backups/openclaw-hotfixes/subagent-owner-scope

# verify signatures in both bundles
node scripts/check-subagent-owner-scope-hotfix-2026-9-7.mjs --package-root /usr/lib/node_modules/openclaw

# functional test (20 scenarios) against the installed (or still vanilla) bundles; never writes them
node scripts/test-subagent-owner-scope-hotfix-2026-9-7.mjs --package-root /usr/lib/node_modules/openclaw
```

The same options and environment variables as for the DM topic adopt script
apply. The apply is all-or-nothing: both patches are computed in memory first,
each bundle is backed up, written to a temporary file, `node --check`ed and
only then renamed over the original. Then restart the gateway from a shell you
control.

### Verify in production

Spawn a sub-agent from an owner session and let it call `nodes` (for example
`nodes status`). Before the patch the tool is unknown to the child; after the
patch it works and the child's code-mode catalog has the same owner-only tools
as the parent. A sub-agent spawned from a group chat or by a non-owner sender
must still be denied those tools.

### Rollback

Restore `dist/openclaw-tools-*.mjs` and `dist/sessions-spawn-tool-*.mjs` from
the backup directory printed by the apply script, then restart the gateway.

### Limitations

- The test evaluates the patched object literals in isolation (synthetic
  options → spawn context → child launch request) and does not import the
  gateway runtime; the owner/non-owner behaviour of the running gateway was
  verified on a live install.
- Nodes paired without `operator.admin` (for example a phone running the
  Control UI) still produce non-owner runs; the patch does not change how the
  parent run's `senderIsOwner` is derived.

## OpenClaw 2026.7.1-2: thread model

Retained from the previous release and still exercised by CI on a disposable
npm install, but not re-verified on a production host since then.

- Telegram DM topics do not inherit a user-selected model from the parent DM
  session; each new topic starts from the configured agent model unless the
  topic itself has an explicit override.
- `/new` clears a user-selected model and returns to the configured agent model;
  `/reset` deliberately preserves the current selection.

```bash
OPENCLAW_PACKAGE_ROOT=/usr/lib/node_modules/openclaw \
  node scripts/apply-thread-model-hotfix-2026-7-1-2.mjs --check

OPENCLAW_PACKAGE_ROOT=/usr/lib/node_modules/openclaw \
  OPENCLAW_HOTFIX_BACKUP_DIR=/var/backups/openclaw-hotfixes/thread-model \
  node scripts/apply-thread-model-hotfix-2026-7-1-2.mjs

OPENCLAW_PACKAGE_ROOT=/usr/lib/node_modules/openclaw \
  node scripts/check-thread-model-hotfix-2026-7-1-2.mjs
```

The apply script changes three bundles below `dist/`: stored model override
resolution, preserved selection reset logic, and the `/new` session lifecycle
call. Backups go to `./openclaw-hotfix-backups/thread-model-hotfix/<timestamp>/`
unless `OPENCLAW_HOTFIX_BACKUP_DIR` is set.

Smoke test:

1. Select a non-default model in one DM topic, create another topic, and confirm
   the new topic uses the configured default.
2. Select a non-default model, run `/new`, and confirm the configured default is
   restored; repeat with `/reset` and confirm the selected model is preserved.

## Requirements

- Node.js available on the OpenClaw host.
- A normal OpenClaw install, usually at `/usr/lib/node_modules/openclaw`.
- Telegram Threaded Mode / topics enabled for the bot in BotFather.

Verify the bot capability:

```bash
curl -s "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getMe" | jq .
```

The bot should report topic support, for example `has_topics_enabled: true`.

If you are operating from inside an OpenClaw Telegram session, do not restart the
gateway directly from that same session. Use SSH or schedule the restart from an
external shell.

Helpful checks:

```bash
openclaw gateway call health --json
openclaw sessions list --json | jq '.sessions[] | select(.sessionKey | contains(":thread:")) | .sessionKey'
```

## Notes

- Private bot topics are addressed with Bot API `message_thread_id`. Do not
  rewrite DM topic delivery to `direct_messages_topic_id`; in the tested
  OpenClaw/Telegram path that sends rich replies to the root DM.
- Keep `to` as `telegram:<chatId>` and store the topic id as thread metadata.
- The composite key `...:thread:<chatId>:<topicId>` is an OpenClaw session
  identity, not a Telegram delivery target.
- Run the checkers again after every OpenClaw package update; a version bump
  makes every script here refuse to run until it is reviewed for the new build.
- The two `2026.9.7` hotfixes touch different bundles and can be applied in
  any order; CI checks both on the same install.
