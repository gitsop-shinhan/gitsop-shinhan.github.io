import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/mr-detail-screen/tabs/changes-tab.tsx',
  ),
  'utf8',
);
const componentSource = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/mr-detail-screen/tabs/changes-comment-thread.tsx',
  ),
  'utf8',
);
const cssSource = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/mr-detail-screen/tabs/changes-comment-thread.module.css',
  ),
  'utf8',
);

test('renders changes comments through a dedicated figma-aligned comment panel', () => {
  assert.doesNotMatch(
    source,
    /import ReviewThreadList from '@\/components\/common\/reviews\/review-thread-list';/,
  );
  assert.match(
    source,
    /import ChangesCommentThread from '\.\/changes-comment-thread';/,
  );
  assert.match(source, /buildCommentThreads\(preview, lineComments\)/);
  assert.match(source, /buildCommentThreads\(preview, fileLevelComments\)/);
  assert.match(source, /comment\.threadId \?\? toSyntheticCommentId/);
  assert.match(source, /parentId: comment\.parentId \?\? 0/);
  assert.doesNotMatch(
    componentSource,
    /review-thread-list\/review-thread-list\.module\.css/,
  );
});

test('aligns changes comments to the figma inline comment structure', () => {
  assert.match(componentSource, /const getAuthorDisplayName =/);
  assert.match(componentSource, /replace\(\/\^\(Reviewer\|QA\)\\s\+\/i, ''\)/);
  assert.match(componentSource, /usePathname/);
  assert.match(componentSource, /useSearchParams/);
  assert.match(componentSource, /import \{ MR_DETAIL_TAB_QUERY_KEY \} from '@\/lib\/merge-requests\/mr-detail-tab';/);
  assert.match(componentSource, /className=\{styles\.thread\}/);
  assert.match(componentSource, /className=\{styles\.cardShell\}/);
  assert.match(componentSource, /className=\{styles\.avatarColumn\}/);
  assert.match(componentSource, /className=\{styles\.commentCard\}/);
  assert.match(componentSource, /className=\{styles\.commentHeader\}/);
  assert.match(componentSource, /className=\{styles\.commentBodySection\}/);
  assert.match(componentSource, /className=\{styles\.commentFooter\}/);
  assert.match(componentSource, /styles\.composerShell/);
  assert.match(componentSource, /isStandaloneComposer/);
  assert.match(componentSource, /size=\{24\}/);
  assert.match(componentSource, /width:\s*'100%'/);
  assert.doesNotMatch(componentSource, /min\(100%, 760px\)/);
  assert.match(componentSource, /nextSearchParams\.set\(MR_DETAIL_TAB_QUERY_KEY, 'overview'\)/);
  assert.match(componentSource, /t\.rich\('inlineCommentSummary',[\s\S]*?id: mrIdLabel/);
  for (const locale of ['en', 'ko']) {
    const messages = JSON.parse(readFileSync(join(process.cwd(), 'messages', locale + '.json'), 'utf8'));
    assert.match(messages.mr.inlineCommentSummary, /<request>!\{id\}<\/request>/);
  }
  assert.match(cssSource, /padding:\s*12px 16px 16px;/);
  assert.match(cssSource, /\.composerShell::before/);
  assert.match(
    readFileSync(
      join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/tabs/changes-tab.module.css'),
      'utf8',
    ),
    /border-top:\s*1px solid var\(--mr-changes-border-secondary\);[\s\S]*border-bottom:\s*1px solid var\(--mr-changes-border-secondary\);/,
  );
  assert.match(
    readFileSync(
      join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/tabs/changes-tab.module.css'),
      'utf8',
    ),
    /\.inlineWidgetStack\s*\{[\s\S]*margin:\s*0;[\s\S]*padding:\s*16px;[\s\S]*width:\s*100%;[\s\S]*gap:\s*12px;/,
  );
  assert.match(cssSource, /\.composerShell\s*\{[\s\S]*margin-top:\s*0;/);
  assert.match(cssSource, /\.footerComposer\s*\{[\s\S]*margin-top:\s*12px;/);
  assert.match(componentSource, /padding:\s*isStandaloneComposer\s*\?\s*'0'\s*:\s*'16px 16px 16px 56px'/);
  assert.match(componentSource, /left:\s*14,/);
  assert.match(componentSource, /const hasReplyChain = replies\.length > 0/);
  assert.match(componentSource, /connectorAbove\?: boolean/);
  assert.match(componentSource, /connectorBelow\?: boolean/);
  assert.match(componentSource, /const gutterLineTop = connectorAbove \? -12 : hasReplyChain \? 0 : 28/);
  assert.match(componentSource, /const gutterLineBottom = connectorBelow \? -12 : 0/);
  assert.match(componentSource, /top:\s*gutterLineTop,/);
  assert.match(componentSource, /bottom:\s*gutterLineBottom,/);
});

test('mounts an active line composer onto the existing thread instead of duplicating the thread UI', () => {
  assert.match(source, /const activeThreadIdForComposer = activeThread\?\.id \?\? null;/);
  assert.match(
    source,
    /thread\.id === activeThreadIdForComposer[\s\S]*composer=\{\{/,
  );
  assert.match(
    source,
    /if \(!activeThreadData\) \{[\s\S]*existing\.push\(/,
  );
  assert.match(source, /composerOnly/);
  assert.match(componentSource, /className=\{styles\.footerComposer\}/);
  assert.match(source, /connectorAbove=\{index > 0\}/);
  assert.match(source, /connectorBelow=\{index < threads\.length - 1\}/);
  assert.doesNotMatch(
    readFileSync(
      join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/tabs/changes-tab.module.css'),
      'utf8',
    ),
    /margin-left:\s*calc\(-100%\s*-\s*1px\);/,
  );
  assert.match(source, /parentId:\s*activeLineComposer\.mode === 'reply' \? activeLineComposer\.parentId : undefined/);
});

test('reply rows do not expose another reply action', () => {
  assert.match(componentSource, /const renderReplyItem = \(/);
  assert.doesNotMatch(
    componentSource,
    /className=\{styles\.replyActions\}/,
  );
});
