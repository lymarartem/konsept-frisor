const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { validerBestilling, erNorskTelefon, lokalDato, settOppBooking } = require("../js/booking.js");

const les = (fil) => fs.readFileSync(path.join(__dirname, "..", fil), "utf8");
const html = les("bestill-time.html");
const skjemaHtml = html.match(/<form[\s\S]*?<\/form>/)[0];

const nå = new Date(2031, 5, 10, 12, 0);
const gyldig = {
  tjeneste: "Toning",
  frisor: "Hvem som helst",
  dato: "2031-06-11",
  tid: "10:00",
  kundenavn: "Kari",
  telefon: "12 34 56 78",
  samtykke: true,
};
const feilFor = (endring) => Object.keys(validerBestilling({ ...gyldig, ...endring }, nå));

test("validering: gyldig bestilling har ingen feil", () => {
  assert.deepEqual(feilFor({}), []);
});

test("validering: hvert tomt felt får sin egen melding", () => {
  for (const id of Object.keys(gyldig)) {
    assert.deepEqual(feilFor({ [id]: id === "samtykke" ? false : "" }), [id], id);
  }
  assert.deepEqual(feilFor({ kundenavn: "   " }), ["kundenavn"]);
});

test("validering: dato og tid kan ikke være passert", () => {
  assert.deepEqual(feilFor({ dato: "2031-06-09" }), ["dato"]);
  assert.deepEqual(feilFor({ dato: "2031-06-10", tid: "11:59" }), ["tid"]);
  assert.deepEqual(feilFor({ dato: "2031-06-10", tid: "12:00" }), ["tid"]);
  assert.deepEqual(feilFor({ dato: "2031-06-10", tid: "12:01" }), []);
});

test("lokalDato bruker lokal tid, ikke UTC", () => {
  assert.equal(lokalDato(new Date(2031, 0, 5, 0, 30)), "2031-01-05");
});

test("telefon: 8 sifre, med eller uten landkode og mellomrom", () => {
  for (const ok of ["12345678", "123 45 678", "+47 12 34 56 78", "004712345678"]) {
    assert.ok(erNorskTelefon(ok), ok);
  }
  for (const nei of ["1234567", "123456789", "+46 12345678", "1234abcd", "12-34-56-78"]) {
    assert.ok(!erNorskTelefon(nei), nei);
  }
});

function lagSkjema() {
  const elementer = {};
  const lag = (ekstra) => ({
    value: "",
    checked: false,
    textContent: "",
    attributter: {},
    setAttribute(navn, verdi) {
      this.attributter[navn] = verdi;
    },
    focus() {
      this.fokus = true;
    },
    ...ekstra,
  });
  const hent = (valg) => (elementer[valg] ??= lag());
  const lyttere = {};
  const skjema = {
    querySelector: hent,
    addEventListener: (type, fn) => (lyttere[type] = fn),
    reset: () => (skjema.tømt = true),
  };
  hent("[type=submit]").disabled = true;
  settOppBooking({ querySelector: () => skjema }, () => nå);
  const send = () => {
    let stoppet = false;
    lyttere.submit({ preventDefault: () => (stoppet = true) });
    return stoppet;
  };
  const fyll = () => {
    for (const [id, verdi] of Object.entries(gyldig)) {
      hent(`#${id}`)[id === "samtykke" ? "checked" : "value"] = verdi;
    }
  };
  return { skjema, hent, lyttere, send, fyll };
}

test("skjema: oppsettet slår på knappen og sperrer passerte datoer", () => {
  const { skjema, hent } = lagSkjema();
  assert.equal(hent("[type=submit]").disabled, false);
  assert.equal(skjema.noValidate, true);
  assert.equal(hent("#dato").attributter.min, "2031-06-10");
});

test("skjema: feil vises ved feltene, og første feil får fokus", () => {
  const { skjema, hent, lyttere, send, fyll } = lagSkjema();
  fyll();
  hent("#dato").value = "2031-06-01";
  hent("#telefon").value = "123";
  assert.ok(send());
  assert.match(hent("#dato-feil").textContent, /Datoen/);
  assert.equal(hent("#dato").attributter["aria-invalid"], "true");
  assert.equal(hent("#tjeneste").attributter["aria-invalid"], "false");
  assert.ok(hent("#dato").fokus);
  assert.ok(!hent("#telefon").fokus);
  assert.equal(hent("[data-demo-svar]").textContent, "");
  assert.ok(!skjema.tømt);

  hent("#dato").value = "2031-06-11";
  lyttere.input();
  assert.equal(hent("#dato-feil").textContent, "");
  assert.match(hent("#telefon-feil").textContent, /8 sifre/);
});

test("skjema: gyldig innsending stoppes og bekreftes som demo", () => {
  const { skjema, hent, send, fyll } = lagSkjema();
  fyll();
  assert.ok(send());
  assert.ok(skjema.tømt);
  assert.equal(hent("[data-demo-svar]").textContent, "Dette er en demo — bestillingen sendes ikke");
});

test("skjema: tåler sider uten skjema", () => {
  assert.doesNotThrow(() => settOppBooking({ querySelector: () => null }));
});

test("bestill-time: hvert felt har label og feilmelding koblet med aria-describedby", () => {
  const felt = [...skjemaHtml.matchAll(/<(?:input|select) id="([^"]+)"[^>]*>/g)];
  assert.equal(felt.length, 7);
  for (const [tagg, id] of felt) {
    assert.match(skjemaHtml, new RegExp(`<label[^>]* for="${id}"`), id);
    assert.match(tagg, new RegExp(`aria-describedby="(?:[^"]* )?${id}-feil"`), id);
    assert.ok(skjemaHtml.includes(`id="${id}-feil"`), id);
  }
});

test("bestill-time: skjemaet kan ikke sende noe", () => {
  assert.match(skjemaHtml, /<form[^>]* data-demo[ >]/);
  assert.doesNotMatch(skjemaHtml, / (action|method|name)=/);
  assert.match(skjemaHtml, /type="submit" disabled/);
  assert.doesNotMatch(les("js/booking.js"), /fetch|XMLHttpRequest|sendBeacon|localStorage/);
});

test("bestill-time: tjenestene er de samme som på Tjenester", () => {
  const tjenester = [...les("tjenester.html").matchAll(/<h3>([^<]+)<\/h3>/g)].map((m) => m[1]);
  const liste = skjemaHtml.match(/<select id="tjeneste"[\s\S]*?<\/select>/)[0];
  const valg = [...liste.matchAll(/<option>([^<]+)<\/option>/g)].map((m) => m[1]);
  assert.deepEqual(valg, tjenester);
});
