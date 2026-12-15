import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const ticketDetailPanelModelSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-ticket-detail-panel/model.ts'),
  'utf8',
);

test('ticket detail meta items do not include open-state label', () => {
  assert.doesNotMatch(
    ticketDetailPanelModelSource,
    /metaItems:\s*\[[\s\S]*tMilestoneDetail\('metaStateOpen'\)/,
  );
});

test('ticket detail meta items use creator name resolver instead of assignee name', () => {
  assert.match(
    ticketDetailPanelModelSource,
    /resolveProjectDetailCreatedByName/,
  );
  assert.doesNotMatch(
    ticketDetailPanelModelSource,
    /metaItems:\s*\[[\s\S]*assignees\[0\]\?\.name/,
  );
  assert.match(
    ticketDetailPanelModelSource,
    /metaItems:\s*\[[\s\S]*creatorDisplayName\s*\?\?\s*'-'/,
  );
});
