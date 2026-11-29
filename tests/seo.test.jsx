// @vitest-environment jsdom
/* global process */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render } from "../src/entry-server.jsx";
import { projects } from "../src/data.jsx";

// Vitest runs from the project root; import.meta.url is not a file URL under jsdom.
const root = process.cwd();
const read = (path) => readFileSync(join(root, path), "utf8");
const doc = new DOMParser().parseFromString(read("index.html"), "text/html");
const meta = (key) => doc.querySelector(`meta[name="${key}"], meta[property="${key}"]`)?.content;
const SITE = "https://yanfei.dev/";

describe("page metadata", () => {
  it("has a title and description that fit in a search result", () => {
    expect(doc.title).toContain("Fei Yan");
    expect(doc.title.length).toBeLessThanOrEqual(60);
    expect(meta("description").length).toBeGreaterThan(70);
    expect(meta("description").length).toBeLessThanOrEqual(160);
  });

  it("points search engines at one canonical address", () => {
    expect(doc.querySelector('link[rel="canonical"]').getAttribute("href")).toBe(SITE);
    expect(meta("og:url")).toBe(SITE);
    expect(meta("robots") ?? "").not.toContain("noindex");
  });

  it("has a link preview with a 1200x630 image", () => {
    for (const key of ["og:title", "og:description", "twitter:card"]) expect(meta(key), key).toBeTruthy();
    expect(meta("og:image")).toBe(`${SITE}og.png`);
    expect(meta("twitter:image")).toBe(meta("og:image"));
    const png = readFileSync(join(root, "public/og.png"));
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
    expect(png.length).toBeLessThan(500_000);
  });

  it("describes Fei in valid structured data", () => {
    const data = JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent);
    expect(data.mainEntity["@type"]).toBe("Person");
    expect(data.mainEntity.name).toBe("Fei Yan");
    expect(data.mainEntity.sameAs).toContain("https://github.com/yan00126");
  });
});

describe("crawler files", () => {
  it("robots.txt allows the site, skips the API and names the sitemap", () => {
    const robots = read("public/robots.txt");
    expect(robots).toMatch(/^Allow: \/$/m);
    expect(robots).toMatch(/^Disallow: \/api\/$/m);
    expect(robots).not.toMatch(/^Disallow: \/$/m);
    expect(robots).toContain(`Sitemap: ${SITE}sitemap.xml`);
  });

  it("sitemap.xml lists the canonical address", () => {
    expect(read("public/sitemap.xml")).toContain(`<loc>${SITE}</loc>`);
  });
});

describe("prerendered page", () => {
  const page = new DOMParser().parseFromString(render(), "text/html");

  it("has exactly one h1 with the name", () => {
    const h1 = page.querySelectorAll("h1");
    expect(h1).toHaveLength(1);
    expect(h1[0].textContent).toContain("Fei");
  });

  it("contains every project without running JavaScript", () => {
    for (const p of projects) expect(page.body.textContent, p.title).toContain(p.title);
  });

  it("gives every image alt text", () => {
    for (const img of page.querySelectorAll("img")) expect(img.getAttribute("alt"), img.src).toBeTruthy();
  });
});
