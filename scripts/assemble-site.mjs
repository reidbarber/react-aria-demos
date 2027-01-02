import {cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const baseArg = process.argv.find(arg => arg.startsWith('--base='))?.slice('--base='.length) ?? '/';
const base = `/${baseArg.replace(/^\/+|\/+$/g, '')}/`.replace(/^\/\/$/, '/');

const outDir = resolve(root, 'dist');
const siteDir = resolve(root, 'site');
const demos = ['library', 'museum'];

for (let demo of demos) {
  let demoDist = resolve(root, demo, 'dist');
  if (!existsSync(demoDist)) {
    throw new Error(`Missing ${demo}/dist. Build the workspaces before assembling the site.`);
  }
}

rmSync(outDir, {recursive: true, force: true});
mkdirSync(outDir, {recursive: true});

cpSync(siteDir, outDir, {
  recursive: true,
  filter: src => !src.endsWith('vite.config.ts')
});

let notFoundPath = resolve(outDir, '404.html');
writeFileSync(notFoundPath, readFileSync(notFoundPath, 'utf8').replaceAll('%BASE%', base));

for (let demo of demos) {
  cpSync(resolve(root, demo, 'dist'), resolve(outDir, demo), {recursive: true});
}

// Keep links to books from when the Library lived at the site root working.
let libraryDemosDir = resolve(root, 'library/src/demos');
for (let entry of readdirSync(libraryDemosDir, {withFileTypes: true})) {
  if (!entry.isDirectory()) continue;
  let target = `${base}library/${entry.name}/`;
  let redirectDir = resolve(outDir, entry.name);
  mkdirSync(redirectDir, {recursive: true});
  writeFileSync(
    resolve(redirectDir, 'index.html'),
    `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta http-equiv="refresh" content="0; url=${target}" />
    <link rel="canonical" href="${target}" />
    <title>Redirecting…</title>
    <script>location.replace(${JSON.stringify(target)});</script>
  </head>
  <body>
    <p>Moved to <a href="${target}">${target}</a>.</p>
  </body>
</html>
`
  );
}
