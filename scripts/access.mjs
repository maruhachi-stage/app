#!/usr/bin/env node

/**
 * Configures Cloudflare Access for the Pages projects.
 *
 * `wrangler` no longer ships an `access` command, so this script talks to the
 * Cloudflare API directly. It only needs an API token with
 * "Access: Apps and Policies = Edit" (and "Access: Service Tokens = Edit" for
 * the `service-token` command).
 *
 * Usage:
 *   CLOUDFLARE_API_TOKEN=... node scripts/access.mjs list
 *   CLOUDFLARE_API_TOKEN=... node scripts/access.mjs apply [--dry-run]
 *   CLOUDFLARE_API_TOKEN=... node scripts/access.mjs service-token <name>
 *
 * Environment:
 *   CLOUDFLARE_ACCOUNT_ID   required, target account
 *   USER_PAGES_PROJECT      default: maruhachi-stage
 *   STAFF_PAGES_PROJECT     default: maruhachi-stage-staff
 *   ACCESS_ALLOWED_EMAILS   comma separated, e.g. a@example.com,b@example.com
 *   ACCESS_ALLOWED_DOMAINS  comma separated email domains, e.g. example.com
 *   ACCESS_SESSION_DURATION default: 24h
 *
 * At least one of ACCESS_ALLOWED_EMAILS / ACCESS_ALLOWED_DOMAINS is required
 * for `apply`; without it the policy would allow nobody.
 */
const API_BASE = "https://api.cloudflare.com/client/v4";

const env = (name) => process.env[name]?.trim() || undefined;
const list = (name) =>
  (env(name) ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

const token = env("CLOUDFLARE_API_TOKEN");
const accountId = env("CLOUDFLARE_ACCOUNT_ID");

function requireEnv(name, value) {
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

async function api(path, init = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.success === false) {
    const detail = JSON.stringify(body.errors ?? body, null, 2);
    throw new Error(
      `${init.method ?? "GET"} ${path} failed (${res.status})\n${detail}`,
    );
  }
  return body.result;
}

const appsPath = () => `/accounts/${accountId}/access/apps`;

/** Hosts that must sit behind Access. The API Worker stays hidden on purpose. */
function desiredApps() {
  const sessionDuration = env("ACCESS_SESSION_DURATION") ?? "24h";
  return [
    {
      name: "丸八ステージ 公開サイト",
      domain: `${env("USER_PAGES_PROJECT") ?? "maruhachi-stage"}.pages.dev`,
      sessionDuration,
    },
    {
      name: "丸八ステージ 管理画面",
      domain: `${env("STAFF_PAGES_PROJECT") ?? "maruhachi-stage-staff"}.pages.dev`,
      sessionDuration,
    },
  ];
}

/** Access stores `include` as a list of rules; each rule is one OR branch. */
function includeRules() {
  const rules = [
    ...list("ACCESS_ALLOWED_EMAILS").map((email) => ({ email: { email } })),
    ...list("ACCESS_ALLOWED_DOMAINS").map((domain) => ({
      email_domain: { domain },
    })),
  ];
  if (rules.length === 0) {
    throw new Error(
      "Set ACCESS_ALLOWED_EMAILS and/or ACCESS_ALLOWED_DOMAINS so the policy allows someone.",
    );
  }
  return rules;
}

async function cmdList() {
  const apps = await api(`${appsPath()}?per_page=100`);
  console.log(`Access アプリ: ${apps.length}件`);
  for (const app of apps) {
    console.log(
      `- ${app.domain}  ${app.name}  (id=${app.id}, type=${app.type})`,
    );
    const policies = await api(`${appsPath()}/${app.id}/policies?per_page=100`);
    for (const policy of policies) {
      const include = JSON.stringify(policy.include ?? []);
      console.log(`    policy: ${policy.name} [${policy.decision}] ${include}`);
    }
  }
}

async function cmdApply({ dryRun }) {
  const include = includeRules();
  const existing = await api(`${appsPath()}?per_page=100`);

  for (const desired of desiredApps()) {
    const payload = {
      name: desired.name,
      domain: desired.domain,
      type: "self_hosted",
      session_duration: desired.sessionDuration,
      app_launcher_visible: false,
      auto_redirect_to_identity: false,
    };
    const found = existing.find((app) => app.domain === desired.domain);
    const policy = {
      name: "Allow listed people",
      decision: "allow",
      include,
    };

    if (dryRun) {
      console.log(
        `[dry-run] ${found ? "update" : "create"} ${desired.domain} + policy ${JSON.stringify(policy)}`,
      );
      continue;
    }

    const app = found
      ? await api(`${appsPath()}/${found.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        })
      : await api(appsPath(), {
          method: "POST",
          body: JSON.stringify(payload),
        });
    console.log(`${found ? "更新" : "作成"}: ${app.domain} (id=${app.id})`);

    const policies = await api(`${appsPath()}/${app.id}/policies?per_page=100`);
    const sameName = policies.find((entry) => entry.name === policy.name);
    if (sameName) {
      await api(`${appsPath()}/${app.id}/policies/${sameName.id}`, {
        method: "PUT",
        body: JSON.stringify(policy),
      });
      console.log(`  ポリシー更新: ${policy.name} (id=${sameName.id})`);
    } else {
      const created = await api(`${appsPath()}/${app.id}/policies`, {
        method: "POST",
        body: JSON.stringify(policy),
      });
      console.log(`  ポリシー作成: ${policy.name} (id=${created.id})`);
    }
  }

  console.log(
    "\n残りはダッシュボードで確認してください: Zero Trust → Access controls → Applications で\n" +
      "「Require Access protection」を有効にすると、未設定のホストも既定で遮断されます。",
  );
}

async function cmdServiceToken(name) {
  requireEnv("service-token name", name);
  const created = await api(`/accounts/${accountId}/access/service_tokens`, {
    method: "POST",
    body: JSON.stringify({ name }),
  });
  console.log(`Service Token を作成しました: ${name}`);
  console.log(`  client_id:     ${created.client_id}`);
  console.log(
    `  client_secret: ${created.client_secret}  (この表示は一度だけ)`,
  );
  console.log("\nGitHub Actions / ローカルから叩くときに次のヘッダを付けます:");
  console.log("  CF-Access-Client-Id / CF-Access-Client-Secret");
}

const USAGE =
  "Usage: node scripts/access.mjs <list|apply|service-token> [args]\n" +
  "  list                 既存の Access アプリとポリシーを表示\n" +
  "  apply [--dry-run]    公開サイトと管理画面のアプリを冪等に作成/更新\n" +
  "  service-token <name> CI 用の Service Token を作成";

async function main() {
  const [command, ...rest] = process.argv.slice(2);
  if (!["list", "apply", "service-token"].includes(command)) {
    console.error(USAGE);
    process.exitCode = 1;
    return;
  }

  requireEnv("CLOUDFLARE_API_TOKEN", token);
  requireEnv("CLOUDFLARE_ACCOUNT_ID", accountId);

  switch (command) {
    case "list":
      return cmdList();
    case "apply":
      return cmdApply({ dryRun: rest.includes("--dry-run") });
    default:
      return cmdServiceToken(rest[0]);
  }
}

main().catch((error) => {
  console.error(`[access] ${error.message}`);
  process.exitCode = 1;
});
