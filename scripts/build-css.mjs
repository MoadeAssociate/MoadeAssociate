import { watch } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compile, optimize } from '@tailwindcss/node';
import { Scanner } from '@tailwindcss/oxide';

const root = fileURLToPath(new URL('../', import.meta.url));
const input = resolve(root, 'src/input.css');
const output = resolve(root, 'dist/styles.css');
const htmlFile = resolve(root, 'index.html');
const watchMode = process.argv.includes('--watch');
const stylesheetLink = /(<link\s+rel="stylesheet"\s+href=")dist\/styles(?:\.[a-f0-9]+)?\.css(">)/;

async function build() {
  const compiler = await compile(await readFile(input, 'utf8'), {
    base: dirname(input),
    from: input,
    onDependency() {},
  });
  const sources = compiler.root === 'none'
    ? compiler.sources
    : [{ base: root, pattern: '**/*', negated: false, ...compiler.root }, ...compiler.sources];
  const css = compiler.build(new Scanner({ sources }).scan());
  const result = watchMode ? css : optimize(css, { file: input, minify: true }).code;
  const hash = createHash('sha256').update(result).digest('hex').slice(0, 12);
  const hashedName = `dist/styles.${hash}.css`;

  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, result);
  await writeFile(resolve(root, hashedName), result);

  const html = await readFile(htmlFile, 'utf8');
  const nextHtml = html.replace(stylesheetLink, `$1${hashedName}$2`);
  if (nextHtml !== html) await writeFile(htmlFile, nextHtml);
  console.log(`Built ${hashedName} (and legacy dist/styles.css)`);
}

if (watchMode) {
  let pending;
  let queue = build().catch(error => console.error(error));
  function scheduleBuild() {
    clearTimeout(pending);
    pending = setTimeout(() => {
      queue = queue.then(build).catch(error => console.error(error));
    }, 75);
  }

  watch(root, (_event, filename) => {
    if (!filename || /\.(html|js)$/.test(filename)) scheduleBuild();
  });
  watch(dirname(input), { recursive: true }, scheduleBuild);
} else {
  await build();
}
