const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const TEXTS = require('../js/kontakt.js');

const html = fs.readFileSync(path.join(__dirname, '..', 'kontakt.html'), 'utf8');
const used = [...html.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1]);

test('NO and EN have the same non-empty texts', () => {
  assert.deepStrictEqual(Object.keys(TEXTS.en).sort(), Object.keys(TEXTS.no).sort());
  for (const lang of ['no', 'en']) {
    for (const [key, value] of Object.entries(TEXTS[lang])) {
      assert.ok(value.trim(), `${lang}.${key} is empty`);
    }
  }
});

test('every key on the page is translated', () => {
  assert.ok(used.length > 0);
  for (const key of used) {
    assert.ok(TEXTS.no[key] && TEXTS.en[key], `missing text: ${key}`);
  }
});

test('the Norwegian text in the HTML matches the dictionary', () => {
  for (const [, key, text] of html.matchAll(/data-i18n="([^"]+)"[^>]*>([^<]*)</g)) {
    assert.strictEqual(text, TEXTS.no[key], key);
  }
});

test('contact details are obviously fake', () => {
  assert.ok(html.includes('Eksempelgata 0, 0000 Oslo'));
  assert.ok(html.includes('+47 00 00 00 00'));
  assert.ok(html.includes('@konsept-frisor.example'));
});

test('the concept note is visible and nothing external is loaded', () => {
  assert.match(html, /class="concept" data-i18n="concept"/);
  assert.doesNotMatch(html, /<(iframe|img|embed|object)\b/i);
  assert.doesNotMatch(html, /(src|href)="(https?:)?\/\//i);
});
