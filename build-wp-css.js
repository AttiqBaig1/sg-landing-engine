// Regenerates assets/wp.css (site.css scoped under #sgl-root) for WordPress pages. Run: node build-wp-css.js
global.window = {}; global.localStorage = { getItem: () => null };
require('./assets/wp.js');
const fs = require('fs');
const css = fs.readFileSync(__dirname + '/assets/site.css', 'utf8');
fs.writeFileSync(__dirname + '/assets/wp.css', window.SGWP._scopeCss(css, '#sgl-root') + window.SGWP._extra('#sgl-root'));
console.log('assets/wp.css written', fs.statSync(__dirname + '/assets/wp.css').size, 'bytes');
