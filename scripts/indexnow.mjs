#!/usr/bin/env node
/**
 * Submit URLs to IndexNow (Bing, Yandex, Seznam, Naver, ...) once a deploy is live.
 *
 *   node scripts/indexnow.mjs --full                 # every URL in the live sitemap
 *   node scripts/indexnow.mjs --base <sha> [--head <sha>]
 *                                                    # only pages whose sources changed
 *   add --dry-run to print the payload without waiting or POSTing.
 *
 * Pages and their source paths live in lib/pages.json (shared with app/sitemap.ts).
 * The key is the 32-hex-char file in public/ that Next copies to the site root.
 * The deploy workflow writes the deployed commit SHA to /version.txt, which is how
 * this script knows the deploy it is waiting for is live.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";

const HOST = "cyberutsavlumbini.butwalhacks.com";
const ORIGIN = `https://${HOST}`;
const ENDPOINT = "https://api.indexnow.org/indexnow";
const WAIT_TIMEOUT_MS = 10 * 60 * 1000;
const WAIT_INTERVAL_MS = 15 * 1000;

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name) => {
  const i = args.indexOf(name);
  return i === -1 ? undefined : args[i + 1];
};

const dryRun = flag("--dry-run");
let full = flag("--full");
const base = option("--base");
const head = option("--head") ?? "HEAD";

const git = (...gitArgs) => gitWithin(undefined, ...gitArgs);
function gitWithin(timeoutMs, ...gitArgs) {
  return execFileSync("git", gitArgs, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
    timeout: timeoutMs,
  }).trim();
}

const keyFiles = readdirSync("public").filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (keyFiles.length !== 1) {
  throw new Error(`Expected exactly one IndexNow key file in public/, found ${keyFiles.length}`);
}
const keyFile = keyFiles[0];
const key = readFileSync(`public/${keyFile}`, "utf8").trim();
const keyLocation = `${ORIGIN}/${keyFile}`;

const { pages } = JSON.parse(readFileSync("lib/pages.json", "utf8"));
const urlFor = (path) => (path === "/" ? ORIGIN : `${ORIGIN}${path}`);

function hasCommit(sha, timeoutMs) {
  if (!sha || /^0+$/.test(sha)) return false;
  try {
    gitWithin(timeoutMs, "cat-file", "-e", `${sha}^{commit}`);
    return true;
  } catch {
    return false;
  }
}

function changed(sources) {
  try {
    git("diff", "--quiet", base, head, "--", ...sources);
    return false;
  } catch {
    return true;
  }
}

const FETCH_TIMEOUT_MS = 20 * 1000;

async function fetchText(url, timeoutMs = FETCH_TIMEOUT_MS) {
  const res = await fetch(`${url}${url.includes("?") ? "&" : "?"}cb=${Date.now()}`, {
    headers: { "cache-control": "no-cache" },
    redirect: "manual",
    signal: AbortSignal.timeout(Math.max(1, timeoutMs)),
  });
  return { status: res.status, body: res.status === 200 ? await res.text() : "" };
}

/** Page <loc>s in a sitemap (image:loc entries inside <url> are skipped). */
const sitemapLocs = (xml) =>
  [...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());

/** True when `sha` is `live` or one of its ancestors (fetching `live` if needed). */
/** `left()` returns the remaining budget in ms; every git call is bounded by it. */
function deployedAtOrAfter(sha, live, left) {
  if (!/^[0-9a-f]{40}$/.test(live)) return false;
  if (live === sha) return true;
  const budget = () => {
    const ms = left();
    if (ms <= 0) throw new Error("out of time");
    return ms;
  };
  try {
    if (!hasCommit(live, budget())) gitWithin(budget(), "fetch", "--quiet", "origin", live);
    gitWithin(budget(), "merge-base", "--is-ancestor", sha, live);
    return true;
  } catch {
    return false;
  }
}

// The deploy workflow writes the commit it built to /version.txt. The deploy is live
// once that file names our commit or a descendant of it (a later push can cancel our
// deploy and ship both changes together). The key file must also serve the key.
async function waitUntilLive(sha) {
  const deadline = Date.now() + WAIT_TIMEOUT_MS;
  // Every request, git call and sleep is capped by the time left, and nothing new
  // starts once the budget is spent, so the deadline holds.
  const left = () => Math.min(FETCH_TIMEOUT_MS, deadline - Date.now());
  const failed = { status: 0, body: "" };
  const fetchWithin = async (url) => (left() > 0 ? fetchText(url, left()).catch(() => failed) : failed);
  let state = "not checked";
  while (left() > 0) {
    const keyRes = await fetchWithin(keyLocation);
    const keyOk = keyRes.status === 200 && keyRes.body.trim() === key;
    const versionRes = await fetchWithin(`${ORIGIN}/version.txt`);
    const live = versionRes.body.trim();
    const versionOk = versionRes.status === 200 && left() > 0 && deployedAtOrAfter(sha, live, left);
    state = `key file ${keyRes.status}${keyOk ? " ok" : ""}, version.txt ${versionRes.status} ${live.slice(0, 12) || "-"}`;
    if (keyOk && versionOk && Date.now() < deadline) {
      console.log(`Live deploy is ${live}.`);
      return;
    }
    if (left() <= 0) break;
    console.log(`Waiting for deploy of ${sha.slice(0, 12)} (${state})...`);
    await new Promise((r) => setTimeout(r, Math.max(0, Math.min(WAIT_INTERVAL_MS, deadline - Date.now()))));
  }
  throw new Error(`Deploy of ${sha.slice(0, 12)} not live after ${WAIT_TIMEOUT_MS / 60000} min (${state})`);
}

if (!full && !hasCommit(base)) {
  console.log(`No usable base commit (${base ?? "none"}); submitting the full sitemap.`);
  full = true;
}

const targets = full ? pages : pages.filter((p) => changed(p.sources));
if (targets.length === 0) {
  console.log(`No public page changed between ${base} and ${head}; nothing to submit.`);
  process.exit(0);
}

let urlList = targets.map((p) => urlFor(p.path));
if (dryRun) {
  console.log("Dry run: not waiting for the deploy or POSTing.");
} else {
  await waitUntilLive(git("rev-parse", head));
  if (full) {
    const sitemap = await fetchText(`${ORIGIN}/sitemap.xml`);
    if (sitemap.status !== 200) throw new Error(`sitemap.xml returned ${sitemap.status}`);
    urlList = sitemapLocs(sitemap.body).filter((u) => u.startsWith(ORIGIN));
  }
}

const payload = { host: HOST, key, keyLocation, urlList };
console.log(JSON.stringify(payload, null, 2));
if (dryRun) process.exit(0);

const res = await fetch(ENDPOINT, {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify(payload),
  signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
});
const body = await res.text();
console.log(`IndexNow responded ${res.status} ${res.statusText}${body ? `: ${body}` : ""}`);
if (res.status !== 200 && res.status !== 202) process.exit(1);
