import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';

// Fail before Vite with a readable error if a copied entry file was cut short.
const file = 'index.html';
const html = readFileSync(file, 'utf8');
function requireComplete(condition, message) {
  if (!condition) throw new Error(`${file}: ${message}. Replace it with the complete source file.`);
}
requireComplete(/<!doctype html>/i.test(html), 'Missing HTML doctype');
requireComplete(/<head\b[^>]*>[\s\S]*<\/head>/i.test(html), 'Incomplete head');
requireComplete(/<body\b[^>]*>[\s\S]*<\/body>\s*<\/html>\s*$/i.test(html), 'Truncated HTML document');
requireComplete(/<div\s+id=["']root["'][^>]*>\s*<\/div>/i.test(html), 'Missing app root');
const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)];
requireComplete(scripts.length === (html.match(/<script\b/gi) || []).length, 'Unclosed script block');
for (const [index, [, attributes, content]] of scripts.entries()) {
  if (/type=["']application\/ld\+json["']/i.test(attributes)) {
    try { JSON.parse(content); }
    catch (error) { throw new Error(`${file}: invalid JSON-LD in script ${index + 1}: ${error.message}`); }
  } else if (!/\bsrc\s*=|type=["']module["']/i.test(attributes)) {
    new Script(content, { filename: `${file}:script-${index + 1}` });
  }
}
console.log(`${file}: complete HTML, JSON-LD and inline scripts verified`);