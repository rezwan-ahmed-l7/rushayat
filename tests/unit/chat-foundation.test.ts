import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = (path: string) => readFileSync(join(root, path), "utf8");

test("customer chat is scoped to authenticated ownership", () => {
  const source = read("src/lib/chat/server.ts");
  assert.match(source, /getAuthenticatedUser\(\)/);
  assert.match(source, /eq\("customer_id", user\.id\)/);
});
test("chat messages are append-only from the customer data layer", () => {
  const source = read("src/lib/chat/server.ts");
  assert.match(source, /from\("messages"\)\.insert/);
  assert.doesNotMatch(source, /from\("messages"\).*\.update/);
  assert.doesNotMatch(source, /from\("messages"\).*\.delete/);
});
test("customer messages validate active conversation state", () => {
  const source = read("src/lib/chat/server.ts");
  assert.match(source, /conversation\.status !== "OPEN"/);
  assert.match(source, /expires_at/);
});
test("realtime listens only for inserts in the selected conversation", () => {
  const source = read("src/lib/chat/realtime.ts");
  assert.match(source, /event: "INSERT"/);
  assert.match(source, /table: "messages"/);
  assert.match(source, /conversation_id=eq/);
});
