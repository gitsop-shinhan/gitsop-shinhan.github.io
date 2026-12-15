import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/lib/activity/use-dashboard-activity-template-labels.ts'),
  'utf8',
);

test('dashboard activity PMS ticket labels are keyed by taskId rather than mrInfoSeq', () => {
  assert.match(source, /const pmsTicketTaskIds = useMemo/);
  assert.match(source, /const taskId = toPositiveInteger\(item\.taskId\)/);
  assert.match(source, /if \(object !== 'TICKET' && object !== 'TICKET_COMMENT'\)/);
  assert.match(source, /buildDashboardActivityTicketLookupKey\(\{\s*taskId\s*\}\)/);
  assert.match(source, /fetchPmsTaskDetailByTaskId/);
  assert.match(source, /fetchPmsProjectDetail\(task\.pmsId\)/);
  assert.doesNotMatch(source, /resolvePmsTaskRouteContext/);
  assert.match(source, /ticketProjectLabelsByTaskId/);
  assert.doesNotMatch(source, /mrInfoSeq:\s*task\.mrInfoSeq/);
});
