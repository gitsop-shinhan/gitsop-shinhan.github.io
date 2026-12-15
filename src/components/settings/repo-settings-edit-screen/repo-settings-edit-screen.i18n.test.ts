import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const ko = JSON.parse(
  readFileSync(join(process.cwd(), 'messages/ko.json'), 'utf8'),
) as {
  repository?: {
    settingsEditPage?: {
      actions?: {
        addChannel?: string;
      };
    };
  };
};

test('repository settings edit page add-channel label does not include a leading plus sign', () => {
  assert.equal(
    ko.repository?.settingsEditPage?.actions?.addChannel,
    '채널 추가',
  );
});
