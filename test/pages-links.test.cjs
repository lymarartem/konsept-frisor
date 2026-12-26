// Ловит ссылки, которые дадут 404 на GitHub Pages в подпапке /konsept-frisor/.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const BASE = '/konsept-frisor/';
const SKIP = new Set(['node_modules', 'test', 'tests', 'deploy', '_site']);

function listFiles(root, dir = '') {
  return fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    if (entry.name.startsWith('.') || SKIP.has(entry.name)) return [];
    const rel = path.posix.join(dir, entry.name);
    return entry.isDirectory() ? listFiles(root, rel) : [rel];
  });
}

function references(file, text) {
  const found = [];
  const collect = (source, regex) => {
    for (const match of source.matchAll(regex)) found.push(match[1] ?? match[2]);
  };
  const css = (source) => {
    const clean = source.replace(/\/\*[\s\S]*?\*\//g, '');
    collect(clean, /url\(\s*(?:["']([^"']*)["']|([^"')\s]+))\s*\)/g);
    collect(clean, /@import\s+["']([^"']+)["']/g);
  };

  if (file.endsWith('.html')) {
    const html = text
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, '$1');
    collect(html, /\s(?:href|src|poster|action)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi);
    for (const match of html.matchAll(/\ssrcset\s*=\s*["']([^"']*)["']/gi)) {
      found.push(...match[1].split(',').map((item) => item.trim().split(/\s+/)[0]));
    }
    css(html);
  } else if (file.endsWith('.css')) {
    css(text);
  } else if (/\.m?js$/.test(file)) {
    collect(text, /(?:\bfrom\s*|\bimport\s*\(?\s*)["'](\.{0,2}\/[^"']+)["']/g);
    // fetch считается от страницы, а не от скрипта: проверяем только пути от корня.
    collect(text, /\bfetch\(\s*["'](\/[^"']*)["']/g);
  }
  return found;
}

function brokenLinks(root) {
  const files = listFiles(root);
  const exact = new Set(files); // регистр букв важен: сервер Pages его различает
  const broken = [];

  for (const file of files) {
    if (!/\.(html|css|m?js)$/.test(file)) continue;
    for (const ref of references(file, fs.readFileSync(path.join(root, file), 'utf8'))) {
      if (/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(ref)) continue;
      let target = ref.split(/[?#]/)[0];
      if (!target) continue;

      if (target.startsWith(BASE)) {
        target = target.slice(BASE.length) || '.';
      } else if (target.startsWith('/')) {
        broken.push(`${file}: ${ref} (путь от корня домена)`);
        continue;
      } else {
        target = path.posix.join(path.posix.dirname(file), target);
      }

      target = path.posix.normalize(decodeURI(target)).replace(/\/$/, '');
      const index = path.posix.join(target, 'index.html');
      if (!exact.has(target) && !exact.has(index)) broken.push(`${file}: ${ref} (нет файла)`);
    }
  }
  return broken;
}

function withSite(files, run) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pages-'));
  try {
    for (const [name, content] of Object.entries(files)) {
      fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
      fs.writeFileSync(path.join(root, name), content);
    }
    run(root);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

test('рабочие ссылки не считаются ошибкой', () => {
  withSite({
    'index.html': '<link href="css/a.css?v=1"><a href="en/">EN</a><a href="#top">up</a>'
      + '<a href="mailto:a@b.no">m</a><script src="/konsept-frisor/js/a.js"></script>',
    'en/index.html': '<a href="../">NO</a>',
    'css/a.css': 'body { background: url(../img.svg) }',
    'js/a.js': "import './b.js';",
    'js/b.js': '',
    'img.svg': '',
  }, (root) => assert.deepEqual(brokenLinks(root), []));
});

test('находит путь от корня, отсутствующий файл и неверный регистр', () => {
  withSite({
    'index.html': '<link href="/a.css"><img src="Img.svg">',
    'a.css': 'body { background: url("no.png") }',
    'img.svg': '',
  }, (root) => assert.equal(brokenLinks(root).length, 3));
});

test('на сайте нет ссылок, ведущих в 404', () => {
  assert.deepEqual(brokenLinks(path.join(__dirname, '..')), []);
});
