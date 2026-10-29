/** Build-time toolkit integration. Never downloads code while processing models. */
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const packages = ['contracts', 'analysis', 'importers', 'session-archive'];
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
function run(command, args, cwd, env = process.env) {
  const result = spawnSync(command, args, { cwd, env, stdio: 'inherit' });
  if (result.status !== 0) throw new Error(`Toolkit ${command} operation failed.`);
}
function capture(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8' });
  if (result.status !== 0) throw new Error(`Toolkit ${command} inspection failed.`);
  return result.stdout.trim();
}
async function files(directory, prefix = '') {
  const result = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const name = prefix + entry.name;
    if (entry.isSymbolicLink()) throw new Error('Toolkit payload contains a symbolic link.');
    if (entry.isDirectory()) result.push(...await files(join(directory, entry.name), `${name}/`));
    else if (entry.isFile()) result.push(name);
    else throw new Error('Toolkit payload contains an unsupported file.');
  }
  return result.sort();
}
async function fingerprint(directory) {
  const output = {};
  for (const file of await files(directory)) {
    const bytes = await readFile(join(directory, file));
    output[file] = { bytes: bytes.length, sha256: hash(bytes) };
  }
  return output;
}
async function manifest() {
  const lock = JSON.parse(await readFile(join(root, 'toolkit.lock.json'), 'utf8'));
  if (lock.schemaVersion !== 1 || lock.repository !== 'https://github.com/SyrSyn/voxelspy.git' || !/^[a-f0-9]{40}$/.test(lock.commit))
    throw new Error('The toolkit source lock is invalid.');
  return lock;
}
async function source(lock) {
  const sourceArgument = process.argv.indexOf('--source');
  if (sourceArgument !== -1) {
    const directory = resolve(process.argv[sourceArgument + 1] ?? '');
    if (capture('git', ['rev-parse', 'HEAD'], directory) !== lock.commit || capture('git', ['status', '--porcelain'], directory))
      throw new Error('The explicit toolkit checkout must be clean and match toolkit.lock.json.');
    return directory;
  }
  const directory = join(root, '.cache', 'toolkit', lock.commit);
  await mkdir(directory, { recursive: true });
  try {
    if (capture('git', ['rev-parse', 'HEAD'], directory) === lock.commit && !capture('git', ['status', '--porcelain'], directory)) return directory;
  } catch { /* A fresh cache has no checkout yet. */ }
  if ((await readdir(directory)).length) throw new Error('The toolkit cache is not a clean pinned checkout.');
  run('git', ['init', '--quiet', directory], root);
  run('git', ['-c', 'core.hooksPath=/dev/null', 'fetch', '--depth=1', lock.repository, lock.commit], directory);
  run('git', ['-c', 'core.hooksPath=/dev/null', 'checkout', '--detach', '--quiet', 'FETCH_HEAD'], directory);
  if (capture('git', ['rev-parse', 'HEAD'], directory) !== lock.commit) throw new Error('Toolkit commit mismatch.');
  return directory;
}
async function vendor(directory, lock) {
  run('pnpm', ['exec', 'turbo', 'run', 'build', ...packages.map(name => `--filter=@voxelspy/${name}`)], directory);
  const output = { schemaVersion: 1, toolkitBaseCommit: lock.commit, sourcePackagesUnmodified: true, files: {} };
  for (const name of packages) {
    const original = join(directory, 'packages', name), target = join(root, 'vendor', name);
    await rm(target, { recursive: true, force: true });
    await mkdir(target, { recursive: true });
    await cp(join(original, 'dist'), join(target, 'dist'), { recursive: true });
    await cp(join(original, 'README.md'), join(target, 'README.md'));
    await cp(join(directory, 'LICENSE'), join(target, 'LICENSE'));
    const pkg = JSON.parse(await readFile(join(original, 'package.json'), 'utf8'));
    delete pkg.scripts; delete pkg.devDependencies;
    for (const [dependency, version] of Object.entries(pkg.dependencies ?? {})) {
      if (version.startsWith('workspace:')) pkg.dependencies[dependency] = `file:../${dependency.split('/')[1]}`;
    }
    await writeFile(join(target, 'package.json'), JSON.stringify(pkg, null, 2) + '\n');
    for (const file of await files(target)) output.files[`vendor/${name}/${file}`] = hash(await readFile(join(target, file)));
  }
  await writeFile(join(root, 'vendor', 'BUILD-MANIFEST.json'), JSON.stringify(output, null, 2) + '\n');
}
async function verifyVendor(lock) {
  const record = JSON.parse(await readFile(join(root, 'vendor', 'BUILD-MANIFEST.json'), 'utf8'));
  if (record.toolkitBaseCommit !== lock.commit) throw new Error('Vendored engine and toolkit lock differ.');
  const recorded = Object.keys(record.files).sort();
  const actual = [];
  for (const name of packages) for (const file of await files(join(root, 'vendor', name))) actual.push(`vendor/${name}/${file}`);
  if (JSON.stringify(recorded) !== JSON.stringify(actual.sort())) throw new Error('The vendored engine file set differs.');
  for (const file of recorded) {
    if (!/^vendor\/(contracts|analysis|importers|session-archive)\/[a-zA-Z0-9._/-]+$/.test(file) || file.split('/').includes('..') || hash(await readFile(join(root, file))) !== record.files[file])
      throw new Error('A vendored engine file failed integrity verification.');
  }
}
async function prepare(directory, lock) {
  await verifyVendor(lock);
  run('pnpm', ['install', '--frozen-lockfile'], directory);
  run('pnpm', ['exec', 'turbo', 'run', 'build', ...packages.map(name => `--filter=@voxelspy/${name}`)], directory);
  // This is an explicit build-time orchestration step, outside toolkit tasks.
  run('pnpm', ['--filter', '@voxelspy/web', 'exec', 'vite', 'build'], directory, { ...process.env, VOXELSPY_EMBED_BUILD: '1' });
  const output = join(root, '.toolkit', 'workbench');
  await rm(output, { recursive: true, force: true });
  await cp(join(directory, 'apps', 'web', 'dist-embed'), output, { recursive: true });
  const receipt = { schemaVersion: 1, toolkitCommit: lock.commit, files: await fingerprint(output) };
  if (!receipt.files['embed.html'] || !receipt.files['step/occt-import-js.wasm']) throw new Error('The embedded toolkit distribution is incomplete.');
  await writeFile(join(root, '.toolkit', 'manifest.json'), JSON.stringify(receipt, null, 2) + '\n');
  console.info(`Prepared integrated toolkit ${lock.commit}; ${Object.keys(receipt.files).length} assets.`);
}

const command = process.argv[2], lock = await manifest();
if (command === 'verify') await verifyVendor(lock);
else if (command === 'vendor' || command === 'prepare') {
  const directory = await source(lock);
  if (command === 'vendor') { run('pnpm', ['install', '--frozen-lockfile'], directory); await vendor(directory, lock); }
  else await prepare(directory, lock);
} else throw new Error('Use toolkit.mjs vendor|prepare|verify [--source CLEAN_PINNED_CHECKOUT].');
