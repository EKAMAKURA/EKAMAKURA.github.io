// src/home.html にアイコンを埋め込んで index.html（公開する1ファイル）を作る
const fs = require('fs');
const path = require('path');
const read = (p) => fs.readFileSync(path.join(__dirname, p), 'utf8');
const icons = read('src/icons.js');
if (/<\/script/i.test(icons)) throw new Error('icons.js に </script が含まれています');
const tpl = read('src/home.html');
if (tpl.split('/*__ICONS__*/').length !== 2) throw new Error('テンプレートの /*__ICONS__*/ が1つではありません');
const out = tpl.replace('/*__ICONS__*/', () => icons);
fs.writeFileSync(path.join(__dirname, 'index.html'), out);
console.log('built index.html (' + out.length + ' chars)');
