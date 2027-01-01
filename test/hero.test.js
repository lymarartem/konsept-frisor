// Illustrasjonen på forsiden (NO og EN).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const rot = path.join(__dirname, "..");
const les = (fil) => fs.readFileSync(path.join(rot, fil), "utf8");

test("hero.svg finnes og er høyst 40 KB", () => {
  assert.ok(fs.statSync(path.join(rot, "img/hero.svg")).size <= 40 * 1024);
});

test("hero.svg har ingen skript, rasterbilder eller eksterne lenker", () => {
  const svg = les("img/hero.svg");
  for (const forbudt of ["<script", "<image", 'href="http']) assert.ok(!svg.includes(forbudt), forbudt);
});

for (const [side, src] of [
  ["index.html", "img/hero.svg"],
  ["en/index.html", "../img/hero.svg"],
]) {
  test(`${side}: .foto viser illustrasjonen med alt, width og height`, () => {
    const blokk = les(side).match(/<div class="foto">([\s\S]*?)<\/div>/)[1];
    assert.doesNotMatch(blokk, /\[(FOTO|PHOTO)\]/);
    const bilde = blokk.match(/<img\b[^>]*>/)[0];
    assert.ok(bilde.includes(`src="${src}"`), bilde);
    assert.match(bilde, /\salt="[^"]+"/);
    assert.match(bilde, /\swidth="\d+"/);
    assert.match(bilde, /\sheight="\d+"/);
  });
}
