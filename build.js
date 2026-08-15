/*
 * Bundles the app into one self-contained HTML file with no external
 * references, so it can be sent over WhatsApp, copied to a phone, or opened
 * from a downloads folder and still work offline forever.
 *
 *   node build.js              -> dist/easy-english.html  (complete document)
 *   node build.js --fragment   -> dist/easy-english.fragment.html
 *
 * The fragment form omits <!doctype>, <html>, <head> and <body> for hosts
 * that supply their own document skeleton.
 */

const fs = require('fs');
const path = require('path');

const root = __dirname;
const outDir = path.join(root, 'dist');
const fragment = process.argv.includes('--fragment');

function read(relative) {
  return fs.readFileSync(path.join(root, relative), 'utf8');
}

/* A literal </script> inside the bundled JS would close the wrapping tag
   early. None of the sources contain one today; this keeps it that way. */
function safeForInlineScript(code) {
  return code.replace(/<\/script/gi, '<\\/script');
}

let html = read('index.html');

html = html.replace(
  /[ \t]*<link rel="stylesheet" href="([^"]+)">/g,
  (_, href) => '<style>\n' + read(href).trim() + '\n</style>'
);

html = html.replace(
  /[ \t]*<script src="([^"]+)"><\/script>\n?/g,
  (_, src) => '<script>\n' + safeForInlineScript(read(src).trim()) + '\n</script>\n'
);

if (fragment) {
  const title = (html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || 'Easy English';
  const style = (html.match(/<style>[\s\S]*?<\/style>/) || [''])[0];
  const body = (html.match(/<body>([\s\S]*?)<\/body>/) || ['', ''])[1];
  html = '<title>' + title + '</title>\n' + style + '\n' + body.trim() + '\n';
}

fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, fragment ? 'easy-english.fragment.html' : 'easy-english.html');
fs.writeFileSync(outFile, html);

const kb = (Buffer.byteLength(html) / 1024).toFixed(1);
console.log('wrote ' + path.relative(root, outFile) + ' (' + kb + ' KB)');

/* Anything still pointing at a path rather than an inline data: URI would
   break the moment the file is moved off this machine. */
const external = html.match(/(?:href|src)="(?!data:|#)[^"]+"/g);
if (external) {
  console.error('ERROR: bundle still references external files: ' + external.join(', '));
  process.exit(1);
}
