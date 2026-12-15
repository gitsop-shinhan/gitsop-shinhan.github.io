import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const mrDetailScreenSource = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/mr-detail-screen/index.tsx',
  ),
  'utf8',
);

test('MR detail edit derives the milestone payload from the selected ticket instead of a standalone milestone field', () => {
  assert.match(
    mrDetailScreenSource,
    /const initialTaskContext = resolveMergeRequestPmsLinkContext\(pmsInfo\);/,
  );
  assert.match(
    mrDetailScreenSource,
    /const initialTaskValue = initialTaskContext\.pmsId && initialTaskContext\.taskId/,
  );
  assert.match(
    mrDetailScreenSource,
    /const selectedIssueId = useMemo\(\(\) => \{/,
  );
  assert.match(
    mrDetailScreenSource,
    /const selectedTaskPmsInfo = useMemo\(\(\) => \{/,
  );
  assert.match(
    mrDetailScreenSource,
    /const resolveTaskProjectCode = \(task\?: MRCreateTaskOption\) => \{/,
  );
  assert.doesNotMatch(
    mrDetailScreenSource,
    /const selectedTaskPmsInfo = useMemo\(\(\) => \{[\s\S]*\.\.\.pmsInfo,/,
  );
  assert.match(
    mrDetailScreenSource,
    /await actions\.onUpdateMergeRequest\(\{[\s\S]*issueId: selectedIssueId,[\s\S]*milestoneId: selectedMilestoneId,[\s\S]*pmsInfo: selectedTaskPmsInfo,/,
  );
  assert.doesNotMatch(
    mrDetailScreenSource,
    /const \[selectedIssueId, setSelectedIssueId\] = useState<string \| undefined>\(\);/,
  );
  assert.match(
    mrDetailScreenSource,
    /setSelectedTaskMilestone\(undefined\);[\s\S]*if \(matchedTask\) \{/,
  );
});
