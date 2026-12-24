import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

const isWatch = process.argv.includes('--watch');
const DEBOUNCE_MS = 5000;

let debounceTimer = null;
let isSyncing = false;
let pendingSync = false;

function formatNow() {
  return new Date().toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

function runCmd(cmd, args, { silent = false, useShell = false } = {}) {
  const result = spawnSync(cmd, args, {
    cwd: PROJECT_ROOT,
    stdio: silent ? 'pipe' : 'inherit',
    shell: useShell
  });
  return {
    ok: result.status === 0,
    stdout: result.stdout ? String(result.stdout) : '',
    stderr: result.stderr ? String(result.stderr) : ''
  };
}

function getChangedFiles() {
  const res = runCmd('git', ['status', '--porcelain'], { silent: true });
  if (!res.ok) return [];
  return res.stdout
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function syncNow() {
  if (isSyncing) {
    pendingSync = true;
    return;
  }

  const changed = getChangedFiles();
  if (changed.length === 0) {
    console.log(`[${formatNow()}] Khong co thay doi moi nao can day len GitHub.`);
    return;
  }

  isSyncing = true;
  console.log(`\n==================================================`);
  console.log(`[${formatNow()}] Phat hien ${changed.length} thay doi. Dang kiem tra build...`);

  const buildRes = runCmd(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', 'build'], {
    useShell: process.platform === 'win32'
  });
  if (!buildRes.ok) {
    console.error(
      `\n[LOI BUILD] Code dang co loi cu phap! He thong KHONG day len GitHub de tranh hong web online.`
    );
    console.error(`Hay sua loi va bam Ctrl+S lai nhe.\n`);
    isSyncing = false;
    return;
  }

  console.log(`\n[${formatNow()}] Build thanh cong! Dang day len GitHub...`);

  const addRes = runCmd('git', ['add', '-A']);
  if (!addRes.ok) {
    console.error(`[LOI] Khong the chay git add.`);
    isSyncing = false;
    return;
  }

  // Re-check staged changes in case only ignored files touched
  const stagedCheck = runCmd('git', ['diff', '--cached', '--quiet'], { silent: true });
  if (stagedCheck.ok) {
    console.log(`[${formatNow()}] Khong co thay doi nao can commit.`);
    isSyncing = false;
    return;
  }

  const msg = `Update web (${formatNow()})`;
  const commitRes = runCmd('git', ['commit', '-m', msg]);
  if (!commitRes.ok) {
    console.error(`[LOI] Khong the tao commit.`);
    isSyncing = false;
    return;
  }

  const pushRes = runCmd('git', ['push', 'origin', 'main']);
  if (!pushRes.ok) {
    console.error(`[LOI] Khong the day len GitHub. Kiem tra ket noi mang hoac dang nhap GitHub.`);
    isSyncing = false;
    return;
  }

  console.log(`\n[THANH CONG] Da dong bo len GitHub luc ${formatNow()}!`);
  console.log(`Web & App se tu dong cap nhat sau khoang 35 - 45 giay:`);
  console.log(`https://nhatanh100.github.io/Website-Coffee/\n`);

  isSyncing = false;
  if (pendingSync) {
    pendingSync = false;
    scheduleSync('thay doi bo sung');
  }
}

function scheduleSync(fileHint) {
  if (debounceTimer) clearTimeout(debounceTimer);
  console.log(
    `[${formatNow()}] Da luu "${fileHint}" -> Cho ${DEBOUNCE_MS / 1000} giay roi tu dong build & day len GitHub...`
  );
  debounceTimer = setTimeout(() => {
    debounceTimer = null;
    syncNow();
  }, DEBOUNCE_MS);
}

function shouldIgnore(filename) {
  if (!filename) return true;
  const normalized = String(filename).replace(/\\/g, '/');
  return (
    normalized.startsWith('node_modules/') ||
    normalized.startsWith('dist/') ||
    normalized.startsWith('.git/') ||
    normalized.endsWith('.tmp') ||
    normalized.endsWith('~')
  );
}

if (!isWatch) {
  syncNow();
} else {
  console.log('==================================================');
  console.log('  HA PHUONG TEA - CHE DO TU DONG DONG BO GITHUB');
  console.log('==================================================');
  console.log('Dang theo doi thay doi trong thu muc du an...');
  console.log('Cu moi lan ban bam Ctrl+S trong Antigravity:');
  console.log('  1. Cho 5 giay (de ban sua xong nhieu dong)');
  console.log('  2. Tu dong kiem tra build (chan day neu co loi)');
  console.log('  3. Tu dong push len GitHub -> Web & App tu cap nhat!');
  console.log('Nhan Ctrl+C hoac dong cua so nay de tat.\n');

  const watchTargets = ['src', 'public', 'index.html'];
  for (const rel of watchTargets) {
    const abs = path.join(PROJECT_ROOT, rel);
    if (!fs.existsSync(abs)) continue;
    const stat = fs.statSync(abs);
    fs.watch(abs, { recursive: stat.isDirectory() }, (_eventType, filename) => {
      const displayName = stat.isDirectory() ? path.join(rel, filename || '') : rel;
      if (shouldIgnore(displayName)) return;
      scheduleSync(displayName);
    });
  }
}
