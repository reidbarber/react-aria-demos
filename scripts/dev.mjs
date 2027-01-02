import {spawn} from 'node:child_process';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const viteBin = resolve(root, 'node_modules/.bin', process.platform === 'win32' ? 'vite.cmd' : 'vite');

const commands = [
  {name: 'library', cmd: npm, args: ['run', 'dev', '--workspace=library', '--', '--base=/library/']},
  {name: 'museum', cmd: npm, args: ['run', 'dev', '--workspace=museum', '--', '--base=/museum/']},
  {name: 'site', cmd: viteBin, args: ['--config', 'site/vite.config.ts']}
];

const children = commands.map(({cmd, args}) =>
  spawn(cmd, args, {cwd: root, stdio: 'inherit'})
);

let shuttingDown = false;
function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (let child of children) {
    if (!child.killed) child.kill('SIGTERM');
  }
  process.exitCode = code;
}

for (let child of children) {
  child.on('exit', code => {
    if (!shuttingDown) shutdown(code ?? 1);
  });
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
