// src/home.html にアイコンとゲーム一覧（台帳）を埋め込んで index.html（公開する1ファイル）を作る
const fs = require('fs');
const path = require('path');
const read = (p) => fs.readFileSync(path.join(__dirname, p), 'utf8');
const icons = read('src/icons.js');
if (/<\/script/i.test(icons)) throw new Error('icons.js に </script が含まれています');
const tpl = read('src/home.html');
for (const m of ['/*__ICONS__*/', '/*__GAMES__*/']) if (tpl.split(m).length !== 2) throw new Error('テンプレートの ' + m + ' が1つではありません');
// ゲームの一覧は台帳から（公開済みだけ）
const registry = require(path.join(__dirname, '..', 'ゲーム仕様書', 'tools', 'registry.cjs'));
const games = registry.homeGames(registry.load());
const gamesJs = JSON.stringify(games, null, 2).replace(/</g, String.fromCharCode(92) + 'u003c'); // 説明文に < があっても </script で切れない
const out = tpl.replace('/*__ICONS__*/', () => icons).replace('/*__GAMES__*/', () => gamesJs);
fs.writeFileSync(path.join(__dirname, 'index.html'), out);
console.log('built index.html (' + out.length + ' chars)');
