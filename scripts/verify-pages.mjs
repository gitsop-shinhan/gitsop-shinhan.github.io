import { copyFileSync, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const base = process.env.PAGES_BASE_PATH ?? '/gitsop';
const root = 'out';
const pages = readdirSync(root, { recursive: true }).filter(path => path.endsWith('.html'));
const repo = 'og/Gitlab/groups/platform/web/gitsop-frontend';

for (const path of [
  'index.html', '404.html', 'login/index.html',
  'og/Gitlab/dashboard/index.html', 'og/Gitlab/dashboard/activity/index.html',
  'og/Gitlab/groups/index.html', 'og/Gitlab/groups/_/_/-/new/index.html',
  repo + '/index.html', repo + '/blob/src/components/Modal.tsx/index.html',
  'og/Gitlab/projects/kanban/index.html', 'og/Gitlab/projects/tasks/1/index.html',
  'og/Gitlab/projects/tasks/108/index.html', 'og/Gitlab/projects/milestones/103/index.html',
]) {
  if (!existsSync(join(root, path))) throw new Error('Missing exported page: ' + path);
}

const assets = new Set();
for (const path of pages) {
  const html = readFileSync(join(root, path), 'utf8');
  if (path !== '404/index.html' && path.endsWith('index.html') && !existsSync(join(root, path.replace(/\.html$/, '.txt')))) {
    throw new Error('Missing navigation data for ' + path);
  }
  // The Next router omits the trailing slash for names such as Modal.tsx.
  // A direct visit reads Modal.tsx/index.html, but navigation fetches Modal.tsx.txt.
  const directory = path.replace(/\/index\.html$/, '');
  if (directory !== path && /\.[^/]+$/.test(directory)) {
    copyFileSync(join(root, directory, 'index.txt'), join(root, directory + '.txt'));
  }
  for (const [, url] of html.matchAll(/(?:src|href)="(\/[^"]+)"/g)) {
    if (!url.startsWith(base + '/')) throw new Error(path + ' links outside the Pages base: ' + url);
    const asset = url.slice(base.length).split(/[?#]/)[0];
    if (asset.startsWith('/_next/') || asset.startsWith('/assets/')) assets.add(decodeURIComponent(asset));
  }
}
for (const asset of assets) {
  if (!existsSync(join(root, asset))) throw new Error('Missing asset: ' + asset);
}
writeFileSync(join(root, '.nojekyll'), '');
console.log('Verified', pages.length, 'HTML files and', assets.size, 'linked assets under', base + '/');
