import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/projects/project-info-section/index.tsx'),
  'utf8',
);

test('project info section date pickers use shared calendar icon with runtime text color token', () => {
  assert.match(
    source,
    /import \{\s*CalendarOutlined,\s*DownOutlined,\s*UpOutlined\s*\} from ['"]@\/components\/common\/icons['"]/,
  );
  assert.match(
    source,
    /const datePickerSuffixIcon = <CalendarOutlined color="var\(--ant-color-text,\s*#0d121a\)" \/>;/,
  );
  assert.match(
    source,
    /<DatePicker[\s\S]*?placeholder=\{projectStartDatePlaceholder\}[\s\S]*?suffixIcon=\{datePickerSuffixIcon\}/,
  );
  assert.match(
    source,
    /<DatePicker[\s\S]*?placeholder=\{projectEndDatePlaceholder\}[\s\S]*?suffixIcon=\{datePickerSuffixIcon\}/,
  );
});

test('project info section uses custom required marks without forwarding duplicate Form.Item required props', () => {
  assert.match(
    source,
    /showCustomRequiredMark = true/,
  );
  assert.match(
    source,
    /label=\{renderFieldLabel\(\s*projectNameLabel,\s*showCustomRequiredMark && hasRequiredRule\(projectNameRules\),?\s*\)\}[\s\S]*rules=\{projectNameRules\}/,
  );
  assert.match(
    source,
    /label=\{renderFieldLabel\(\s*projectIdLabel,\s*showCustomRequiredMark && hasRequiredRule\(projectIdRules\),?\s*\)\}[\s\S]*rules=\{projectIdRules\}/,
  );
  assert.doesNotMatch(
    source,
    /name="projectName"[\s\S]*required=\{hasRequiredRule\(projectNameRules\)\}/,
  );
  assert.doesNotMatch(
    source,
    /name="projectId"[\s\S]*required=\{hasRequiredRule\(projectIdRules\)\}/,
  );
});
