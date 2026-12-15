import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const mrDetailScreenSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/index.tsx'),
  'utf8',
);

const organizationMergeRequestsPageContentSource = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/merge-requests/_components/OrganizationMergeRequestsPageContent.tsx'),
  'utf8',
);

const koMessages = JSON.parse(
  readFileSync(join(process.cwd(), 'messages/ko.json'), 'utf8'),
) as {
  mr: {
    detail: {
      notifySuccess: string;
      notifyFailed: string;
    };
  };
};

test('MR notify actions surface success and failure as popup toasts', () => {
  assert.match(
    mrDetailScreenSource,
    /await actions\.onNotifyApprovalRequest\(\);[\s\S]*message\.success\(t\('detail\.notifySuccess'\)\);/,
  );
  assert.match(
    mrDetailScreenSource,
    /catch \{[\s\S]*message\.error\(t\('detail\.notifyFailed'\)\);/,
  );
  assert.match(
    organizationMergeRequestsPageContentSource,
    /await notifyMyMR\(id\);[\s\S]*message\.success\(tMR\('detail\.notifySuccess'\)\);/,
  );
  assert.match(
    organizationMergeRequestsPageContentSource,
    /catch \{[\s\S]*message\.error\(tMR\('detail\.notifyFailed'\)\);/,
  );
});

test('MR notify toast copy matches the requested Korean wording', () => {
  assert.equal(
    koMessages.mr.detail.notifySuccess,
    '알림이 전송되었습니다.',
  );
  assert.equal(
    koMessages.mr.detail.notifyFailed,
    '알림이 전송되지 않았습니다.',
  );
});
