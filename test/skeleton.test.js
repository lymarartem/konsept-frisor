const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { settArstall } = require("../js/main.js");

const rot = path.join(__dirname, "..");
const les = (fil) => fs.readFileSync(path.join(rot, fil), "utf8");
const sider = ["index.html", "tjenester.html", "bestill-time.html", "kontakt.html"];

for (const side of sider) {
  test(`${side}: grunnstruktur, tilgjengelighet og merknad`, () => {
    const html = les(side);
    assert.match(html, /<html lang="nb">/);
    assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1">/);
    assert.match(html, /<body>\s*<a class="skip-link" href="#innhold">/);
    assert.match(html, /<main id="innhold" tabindex="-1">/);
    assert.equal(html.match(/<h1[ >]/g).length, 1);
    assert.match(html, /<footer[\s\S]*Konsept — fiktivt merke, laget av Artem Lymar[\s\S]*<\/footer>/);
  });

  test(`${side}: menyen lenker til alle sider og markerer den aktive`, () => {
    const meny = les(side).match(/<nav[\s\S]*?<\/nav>/)[0];
    for (const mål of sider) assert.ok(meny.includes(`href="${mål}"`), mål);
    const aktive = [...meny.matchAll(/href="([^"]+)" aria-current="page"/g)].map((m) => m[1]);
    assert.deepEqual(aktive, [side]);
  });

  test(`${side}: lokale stier er relative og finnes`, () => {
    for (const [, sti] of les(side).matchAll(/(?:href|src)="([^"#]+)"/g)) {
      // Verken "/..." eller protokoll: da virker siden også fra en undermappe.
      assert.doesNotMatch(sti, /^(\/|[a-z]+:)/i);
      assert.ok(fs.existsSync(path.join(rot, sti)), sti);
    }
  });
}

test("topp og bunn er like på alle sider", () => {
  const felles = (side) =>
    les(side)
      .match(/<header[\s\S]*<\/header>|<footer[\s\S]*<\/footer>/g)
      .join("\n")
      .replaceAll(' aria-current="page"', "")
      .replaceAll("\r", "");
  for (const side of sider) assert.equal(felles(side), felles(sider[0]), side);
});

test("stilarket har synlig fokus og respekterer redusert bevegelse", () => {
  const css = les("css/styles.css");
  assert.match(css, /:focus-visible\s*\{[^}]*outline:/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
});

test("settArstall skriver inn året", () => {
  const felt = { textContent: "" };
  settArstall({ querySelector: () => felt }, new Date(2031, 5, 1));
  assert.equal(felt.textContent, "2031");
});

test("settArstall tåler at feltet mangler", () => {
  assert.doesNotThrow(() => settArstall({ querySelector: () => null }, new Date()));
});
