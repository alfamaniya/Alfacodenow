import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const registrySource = readFileSync(
  new URL("../src/scripts/actions/index.js", import.meta.url),
  "utf8"
);
const sandbox = { window: {}, console };
runInNewContext(registrySource, sandbox);

const actions = sandbox.window.AlfaCodeActions;
assert.ok(actions, "The global action registry should be created.");
assert.equal(actions.version, 1, "The registry API version should be 1.");

actions.registerGroup("test", {
  sync: context => context.value + 1,
  async: async context => context.value + 2,
  fail: () => {
    throw new Error("expected failure");
  }
});

assert.equal(actions.has("test", "sync"), true);
assert.equal(actions.has("test", "missing"), false);

const syncResult = await actions.run("test", "sync", { value: 41 });
assert.equal(syncResult.ok, true);
assert.equal(syncResult.status, "fulfilled");
assert.equal(syncResult.value, 42);

const asyncResult = await actions.run("test", "async", { value: 40 });
assert.equal(asyncResult.ok, true);
assert.equal(asyncResult.value, 42);

const failureResult = await actions.run("test", "fail");
assert.equal(failureResult.ok, false);
assert.equal(failureResult.error.code, "ACTION_FAILED");
assert.equal(failureResult.error.message, "expected failure");

const missingResult = await actions.run("test", "missing");
assert.equal(missingResult.ok, false);
assert.equal(missingResult.error.code, "ACTION_NOT_FOUND");

const invalidResult = await actions.run("bad:group", "missing");
assert.equal(invalidResult.ok, false);
assert.equal(invalidResult.error.code, "INVALID_ACTION_REFERENCE");

assert.throws(() => actions.registerGroup("test", {}), /already registered/);
assert.throws(() => actions.register("missing", "action", () => {}), /Register the action group/);
assert.throws(() => actions.register("test", "sync", () => {}), /already registered/);

assert.throws(
  () => actions.registerGroup("broken", { valid: () => {}, invalid: true }),
  /must be a function/
);
assert.equal(actions.has("broken", "valid"), false, "Invalid groups must not partially register.");

actions.registerGroup("broken", { valid: () => "ready" });
const recoveredResult = await actions.run("broken", "valid");
assert.equal(recoveredResult.ok, true);
assert.equal(recoveredResult.value, "ready");

process.stdout.write("Action registry contract tests passed.\n");
