// Stops a production release while the site still has draft text in it.
import { readdirSync, readFileSync } from 'node:fs';

const src = new URL('../src/', import.meta.url);
const found = readdirSync(src, { recursive: true })
  .filter((file) => file.endsWith('.vue'))
  .flatMap((file) =>
    [...readFileSync(new URL(file, src), 'utf8').matchAll(/data-placeholder="([^"]*)"/g)].map(
      (match) => `  - ${match[1]} (src/${file})`
    )
  );

if (found.length) {
  console.error(`Not ready for production. Still to fill in:\n${found.join('\n')}`);
  process.exit(1);
}
console.log('No placeholders left.');
