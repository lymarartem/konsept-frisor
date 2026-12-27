// Teknisk grunnmur: favicon, 404, robots.txt og sitemap.xml.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const rot = path.join(__dirname, "..");
const les = (fil) => fs.readFileSync(path.join(rot, fil), "utf8");
const htmlI = (mappe) =>
  fs
    .readdirSync(path.join(rot, mappe))
    .filter((f) => f.endsWith(".html"))
    .map((f) => path.posix.join(mappe, f));
const sider = [...htmlI("."), ...htmlI("en")];
const adresse = "https://lymarartem.github.io/konsept-frisor/";

test("favicon, 404, robots.txt og sitemap.xml finnes", () => {
  for (const fil of ["favicon.svg", "404.html", "robots.txt", "sitemap.xml"]) {
    assert.ok(fs.existsSync(path.join(rot, fil)), fil);
  }
});

test("alle sider har favicon-lenke", () => {
  for (const side of sider) {
    const sti = path.posix.relative(path.posix.dirname(side), "favicon.svg");
    assert.ok(les(side).includes(`<link rel="icon" href="${sti}" type="image/svg+xml">`), side);
  }
});

test("404 lenker til forsiden og bestilling og er merket som konsept", () => {
  const html = les("404.html");
  const innhold = html.match(/<main[\s\S]*<\/main>/)[0];
  assert.match(innhold, /href="index\.html"/);
  assert.match(innhold, /href="bestill-time\.html"/);
  assert.match(html, /<footer[\s\S]*Konsept — fiktivt merke[\s\S]*<\/footer>/);
});

test("robots.txt peker til sitemap", () => {
  assert.ok(les("robots.txt").includes(`Sitemap: ${adresse}sitemap.xml`));
});

test("sitemap har nøyaktig alle html-sider unntatt 404", () => {
  const funnet = [...les("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const ventet = sider
    .filter((side) => side !== "404.html")
    .map((side) => adresse + side.replace(/index\.html$/, ""));
  assert.deepEqual(funnet.sort(), ventet.sort());
});
