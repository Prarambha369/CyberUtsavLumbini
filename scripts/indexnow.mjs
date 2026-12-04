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

const git = (...gitArgs) =>
  execFileSync("git", gitArgs, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();

const keyFiles = readdirSync("public").filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (keyFiles.length !== 1) {
  throw new Error(`Expected exactly one IndexNow key file in public/, found ${keyFiles.length}`);
}
const keyFile = keyFiles[0];
const key = readFileSync(`public/${keyFile}`, "utf8").trim();
const keyLocation = `${ORIGIN}/${keyFile}`;

const { pages } = JSON.parse(readFileSync("lib/pages.json", "utf8"));
const urlFor = (path) => (path === "/" ? ORIGIN : `${ORIGIN}${path}`);

function hasCommit(sha) {
  if (!sha || /^0+$/.test(sha)) return false;
  try {
    git("cat-file", "-e", `${sha}^{commit}`);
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

function lastCommitDate(sources) {
  try {
    if (git("rev-parse", "--is-shallow-repository") !== "false") return undefined;
    return git("log", "-1", "--format=%cI", head, "--", ...sources) || undefined;
  } catch {
    return undefined;
  }
}

async function fetchText(url) {
  const res = await fetch(`${url}${url.includes("?") ? "&" : "?"}cb=${Date.now()}`, {
    headers: { "cache-control": "no-cache" },
    redirect: "manual",
  });
  return { status: res.status, body: res.status === 200 ? await res.text() : "" };
}

/** lastmod of each sitemap <url>, keyed by its page <loc> (image:loc entries are skipped). */
function sitemapLastmods(xml) {
  const out = new Map();
  for (const [, block] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1].trim();
    const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1].trim();
    if (loc) out.set(loc, lastmod);
  }
  return out;
}

// The key file proves the site is up; the sitemap lastmod (at or after the commit we
// were built from, compared as instants) proves this deploy, or a newer one, is live.
async function waitUntilLive(expected) {
  const deadline = Date.now() + WAIT_TIMEOUT_MS;
  for (;;) {
    const keyRes = await fetchText(keyLocation).catch(() => ({ status: 0, body: "" }));
    const keyOk = keyRes.status === 200 && keyRes.body.trim() === key;
    let sitemapOk = false;
    let sitemapXml = "";
    if (keyOk) {
      const res = await fetchText(`${ORIGIN}/sitemap.xml`).catch(() => ({ status: 0, body: "" }));
      sitemapXml = res.body;
      if (res.status === 200) {
        const live = sitemapLastmods(sitemapXml);
        sitemapOk = expected.every(([url, date]) => {
          if (!live.has(url)) return false;
          if (!date) return true;
          const liveDate = live.get(url);
          return Boolean(liveDate) && Date.parse(liveDate) >= Date.parse(date);
        });
      }
    }
    if (keyOk && sitemapOk) return sitemapXml;
    if (Date.now() > deadline) {
      throw new Error(
        `Deploy not live after ${WAIT_TIMEOUT_MS / 60000} min (key file ${keyRes.status}, ` +
          `key ${keyOk ? "ok" : "mismatch"}, sitemap ${sitemapOk ? "ok" : "not updated"})`,
      );
    }
    console.log(`Waiting for deploy (key ${keyOk ? "ok" : keyRes.status}, sitemap ${sitemapOk ? "ok" : "pending"})...`);
    await new Promise((r) => setTimeout(r, WAIT_INTERVAL_MS));
  }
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
const expected = targets.map((p) => [urlFor(p.path), lastCommitDate(p.sources)]);

let urlList = expected.map(([url]) => url);
if (dryRun) {
  console.log("Dry run: not waiting for the deploy or POSTing.");
  console.log("Expected live lastmod:", Object.fromEntries(expected));
} else {
  const sitemapXml = await waitUntilLive(expected);
  if (full) urlList = [...sitemapLastmods(sitemapXml).keys()].filter((u) => u.startsWith(ORIGIN));
}

const payload = { host: HOST, key, keyLocation, urlList };
console.log(JSON.stringify(payload, null, 2));
if (dryRun) process.exit(0);

const res = await fetch(ENDPOINT, {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify(payload),
});
const body = await res.text();
console.log(`IndexNow responded ${res.status} ${res.statusText}${body ? `: ${body}` : ""}`);
if (res.status !== 200 && res.status !== 202) process.exit(1);
