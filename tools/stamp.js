/* Puts a fingerprint of each script and stylesheet into index.html, such as js/main.js?v=1a2b3c4d.
   Browsers keep files from GitHub Pages for ten minutes; a new address makes them fetch a changed file at once. */
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const root = path.join(__dirname, '..'), page = path.join(root, 'index.html');
const stamp = (html) => html.replace(/(src|href)="((?:js|css)\/[^"?]+)(?:\?v=\w+)?"/g, (_, attr, file) =>
  attr + '="' + file + '?v=' + crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex').slice(0, 8) + '"');
module.exports = { stamp, page };
if (require.main === module) fs.writeFileSync(page, stamp(fs.readFileSync(page, 'utf8')));
