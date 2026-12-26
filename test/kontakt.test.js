const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { settOppDemoSkjema } = require("../js/main.js");

const html = fs.readFileSync(path.join(__dirname, "..", "kontakt.html"), "utf8");

test("kontakt: opplysningene og kartet er plassholdere", () => {
  for (const felt of ["[ADRESSE]", "[TELEFON]", "[E-POST]", "[ÅPNINGSTIDER]", "[INSTAGRAM-LENKE]", "[FACEBOOK-LENKE]"]) {
    assert.ok(html.includes(felt), felt);
  }
  assert.match(html, /class="kart" role="img" aria-label="[^"]+"/);
  assert.doesNotMatch(html, /href="#"/);
});

test("kontakt: demoskjemaet har ingen adresse og er av uten skript", () => {
  const skjema = html.match(/<form[\s\S]*?<\/form>/)[0];
  assert.match(skjema, /<form[^>]* data-demo>/);
  assert.doesNotMatch(skjema, / (action|method|name)=/);
  assert.match(skjema, /type="submit" disabled/);
  for (const [, id] of skjema.matchAll(/<(?:input|textarea) id="([^"]+)"/g)) {
    assert.ok(skjema.includes(`<label for="${id}">`), id);
  }
});

test("demoskjema: stopper innsendingen og melder demo", () => {
  const knapp = { disabled: true };
  const svar = { textContent: "" };
  let send, tømt, stoppet;
  const skjema = {
    querySelector: (valg) => (valg === "[data-demo-svar]" ? svar : knapp),
    addEventListener: (type, fn) => (send = fn),
    reset: () => (tømt = true),
  };
  settOppDemoSkjema({ querySelector: () => skjema });
  assert.equal(knapp.disabled, false);
  send({ preventDefault: () => (stoppet = true) });
  assert.ok(stoppet && tømt);
  assert.match(svar.textContent, /demo/);
});

test("demoskjema: tåler sider uten skjema", () => {
  assert.doesNotThrow(() => settOppDemoSkjema({ querySelector: () => null }));
});
