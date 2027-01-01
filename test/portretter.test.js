// Emblemene til frisørene på forsiden (NO og EN).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const rot = path.join(__dirname, "..");
const les = (fil) => fs.readFileSync(path.join(rot, fil), "utf8");
const navn = ["signe", "eirik", "nora"];

for (const n of navn) {
  test(`img/${n}.svg finnes, er høyst 15 KB og har ingen skript, raster eller eksterne lenker`, () => {
    assert.ok(fs.statSync(path.join(rot, `img/${n}.svg`)).size <= 15 * 1024);
    const svg = les(`img/${n}.svg`);
    assert.match(svg, /viewBox="0 0 300 400"/);
    for (const forbudt of ["<script", "<image", 'href="http']) assert.ok(!svg.includes(forbudt), forbudt);
  });
}

for (const [side, mappe] of [
  ["index.html", "img/"],
  ["en/index.html", "../img/"],
]) {
  test(`${side}: hver .portrett har et bilde med eget alt, width og height`, () => {
    const html = les(side);
    assert.doesNotMatch(html, /\[(FOTO|PHOTO)\]/);
    const blokker = [...html.matchAll(/<div class="portrett">([\s\S]*?)<\/div>/g)].map((m) => m[1]);
    assert.equal(blokker.length, navn.length);
    const alt = blokker.map((blokk, i) => {
      const bilde = blokk.match(/<img\b[^>]*>/)[0];
      assert.ok(bilde.includes(`src="${mappe}${navn[i]}.svg"`), bilde);
      assert.match(bilde, /\swidth="\d+"/);
      assert.match(bilde, /\sheight="\d+"/);
      return bilde.match(/\salt="([^"]+)"/)[1];
    });
    assert.equal(new Set(alt).size, navn.length);
  });
}
