import type { MetadataRoute } from "next";
import { execFileSync } from "node:child_process";

export const dynamic = "force-static";
import { SITE_URL } from "@/lib/data";
import { pages } from "@/lib/pages.json";

/**
 * Every public page is listed in lib/pages.json. lastmod is the date of the last
 * commit that touched a page's sources, never the build time. If git history is
 * missing or shallow (where every path looks freshly changed), lastmod is left out.
 */
function lastCommitDate(sources: string[]): string | undefined {
  try {
    const git = (args: string[]) =>
      execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    if (git(["rev-parse", "--is-shallow-repository"]) !== "false") return undefined;
    return git(["log", "-1", "--format=%cI", "--", ...sources]) || undefined;
  } catch {
    return undefined;
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((page) => ({
    url: page.path === "/" ? SITE_URL : `${SITE_URL}${page.path}`,
    lastModified: lastCommitDate(page.sources),
    images: page.images.map((image) => `${SITE_URL}${image}`),
  }));
}
