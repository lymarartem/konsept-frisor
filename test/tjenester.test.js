const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const html = fs.readFileSync(path.join(__dirname, "..", "tjenester.html"), "utf8");
const grupper = html.match(/<section class="gruppe"[\s\S]*?<\/section>/g) ?? [];
const tjenester = html.match(/<li class="tjeneste">[\s\S]*?<\/li>/g) ?? [];

test("tjenester: fire grupper i riktig rekkefølge", () => {
  const navn = grupper.map((g) => g.match(/<h2[^>]*>([^<]+)<\/h2>/)[1]);
  assert.deepEqual(navn, ["Klipp", "Skjegg og barbering", "Farge", "Stell"]);
});

test("tjenester: 2–4 tjenester i hver gruppe", () => {
  for (const gruppe of grupper) {
    const antall = (gruppe.match(/<li class="tjeneste">/g) ?? []).length;
    assert.ok(antall >= 2 && antall <= 4, `${antall} tjenester`);
  }
});

test("tjenester: navn, beskrivelse, varighet og prislinje", () => {
  assert.ok(tjenester.length > 0);
  for (const t of tjenester) {
    assert.match(t, /<h3>[^<]+<\/h3>\s*<p>[^<]+<\/p>/);
    assert.match(t, /<span class="varighet">\d+ min<\/span>/);
    assert.match(t, /<span class="pris">Pris oppgis ved bestilling<\/span>/);
  }
});

test("tjenester: ingen priser", () => {
  const tekst = html.replace(/<[^>]*>/g, " ");
  assert.doesNotMatch(tekst, /\d\s*(kr\b|nok\b|,-)|\b(kr|nok)\s*\d|[€$£]/i);
});

test("tjenester: knappen «Bestill time» står til slutt", () => {
  assert.match(html, /<a class="knapp" href="bestill-time\.html">Bestill time<\/a><\/p>\s*<\/section>\s*<\/main>/);
});
