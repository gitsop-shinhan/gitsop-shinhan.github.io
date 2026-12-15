import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/stories/scenarios/mergeRequestDetail.scenarios.ts'),
  'utf8',
);

const securityScenarioSection = source.match(
  /securityApprovePassed:\s*\{[\s\S]*?securityMultiSecList:\s*\{[\s\S]*?\n\s*\},/m,
);

if (!securityScenarioSection) {
  throw new Error('security story scenario section not found');
}

test('security Storybook scenarios enable rinoSec so the MR security panel is visible', () => {
  const section = securityScenarioSection[0];

  assert.match(section, /securityApprovePassed:[\s\S]*pluginSettings:\s*\{[\s\S]*rinoSec:\s*true[\s\S]*\}/);
  assert.match(section, /securityApproveFailed:[\s\S]*pluginSettings:\s*\{[\s\S]*rinoSec:\s*true[\s\S]*\}/);
  assert.match(section, /securityPending:[\s\S]*pluginSettings:\s*\{[\s\S]*rinoSec:\s*true[\s\S]*\}/);
  assert.match(section, /securityMultiSecList:[\s\S]*pluginSettings:\s*\{[\s\S]*rinoSec:\s*true[\s\S]*\}/);
});
