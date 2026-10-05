import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const read = (path: string) =>
  readFileSync(join(__dirname, "..", "..", path), "utf8");

test("admin authorization is database-backed", () => {
  const source = read("src/lib/auth/admin.ts");

  assert.match(source, /supabase\.auth\.getUser\(\)/);
  assert.match(source, /supabase\.rpc\("is_admin"/);
  assert.match(source, /p_user_id:\s*user\.id/);
  assert.doesNotMatch(source, /user_metadata|app_metadata|service_role|SUPABASE_SECRET_KEY/);
});

test("owner authorization is database-backed", () => {
  const source = read("src/lib/auth/admin.ts");

  assert.match(source, /supabase\.rpc\("is_owner"/);
  assert.match(source, /p_user_id:\s*user\.id/);
});

test("OAuth callback exchanges a code and prevents open redirects", () => {
  const source = read("src/app/auth/callback/route.ts");

  assert.match(source, /exchangeCodeForSession\(code\)/);
  assert.match(source, /startsWith\("\/"\)/);
  assert.match(source, /startsWith\("\/\/"\)/);
});

test("auth foundation contains no custom session-token implementation", () => {
  const source = read("src/lib/auth/admin.ts") + read("src/lib/auth/server.ts");

  assert.doesNotMatch(source, /session_token_hash|crypto\.randomBytes|jsonwebtoken|jwt\.sign/i);
});
