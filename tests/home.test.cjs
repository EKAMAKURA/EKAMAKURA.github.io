// home の検査: 外部参照なし・スクリプトが動き、ゲームへのリンクが出る
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);

test('外部参照なし（オフラインで開ける）', () => {
  assert.ok(!/\s(src|href)=["']?(https?:)?\/\//i.test(html), '外部 src/href がある');
  assert.ok(!/@import|url\(\s*["']?https?:/i.test(html));
  assert.equal(scripts.length, 2);
});

function run(store) {
  const made = [];
  const mk = (tag) => {
    const e = { tagName: tag.toUpperCase(), className: '', textContent: '', href: '', children: [], html: '',
      append(...c) { this.children.push(...c); }, insertAdjacentHTML(_, s) { this.html += s; } };
    made.push(e); return e;
  };
  const byId = { hello: mk('div'), games: mk('div'), ver: mk('footer') };
  const ctx = { window: {}, document: { createElement: mk, getElementById: (id) => byId[id] },
    localStorage: { getItem: (k) => (k in store ? store[k] : null) } };
  ctx.window = ctx; vm.createContext(ctx);
  for (const s of scripts) vm.runInContext(s, ctx);
  const text = (e) => (e.textContent || '') + e.children.map(text).join('');
  return { byId, made, text };
}

// 期待する一覧は台帳（../ゲーム仕様書/games.json の公開済み）から
const registry = require(path.join(__dirname, '..', '..', 'ゲーム仕様書', 'tools', 'registry.cjs'));
const expected = registry.homeGames(registry.load()).map((g) => g.path);

test('ゲームへのリンク（台帳の公開済みと同じ順。短歌 /tanka/ が先頭）', () => {
  const { byId, made } = run({});
  assert.equal(byId.games.children.length, expected.length);
  const a = made.filter((e) => e.tagName === 'A');
  assert.deepEqual(a.map((e) => e.href), expected);
  assert.equal(expected[0], '/tanka/');
  assert.ok(expected.includes('/poker/') && expected.includes('/engiha/'));
});

test('短歌ゲームの名前とアイコンであいさつ', () => {
  const { byId, text } = run({ 'tu.name': 'はは', 'tu.icon': 'camel' });
  assert.match(text(byId.hello), /はは さん/);
  const av = byId.hello.children.find((c) => c.className === 'av');
  assert.ok(av && /^<svg/.test(av.html), 'アイコンは丸の中に');
  const none = run({});
  assert.match(none.text(none.byId.hello), /選んでください/);
  assert.equal(none.byId.hello.html, '');
});

test('どのカードにも人数の札（名前の下）があり、null の文字が出ない', () => {
  const { byId, text } = run({});
  for (const card of byId.games.children) {
    const t = text(card);
    assert.match(t, /👥 \d+〜\d+人/, t);
    assert.ok(!/null|undefined/.test(t), t);
  }
});

test('カードの並びに空きが出ない（最新は幅いっぱい。2列の残りが奇数なら1つ前も幅いっぱい）', () => {
  const { byId } = run({});
  const cards = byId.games.children;
  const wide = cards.map((c) => c.className.split(' ').includes('wide'));
  assert.ok(wide[wide.length - 1], '最新は幅いっぱい');
  const narrow = wide.filter((w) => !w).length;
  assert.equal(narrow % 2, 0, '2列の枚数が偶数: ' + narrow);
  assert.equal(wide.filter(Boolean).length, cards.length % 2 === 0 ? 2 : 1);
});
