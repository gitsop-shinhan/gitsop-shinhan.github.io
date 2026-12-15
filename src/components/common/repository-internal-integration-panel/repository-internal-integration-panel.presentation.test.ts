import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/components/common/repository-internal-integration-panel/index.tsx',
  ),
  'utf8',
);

test('renders the Mattermost add-channel button with both icon and visible label text', () => {
  assert.match(
    source,
    /<Button[\s\S]*icon=\{<PlusOutlined \/>\}[\s\S]*aria-label=\{mattermost\.addChannelButtonLabel\}[\s\S]*title=\{mattermost\.addChannelButtonLabel\}[\s\S]*className=\{styles\.addChannelButton\}[\s\S]*>\s*\{mattermost\.addChannelButtonLabel\}\s*<\/Button>/,
  );
});

test('hides empty Mattermost detail rows in view mode to avoid blank spacing', () => {
  assert.match(
    source,
    /const mattermostDetailsVisible = Boolean\([\s\S]*\(!isViewMode \|\| mattermost\.rows\.length > 0\)/,
  );
});

test('defines fixed Mattermost control widths in panel style tokens', () => {
  assert.match(source, /\['--integration-panel-type-width' as string\]: '218px',/);
  assert.match(source, /\['--integration-panel-channel-id-width' as string\]: '758px',/);
  assert.match(source, /\['--integration-panel-type-to-id-gap' as string\]: '16px',/);
  assert.match(source, /\['--integration-panel-id-to-button-gap' as string\]: '8px',/);
});
