const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const groups = require('../js/services.js');
const { TEXT, renderServices } = require('../js/tjenester.js');

const LANGS = ['no', 'en'];
const services = groups.flatMap((group) => group.services);
const PRICE = /\bkr\b|\bnok\b|\bpris|\bprice|\d\s*,-|[€$£]/i;

function assertTranslated(value, where) {
  for (const lang of LANGS) {
    assert.strictEqual(typeof value[lang], 'string', `${where}.${lang}`);
    assert.notStrictEqual(value[lang].trim(), '', `${where}.${lang}`);
  }
}

test('there are three non-empty groups: haircuts, beard, care', () => {
  assert.deepStrictEqual(groups.map((g) => g.id), ['klipp', 'skjegg', 'pleie']);
  for (const group of groups) {
    assertTranslated(group.name, group.id);
    assert.ok(group.services.length > 0, group.id);
  }
});

test('every service has an id, name, description and duration', () => {
  for (const service of services) {
    assert.ok(service.id);
    assertTranslated(service.name, `${service.id}.name`);
    assertTranslated(service.description, `${service.id}.description`);
    assert.ok(Number.isInteger(service.duration) && service.duration > 0, `${service.id}.duration`);
  }
  assert.strictEqual(new Set(services.map((s) => s.id)).size, services.length);
});

test('every group and service is rendered in both languages', () => {
  for (const lang of LANGS) {
    const html = renderServices(groups, lang);
    for (const group of groups) {
      assert.ok(html.includes(`<h2>${group.name[lang]}</h2>`), `${group.id}.${lang}`);
    }
    for (const service of services) {
      assert.ok(html.includes(`<h3>${service.name[lang]}</h3>`), `${service.id}.${lang}`);
      assert.ok(html.includes(service.description[lang]), `${service.id}.${lang}`);
    }
    assert.strictEqual(html.split(`${TEXT[lang].duration}: `).length - 1, services.length);
  }
});

test('page texts exist in both languages', () => {
  assert.deepStrictEqual(Object.keys(TEXT.en), Object.keys(TEXT.no));
  for (const key of Object.keys(TEXT.no)) {
    assertTranslated({ no: TEXT.no[key], en: TEXT.en[key] }, key);
  }
});

test('there are no prices anywhere', () => {
  for (const service of services) {
    assert.deepStrictEqual(Object.keys(service).sort(), ['description', 'duration', 'id', 'name']);
  }
  const page = fs.readFileSync(path.join(__dirname, '..', 'tjenester.html'), 'utf8');
  for (const content of [page, JSON.stringify(TEXT), ...LANGS.map((l) => renderServices(groups, l))]) {
    assert.doesNotMatch(content, PRICE);
  }
});
