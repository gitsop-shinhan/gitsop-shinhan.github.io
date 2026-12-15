import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/-/members/_hooks/useGroupMembersPage.ts',
  ),
  'utf8',
);

test('group members candidate change handler commits only when the value matches a searched option', () => {
  assert.match(
    source,
    /if \(!candidateOptionById\.has\(value\)\) \{\s*return;\s*\}/,
  );
});

test('group members candidate search handler keeps dropdown closed while typing a new keyword', () => {
  assert.match(
    source,
    /if \(keyword\.trim\(\) !== candidateSearchKeyword\.trim\(\)\) \{[\s\S]*setIsCandidateDropdownOpen\(false\);[\s\S]*return;\s*\}/,
  );
});

test('group members candidate search handler ignores the synthetic empty onSearch event emitted after closing dropdown', () => {
  assert.match(
    source,
    /if \(suppressNextEmptyCandidateSearchRef\.current && !keyword\.trim\(\)\) \{\s*suppressNextEmptyCandidateSearchRef\.current = false;\s*return;\s*\}/,
  );
});

test('group members candidate submit keeps the dropdown visible while clearing only the search text', () => {
  assert.match(
    source,
    /keepCandidateListVisibleRef\.current = true;[\s\S]*setCandidateSearchText\(''\);[\s\S]*setIsCandidateDropdownOpen\(true\);/,
  );
});

test('group members candidate open-change handler starts a fresh search when reopening an empty input', () => {
  assert.match(
    source,
    /const handleCandidateOpenChange = \(nextOpen: boolean\) => \{[\s\S]*if \(!candidateSearchText\.trim\(\)\) \{[\s\S]*setCandidateSearchKeyword\(''\);[\s\S]*setIsCandidateDropdownOpen\(false\);[\s\S]*return;\s*\}/,
  );
});

test('group members add commit sends only pending member ids to PUT', () => {
  assert.match(
    source,
    /await replaceProjectMembers\([\s\S]*pendingMembers\.map\(\(member\) => member\.userId\)/,
  );
});
