// Kontroll av alle sider (NO og EN): lenker, title/description, overskrifter, kontrast og vekt.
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
const css = les("css/styles.css");

// 8 sider + 404.html (én tospråklig side: GitHub Pages bruker bare 404.html i roten).
test("alle ni sider blir kontrollert", () => {
  assert.equal(sider.length, 9);
});

for (const side of sider) {
  const html = les(side);

  test(`${side}: alle lenker, filer og ankere finnes`, () => {
    for (const [, verdi] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
      assert.ok(verdi && verdi !== "#", `tom lenke: "${verdi}"`);
      // Verken "/..." eller protokoll: sidene skal virke rett fra disk.
      assert.doesNotMatch(verdi, /^(\/|[a-z]+:)/i);
      const [fil, anker] = verdi.split("#");
      const mål = fil ? path.posix.join(path.posix.dirname(side), fil) : side;
      assert.ok(fs.existsSync(path.join(rot, mål)), verdi);
      if (anker) assert.ok(les(mål).includes(`id="${anker}"`), verdi);
    }
  });

  test(`${side}: title, description og ett h1`, () => {
    assert.match(html, /<title>[^<]+<\/title>/);
    assert.match(html, /<meta name="description" content="[^"]{30,}">/);
    assert.equal(html.match(/<h1[ >]/g)?.length, 1);
  });

  test(`${side}: overskriftene hopper ikke over nivåer`, () => {
    const nivåer = [...html.matchAll(/<h([1-6])[ >]/g)].map((m) => Number(m[1]));
    assert.equal(nivåer[0], 1);
    nivåer.forEach((nivå, i) => {
      if (i) assert.ok(nivå <= nivåer[i - 1] + 1, `h${nivåer[i - 1]} -> h${nivå}`);
    });
  });

  test(`${side}: bilder har alt, bredde og høyde`, () => {
    for (const [bilde] of html.matchAll(/<img\b[^>]*>/g)) {
      for (const navn of ["alt", "width", "height"]) assert.match(bilde, new RegExp(`\\s${navn}="`), bilde);
    }
  });
}

for (const [navn, mønster] of [
  ["title", /<title>([^<]+)<\/title>/],
  ["description", /<meta name="description" content="([^"]+)">/],
]) {
  test(`${navn} er unik på tvers av alle sider`, () => {
    const verdier = sider.map((side) => les(side).match(mønster)[1]);
    assert.equal(new Set(verdier).size, sider.length, verdier.join("\n"));
  });
}

// WCAG: relativ luminans og kontrastforhold.
const farge = (navn) => css.match(new RegExp(`--${navn}:\\s*#([0-9a-f]{6})`, "i"))[1];
const luminans = (hex) => {
  const [r, g, b] = [0, 2, 4].map((i) => {
    const k = parseInt(hex.slice(i, i + 2), 16) / 255;
    return k <= 0.04045 ? k / 12.92 : ((k + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const kontrast = (a, b) => {
  const [lys, mørk] = [luminans(farge(a)), luminans(farge(b))].sort((x, y) => y - x);
  return (lys + 0.05) / (mørk + 0.05);
};

test("tekstfargene har kontrast minst 4.5:1 (WCAG AA)", () => {
  const par = [
    ...["blekk", "gronn", "gronn-dyp", "messing-tekst"].flatMap((t) => [[t, "krem"], [t, "papir"]]),
    ["papir", "gronn"],
    ["papir", "gronn-dyp"],
  ];
  for (const [tekst, bakgrunn] of par) {
    assert.ok(kontrast(tekst, bakgrunn) >= 4.5, `${tekst} på ${bakgrunn}`);
  }
});

test("markeringen av aktiv side og valgt språk har kontrast minst 3:1", () => {
  for (const [velger, egenskap] of [
    [String.raw`\.meny a\[aria-current="page"\]`, "text-decoration-color"],
    [String.raw`\.sprak span`, "border-color"],
  ]) {
    const regel = css.match(new RegExp(`${velger}\\s*\\{[^}]*?${egenskap}:\\s*var\\(--([a-z-]+)\\)`));
    assert.ok(regel, velger);
    assert.ok(kontrast(regel[1], "krem") >= 3, `${velger}: ${regel[1]}`);
  }
});

test("eventuelle webfonter bruker font-display: swap", () => {
  for (const [regel] of css.matchAll(/@font-face\s*\{[^}]*\}/g)) {
    assert.match(regel, /font-display:\s*swap/);
  }
  for (const [url] of [css, ...sider.map(les)].join("\n").matchAll(/fonts\.googleapis\.com[^"')]*/g)) {
    assert.match(url, /display=swap/);
  }
});

test("CSS og JS holder seg lette", () => {
  const vekt = (filer) => filer.reduce((sum, fil) => sum + fs.statSync(path.join(rot, fil)).size, 0);
  assert.ok(vekt(["css/styles.css"]) <= 30 * 1024);
  assert.ok(vekt(["js/main.js", "js/booking.js"]) <= 20 * 1024);
});
