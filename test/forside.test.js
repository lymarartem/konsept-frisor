const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { settOppMeny } = require("../js/main.js");

const les = (fil) => fs.readFileSync(path.join(__dirname, "..", fil), "utf8");
const html = les("index.html");
const seksjon = (id) => html.match(new RegExp(`<section[^>]*aria-labelledby="${id}"[\\s\\S]*?</section>`))[0];

test("forside: seksjonene kommer etter hero i riktig rekkefølge", () => {
  const overskrifter = [...html.matchAll(/<h2[^>]*>([^<]+)<\/h2>/g)].map((m) => m[1]);
  assert.deepEqual(overskrifter, ["Klipp, farge og stell", "Frisørene", "Slik finner du oss"]);
});

test("forside: tre tjenestekort med lenker til grupper som finnes", () => {
  const tekst = seksjon("forside-tjenester");
  const navn = [...tekst.matchAll(/<h3>([^<]+)<\/h3>/g)].map((m) => m[1]);
  assert.deepEqual(navn, ["Klipp", "Farge", "Stell"]);
  const tjenester = les("tjenester.html");
  for (const id of ["klipp", "farge", "stell"]) {
    assert.ok(tekst.includes(`href="tjenester.html#${id}"`), id);
    assert.ok(tjenester.includes(`id="${id}"`), id);
  }
});

test("forside: frisørkortene har bilde (eller plassholder) og navn", () => {
  const kort = seksjon("frisorer").match(/<li class="kort frisor">[\s\S]*?<\/li>/g);
  assert.ok(kort.length >= 2 && kort.length <= 3);
  for (const k of kort) assert.match(k, /(?:\[FOTO\]|<img\b[^>]*\balt=")[\s\S]*<h3>[^<]+<\/h3>/);
});

test("forside: kart, adresse og åpningstider er plassholdere", () => {
  const tekst = seksjon("finn-oss");
  assert.match(tekst, /class="kart" role="img" aria-label="[^"]+"/);
  assert.match(tekst, /\[ADRESSE\]/);
  assert.match(tekst, /\[ÅPNINGSTIDER\]/);
});

test("hero: buen står etter knappen og er høyst 55 % av skjermhøyden på mobil", () => {
  assert.ok(html.indexOf('class="knapp"') < html.indexOf('class="foto"'));
  // 3:4-bue med bredde 41.25svh blir 55svh høy.
  assert.match(les("css/styles.css"), /\.delt > \.foto\s*\{[^}]*41\.25svh/);
});

function lagDokument() {
  const lyttere = {};
  const attributter = { "aria-expanded": "false" };
  const knapp = {
    hidden: true,
    fokusert: false,
    getAttribute: (n) => attributter[n],
    setAttribute: (n, v) => (attributter[n] = v),
    addEventListener: (type, fn) => (lyttere[type] = fn),
    focus() {
      this.fokusert = true;
    },
  };
  const dokument = {
    querySelector: () => knapp,
    addEventListener: (type, fn) => (lyttere[type] = fn),
  };
  return { dokument, knapp, lyttere };
}

test("meny: knappen vises og veksler aria-expanded", () => {
  const { dokument, knapp, lyttere } = lagDokument();
  settOppMeny(dokument);
  assert.equal(knapp.hidden, false);
  lyttere.click();
  assert.equal(knapp.getAttribute("aria-expanded"), "true");
  lyttere.click();
  assert.equal(knapp.getAttribute("aria-expanded"), "false");
});

test("meny: Escape lukker og gir knappen fokus", () => {
  const { dokument, knapp, lyttere } = lagDokument();
  settOppMeny(dokument);
  lyttere.keydown({ key: "Escape" });
  assert.equal(knapp.fokusert, false);
  lyttere.click();
  lyttere.keydown({ key: "Escape" });
  assert.equal(knapp.getAttribute("aria-expanded"), "false");
  assert.equal(knapp.fokusert, true);
});

test("meny: tåler at knappen mangler", () => {
  assert.doesNotThrow(() => settOppMeny({ querySelector: () => null }));
});
