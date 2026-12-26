'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const html = read('index.html');
const script = read('js/home.js');

const keys = (attr) =>
  [...html.matchAll(new RegExp(`${attr}="([^"]+)"`, 'g'))].map((m) => m[1]);
const textKeys = keys('data-i18n');
const allKeys = [...textKeys, ...keys('data-i18n-content'), ...keys('data-i18n-label')];

function element(attrs) {
  return {
    attrs,
    textContent: '',
    getAttribute(name) { return this.attrs[name]; },
    setAttribute(name, value) { this.attrs[name] = value; },
    addEventListener(type, fn) { this[type] = fn; },
  };
}

function run(stored, blocked = false) {
  const lists = {
    '[data-lang]': ['no', 'en'].map((lang) => element({ 'data-lang': lang })),
    '[data-i18n]': textKeys.map((key) => element({ 'data-i18n': key })),
    '[data-i18n-content]': keys('data-i18n-content').map((key) => element({ 'data-i18n-content': key })),
    '[data-i18n-label]': keys('data-i18n-label').map((key) => element({ 'data-i18n-label': key })),
  };
  const store = { lang: stored };
  const fail = () => { throw new Error('blocked'); };
  const context = {
    window: {},
    document: { documentElement: {}, querySelectorAll: (selector) => lists[selector] },
    localStorage: blocked
      ? { getItem: fail, setItem: fail }
      : { getItem: (k) => store[k], setItem: (k, v) => { store[k] = v; } },
  };
  vm.runInNewContext(script, context);
  return { context, lists, store };
}

test('the page has all four blocks and links to Tjenester', () => {
  for (const id of ['hero-title', 'services-title', 'team-title', 'directions-title']) {
    assert.ok(html.includes(`id="${id}"`), id);
  }
  assert.match(html, /href="tjenester\.html"/);
});

test('NO and EN cover every key used on the page', () => {
  const texts = run().context.window.homeTexts;
  assert.deepStrictEqual(Object.keys(texts.no).sort(), Object.keys(texts.en).sort());
  for (const key of allKeys) {
    assert.ok(texts.no[key], `no: ${key}`);
    assert.ok(texts.en[key], `en: ${key}`);
  }
});

test('switching language updates text, lang and buttons, and is remembered', () => {
  const { context, lists, store } = run();
  assert.strictEqual(context.document.documentElement.lang, 'nb');
  lists['[data-lang]'][1].click();
  const texts = context.window.homeTexts;
  assert.strictEqual(context.document.documentElement.lang, 'en');
  for (const el of lists['[data-i18n]']) {
    assert.strictEqual(el.textContent, texts.en[el.attrs['data-i18n']]);
  }
  assert.strictEqual(lists['[data-lang]'][1].attrs['aria-pressed'], 'true');
  assert.strictEqual(store.lang, 'en');
  assert.strictEqual(run('en').context.document.documentElement.lang, 'en');
});

test('switching works when storage is blocked', () => {
  const { context, lists } = run(undefined, true);
  lists['[data-lang]'][1].click();
  assert.strictEqual(context.document.documentElement.lang, 'en');
});

test('graphic placeholders are hidden from screen readers', () => {
  const graphics = html.match(/<div class="(?:photo|map)[^>]*>/g);
  assert.strictEqual(graphics.length, 5);
  for (const tag of graphics) assert.match(tag, /aria-hidden="true"/);
});
