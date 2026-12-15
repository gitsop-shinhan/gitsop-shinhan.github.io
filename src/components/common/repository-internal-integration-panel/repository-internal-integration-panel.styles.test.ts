import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const css = readFileSync(
  join(
    process.cwd(),
    'src/components/common/repository-internal-integration-panel/repository-internal-integration-panel.module.css',
  ),
  'utf8',
);

test('uses the configured 16px gap token between Mattermost type and channel id columns', () => {
  const mattermostRowBlock = css.match(/\.mattermostRow\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(mattermostRowBlock, /column-gap:\s*var\(--integration-panel-type-to-id-gap\);/);
});

test('uses the marginXS token between each Mattermost label and its input control', () => {
  const mattermostFieldBlock = css.match(/\.mattermostField\s*\{[^}]+\}/)?.[0] ?? '';
  const mattermostLookupGroupBlock = css.match(/\.mattermostLookupGroup\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(mattermostFieldBlock, /gap:\s*var\(--integration-panel-gap-xs\);/);
  assert.match(mattermostLookupGroupBlock, /gap:\s*var\(--integration-panel-gap-xs\);/);
});

test('uses fixed width columns for Mattermost type and channel id controls', () => {
  const mattermostLookupControlRowBlock = css.match(/\.mattermostLookupControlRow\s*\{[^}]+\}/)?.[0] ?? '';

  assert.match(
    mattermostLookupControlRowBlock,
    /grid-template-columns:\s*var\(--integration-panel-channel-id-width\)\s*var\(--integration-panel-button-width\);/,
  );
  assert.match(
    mattermostLookupControlRowBlock,
    /gap:\s*var\(--integration-panel-id-to-button-gap\);/,
  );
});
