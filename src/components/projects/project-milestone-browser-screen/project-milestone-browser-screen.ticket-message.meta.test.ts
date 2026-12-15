import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-milestone-browser-screen/index.tsx',
  ),
  'utf8',
);

test('ticket edit submit queues antd message in effect instead of calling notice directly in callback', () => {
  assert.match(
    tsx,
    /const \[pendingTicketEditNotice, setPendingTicketEditNotice\] = useState<PendingTicketEditNotice \| undefined>\(undefined\);/,
  );
  assert.match(
    tsx,
    /useEffect\(\(\) => \{[\s\S]*?if \(pendingTicketEditNotice\.type === 'success'\) \{[\s\S]*?messageApi\.success\(pendingTicketEditNotice\.message\);[\s\S]*?\} else \{[\s\S]*?messageApi\.error\(pendingTicketEditNotice\.message\);[\s\S]*?\}/,
  );
  assert.match(
    tsx,
    /const handleSubmitTicketEdit = useCallback\(async \(values: ProjectMilestoneTicketFormValues\) => \{[\s\S]*?setPendingTicketEditNotice\(\{[\s\S]*?type: 'success',[\s\S]*?message: tTicketEdit\('messages\.submitSuccess'\),[\s\S]*?\}\);/,
  );
  assert.match(
    tsx,
    /const handleSubmitTicketEdit = useCallback\(async \(values: ProjectMilestoneTicketFormValues\) => \{[\s\S]*?setPendingTicketEditNotice\(\{[\s\S]*?type: 'error',[\s\S]*?message: errorMessage,[\s\S]*?\}\);/,
  );
});
