import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const groupItemSource = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/groups/_components/GroupListItem.tsx'),
  'utf8',
);

const repositoryItemSource = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/groups/_components/RepositoryListItem.tsx'),
  'utf8',
);

const groupItemCss = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/groups/_components/GroupListItem.module.css'),
  'utf8',
);

const repositoryItemCss = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/groups/_components/RepositoryListItem.module.css'),
  'utf8',
);

test('group and repository rows derive meta icon colors from shiColorNeutral9 token', () => {
  assert.match(groupItemSource, /shiColorNeutral9\?: string;/);
  assert.match(groupItemSource, /'--groups-row-meta-color': extendedToken\.shiColorNeutral9 \?\? token\.colorTextSecondary/);
  assert.match(groupItemCss, /\.repositoryIcon:global\(\.anticon\)\s*\{[\s\S]*color:\s*var\(--groups-row-meta-color\);/);
  assert.match(groupItemCss, /\.statIcon:global\(\.anticon\)\s*\{[\s\S]*color:\s*var\(--groups-row-meta-color\);/);
  assert.match(groupItemCss, /\.favoriteButton\s*\{[\s\S]*color:\s*var\(--groups-row-meta-color\)\s*!important;/);

  assert.match(repositoryItemSource, /shiColorNeutral9\?: string;/);
  assert.match(repositoryItemSource, /'--groups-row-meta-color': extendedToken\.shiColorNeutral9 \?\? token\.colorTextSecondary/);
  assert.match(repositoryItemSource, /PullRequestOutlined/);
  assert.doesNotMatch(repositoryItemSource, /ShiIconPullRequestClosedOutlined/);
  assert.match(repositoryItemCss, /\.statIcon:global\(\.anticon\)\s*\{[\s\S]*color:\s*var\(--groups-row-meta-color\);/);
  assert.match(repositoryItemCss, /\.favoriteButton\s*\{[\s\S]*color:\s*var\(--groups-row-meta-color\)\s*!important;/);
});
