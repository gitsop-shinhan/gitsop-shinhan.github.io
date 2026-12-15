import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/services/pms-ticket-detail-api.ts'),
  'utf8',
);

test('PMS ticket detail activity mapping derives PMS and ticket labels from the current task context instead of MR project data', () => {
  assert.match(source, /resolveProjectOptionLabel/);
  assert.match(source, /resolveLinkedTicketSummaryLabel/);
  assert.match(source, /projectLabel:\s*input\.project\s*\?\s*resolveProjectOptionLabel\(input\.project\)\s*:\s*undefined/);
  assert.match(source, /pmsLabel:\s*input\.project\s*\?\s*resolveProjectOptionLabel\(input\.project\)\s*:\s*undefined/);
  assert.match(source, /ticketLabel:\s*input\.task\s*\?\s*resolveLinkedTicketSummaryLabel\(\{/);
  assert.match(source, /taskTitle:\s*input\.task\.title/);
  assert.match(source, /taskId:\s*input\.task\.taskId/);
  assert.doesNotMatch(source, /projectId:\s*input\.project\?\.pmsId/);
  assert.match(source, /context:\s*\{[\s\S]*projectId:\s*resolvedMrProjectId,[\s\S]*projectLabel:[\s\S]*pmsLabel:[\s\S]*ticketLabel:[\s\S]*taskId:\s*input\.task\?\.taskId/);
});
