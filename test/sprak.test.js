const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { settOppDemoSkjema } = require("../js/main.js");
const { validerBestilling, settOppBooking } = require("../js/booking.js");

const rot = path.join(__dirname, "..");
const les = (fil) => fs.readFileSync(path.join(rot, fil), "utf8");
const par = [
  ["index.html", "en/index.html"],
  ["tjenester.html", "en/services.html"],
  ["bestill-time.html", "en/book.html"],
  ["kontakt.html", "en/contact.html"],
];
const engelske = par.map(([, en]) => en);

// Sti fra en side til en annen, slik den står i href.
const lenke = (fra, til) => path.posix.relative(path.posix.dirname(fra), til);

test("språk: hver norske side har et EN-par", () => {
  // 404.html er tospråklig (NO + EN på samme side), så den har ikke et eget EN-par.
  const norske = fs.readdirSync(rot).filter((f) => f.endsWith(".html") && f !== "404.html");
  assert.deepEqual(norske.sort(), par.map(([no]) => no).sort());
  for (const en of engelske) assert.ok(fs.existsSync(path.join(rot, en)), en);
});

test("språk: velgeren og hreflang peker til samme side på det andre språket", () => {
  for (const [no, en] of par) {
    for (const [side, mål, språk] of [[no, en, "en"], [en, no, "nb"]]) {
      const html = les(side);
      const velger = html.match(/<nav class="sprak"[\s\S]*?<\/nav>/)[0];
      const lenker = [...velger.matchAll(/<a href="([^"]+)" hreflang="([^"]+)"/g)].map((m) => [m[1], m[2]]);
      assert.deepEqual(lenker, [[lenke(side, mål), språk]], side);
      for (const [kode, fil] of [["nb", no], ["en", en]]) {
        assert.ok(html.includes(`<link rel="alternate" hreflang="${kode}" href="${lenke(side, fil)}">`), side);
      }
    }
  }
});

for (const side of engelske) {
  test(`${side}: grunnstruktur, meny, merknad og lokale stier`, () => {
    const html = les(side);
    assert.match(html, /<html lang="en">/);
    assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1">/);
    assert.match(html, /<title>[^<]+<\/title>/);
    assert.match(html, /<meta name="description" content="[^"]{30,}">/);
    assert.equal(html.match(/<h1[ >]/g).length, 1);
    assert.match(html, /<footer[\s\S]*Concept — fictional brand, made by Artem Lymar[\s\S]*<\/footer>/);
    assert.doesNotMatch(html, /href="#"|Konsept —/);

    const meny = html.match(/<nav id="hovedmeny"[\s\S]*?<\/nav>/)[0];
    for (const mål of engelske) assert.ok(meny.includes(`href="${lenke(side, mål)}"`), mål);
    const aktive = [...meny.matchAll(/href="([^"]+)" aria-current="page"/g)].map((m) => m[1]);
    assert.deepEqual(aktive, [path.posix.basename(side)]);

    for (const [, sti] of html.matchAll(/(?:href|src)="([^"#]+)(?:#[^"]*)?"/g)) {
      assert.doesNotMatch(sti, /^(\/|[a-z]+:)/i);
      assert.ok(fs.existsSync(path.join(rot, "en", sti)), sti);
    }
    for (const [, fil, id] of html.matchAll(/href="([^"#]*)#([^"]+)"/g)) {
      assert.ok(les(fil ? `en/${fil}` : side).includes(`id="${id}"`), id);
    }
  });
}

test("språk: EN-sidene har samme tjenester, varighet og valg", () => {
  const varighet = (fil) => les(fil).match(/\d+ min/g);
  assert.deepEqual(varighet("en/services.html"), varighet("tjenester.html"));
  const navn = [...les("en/services.html").matchAll(/<h3>([^<]+)<\/h3>/g)].map((m) => m[1]);
  const liste = les("en/book.html").match(/<select id="tjeneste"[\s\S]*?<\/select>/)[0];
  assert.deepEqual([...liste.matchAll(/<option>([^<]+)<\/option>/g)].map((m) => m[1]), navn);
});

const tomme = { tjeneste: "", frisor: "", dato: "", tid: "", kundenavn: "", telefon: "", samtykke: false };

test("språk: valideringen svarer på engelsk for en, ellers norsk", () => {
  const nå = new Date(2031, 5, 10, 12, 0);
  assert.equal(validerBestilling(tomme, nå, "en").dato, "Choose a date.");
  assert.equal(validerBestilling(tomme, nå).dato, "Velg en dato.");
});

test("språk: skjemaene leser lang fra <html>", () => {
  const elementer = {};
  const lyttere = {};
  const skjema = {
    querySelector: (valg) =>
      (elementer[valg] ??= { value: "x", checked: true, textContent: "", setAttribute() {}, focus() {} }),
    addEventListener: (type, fn) => (lyttere[type] = fn),
    reset: () => {},
  };
  const dokument = { documentElement: { lang: "en" }, querySelector: () => skjema };
  const send = () => lyttere.submit({ preventDefault() {} });

  settOppDemoSkjema(dokument);
  send();
  assert.match(elementer["[data-demo-svar]"].textContent, /^This is a demo/);

  settOppBooking(dokument, () => new Date(2031, 5, 10, 12, 0));
  for (const [id, verdi] of [["dato", "2031-06-11"], ["telefon", "12345678"]]) {
    skjema.querySelector(`#${id}`).value = verdi;
  }
  send();
  assert.equal(elementer["[data-demo-svar]"].textContent, "This is a demo — the booking is not sent");
});
