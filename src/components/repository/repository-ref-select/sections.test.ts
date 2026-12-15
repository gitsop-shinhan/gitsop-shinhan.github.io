import assert from 'node:assert/strict';
import test from 'node:test';
import type { RepositoryRefSelectData } from './types';
import type { Section } from './sections';

const { buildRepositoryRefSections } = await import(new URL('./sections.ts', import.meta.url).href);

const COMMIT_SHA = '7bcac511668d124075790482f82e31114794a2c2';

test('buildRepositoryRefSections appends a Commit section for commit snapshots', () => {
  const data: RepositoryRefSelectData = {
    selectedName: COMMIT_SHA,
    selectedType: 'commit',
    branchOptions: [
      { type: 'branch', name: 'main' },
    ],
    tagOptions: [
      { type: 'tag', name: 'v1.0.0', sha: COMMIT_SHA },
    ],
    commitOptions: [
      { type: 'commit', name: COMMIT_SHA },
    ],
  };

  const sections = buildRepositoryRefSections(data);

  assert.deepEqual(sections.map((section: Section) => section.label), ['Branch', 'Tag', 'Commit']);
  assert.equal(sections[2]?.options[0]?.label, COMMIT_SHA.slice(0, 8));
  assert.equal(sections[2]?.options[0]?.ref.name, COMMIT_SHA);
});

test('buildRepositoryRefSections omits the Commit section outside commit snapshots', () => {
  const data: RepositoryRefSelectData = {
    selectedName: 'main',
    selectedType: 'branch',
    branchOptions: [
      { type: 'branch', name: 'main' },
    ],
    tagOptions: [],
    commitOptions: [],
  };

  const sections = buildRepositoryRefSections(data);

  assert.deepEqual(sections.map((section: Section) => section.label), ['Branch']);
});

test('buildRepositoryRefSections prefers explicit labels for commit options when provided', () => {
  const data: RepositoryRefSelectData = {
    selectedName: COMMIT_SHA,
    selectedType: 'commit',
    branchOptions: [],
    tagOptions: [],
    commitOptions: [
      { type: 'commit', name: COMMIT_SHA, label: '로그인 리다이렉트 수정' },
    ],
  };

  const sections = buildRepositoryRefSections(data);

  assert.equal(sections[0]?.label, 'Commit');
  assert.equal(sections[0]?.options[0]?.label, '로그인 리다이렉트 수정');
});
