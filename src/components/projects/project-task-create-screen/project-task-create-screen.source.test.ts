import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-task-create-screen/index.tsx',
  ),
  'utf8',
);

const screenCss = readFileSync(
  join(
    process.cwd(),
    'src/components/projects/project-task-create-screen/project-task-create-screen.module.css',
  ),
  'utf8',
);

test('task create description editor enforces the shared 1000-character limit and shows a counter', () => {
  assert.match(
    screenSource,
    /import\s*\{[^}]*DEFAULT_TEXT_LIMIT[^}]*getTextCounterLabel[^}]*isTextOverLimit[^}]*}\s*from\s*'@\/lib\/text-limit';/,
  );
  assert.match(screenSource, /const isDescriptionOverLimit = isTextOverLimit\(descriptionValue, DEFAULT_TEXT_LIMIT\);/);
  assert.match(screenSource, /const descriptionCounterLabel = getTextCounterLabel\(descriptionValue, DEFAULT_TEXT_LIMIT\);/);
  assert.match(screenSource, /<MarkdownEditor[\s\S]*maxLength=\{DEFAULT_TEXT_LIMIT\}[\s\S]*\/>/);
  assert.match(
    screenSource,
    /<div className=\{\`\$\{styles\.descriptionCounter\} \$\{isDescriptionOverLimit \? styles\.descriptionCounterError : ''\}\`\}>\s*\{descriptionCounterLabel\}\s*<\/div>/,
  );
  assert.match(screenCss, /\.descriptionCounter\s*\{/);
  assert.match(screenCss, /\.descriptionCounterError\s*\{/);
});

test('task create assignee field can mirror MR approver UX with searchable multi-select and tag rendering', () => {
  assert.match(
    screenSource,
    /const matchesSelectSearch = \([\s\S]*normalizedLabel\.includes\(normalizedInput\) \|\| normalizedValue\.includes\(normalizedInput\);/,
  );
  assert.match(
    screenSource,
    /const assigneeTagLabelByValue = useMemo\([\s\S]*data\.assigneeOptions\.map\(\(option\) => \[\s*String\(option\.value\),[\s\S]*\]\s*as const\),/,
  );
  assert.match(screenSource, /mode=\{data\.enableMultipleAssignees \? 'multiple' : undefined\}/);
  assert.match(screenSource, /allowClear=\{data\.matchMrApproverExperience === true\}/);
  assert.match(screenSource, /showSearch=\{data\.matchMrApproverExperience === true\}/);
  assert.match(screenSource, /matchesSelectSearch\(inputValue, option\)/);
  assert.match(screenSource, /tagRender=\{data\.matchMrApproverExperience === true/);
  assert.match(screenSource, /<Tag[\s\S]*\{assigneeTagLabelByValue\.get\(String\(value\)\) \?\? label\}/);
  assert.match(screenCss, /\.assigneeSelect\s*\{/);
  assert.match(screenCss, /\.assigneeSelectPopup\s*\{/);
});

test('task create priority select reuses the shared basic status tag presentation', () => {
  assert.match(
    screenSource,
    /import ShiTagBasicStatus(?:,\s*\{[^}]*\})?\s*from\s*'@\/components\/common\/shi-tag\/basic-status';/,
  );
  assert.match(
    screenSource,
    /import\s*\{[^}]*resolvePmsTaskPriorityTone[^}]*}\s*from\s*'@\/lib\/projects\/pms-task-priority-presentation';/,
  );
  assert.match(
    screenSource,
    /const priorityOptions = useMemo\([\s\S]*<ShiTagBasicStatus[\s\S]*value=\{option\.label\}[\s\S]*tone=\{resolvePmsTaskPriorityTone\(option\.value\)\}[\s\S]*\/>[\s\S]*\),/,
  );
  assert.doesNotMatch(
    screenSource,
    /const renderSelectTag = \(label: string\): ReactNode => \{\s*return <span className=\{styles\.optionTag\}>\{label\}<\/span>;\s*};/,
  );
});

test('task create description Form.Item keeps a single child wrapper to satisfy antd Form.Item contract', () => {
  assert.match(
    screenSource,
    /<Form\.Item[\s\S]*name='description'[\s\S]*>\s*<div className=\{styles\.descriptionField\}>/,
  );
  assert.match(
    screenSource,
    /<div className=\{styles\.descriptionField\}>[\s\S]*<MarkdownEditor[\s\S]*<div className=\{\`\$\{styles\.descriptionCounter\}/,
  );
  assert.match(screenCss, /\.descriptionField\s*\{/);
});

test('task create submit confirm modal is controlled by the explicit screen setting', () => {
  assert.match(
    screenSource,
    /const shouldConfirmBeforeSubmit = data\.requireSubmitConfirm \?\? isDrawerVariant;/,
  );
  assert.match(
    screenSource,
    /const handleFinish = \(values: ProjectTaskCreateFormValues\) => \{\s*if \(!shouldConfirmBeforeSubmit\) \{\s*void runSubmit\(values\);\s*return;\s*\}\s*setPendingSubmitValues\(values\);\s*setIsCreateConfirmOpen\(true\);/s,
  );
  assert.match(
    screenSource,
    /\{shouldConfirmBeforeSubmit \? \(\s*<BasicModal[\s\S]*open=\{isCreateConfirmOpen\}[\s\S]*\) : null\}/,
  );
});

test('task create page variant uses the shared unsaved changes guard without touched-all or manual browser listeners', () => {
  assert.match(
    screenSource,
    /import\s*\{[^}]*useUnsavedChangesGuard[^}]*}\s*from\s*'@\/lib\/hooks\/use-unsaved-changes-guard';/,
  );
  assert.match(
    screenSource,
    /const hasUnsavedChanges = useCallback\(\(\) => isFormDirty, \[isFormDirty\]\);/,
  );
  assert.match(
    screenSource,
    /useUnsavedChangesGuard\(\{[\s\S]*popState:\s*\{\s*mode:\s*'cancelAction',\s*stateKey:\s*'projectTaskCreateGuard',\s*onLeave,\s*},[\s\S]*}\);/,
  );
  assert.match(
    screenSource,
    /<PageUnsavedChangesGuard[\s\S]*onLeave=\{actions\.onCancel\}/,
  );
  assert.doesNotMatch(screenSource, /form\.isFieldsTouched\(true\)/);
  assert.doesNotMatch(screenSource, /window\.addEventListener\('beforeunload'/);
  assert.doesNotMatch(screenSource, /window\.addEventListener\('popstate'/);
});

test('task create re-enables the leave guard when a cancel action finishes without leaving the page', () => {
  assert.match(
    screenSource,
    /window\.setTimeout\(\(\) => \{\s*if \(window\.location\.href === currentUrl\) \{\s*allowNavigationRef\.current = false;\s*}\s*}, 0\);/,
  );
});

test('task create right-side form section keeps the same vertical rhythm as the left side', () => {
  assert.match(
    screenSource,
    /<div className=\{styles\.formSection\}>\s*\{assigneeField\}\s*\{priorityField\}\s*<\/div>/,
  );
  assert.doesNotMatch(
    screenSource,
    /\$\{styles\.formSection\}\s*\$\{styles\.formSectionSpacious\}/,
  );
  assert.doesNotMatch(screenCss, /\.formSectionSpacious\s*\{/);
});
