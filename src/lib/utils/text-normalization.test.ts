import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildRepositoryName,
  isRepositoryNameOverMaxLength,
  isValidRepositoryName,
  isValidRepositoryProjectName,
  REPOSITORY_NAME_MAX_LENGTH,
} from './text-normalization.ts';

test('buildRepositoryName preserves the original segments and joins them with dashes', () => {
  const repositoryName = buildRepositoryName({
    rootGroup: 'Root Team',
    subGroup: 'API.V2',
    projectName: 'Repo + 😀_01',
  });

  assert.equal(repositoryName, 'Root Team-API.V2-Repo + 😀_01');
});

test('isValidRepositoryProjectName accepts uppercase, spaces, pluses, dots, dashes, underscores, and emoji', () => {
  assert.equal(isValidRepositoryProjectName('Repo Name.+-😀_01'), true);
});

test('isValidRepositoryProjectName rejects korean, invalid leading characters, and unsupported punctuation', () => {
  assert.equal(isValidRepositoryProjectName('저장소'), false);
  assert.equal(isValidRepositoryProjectName(' Repo'), false);
  assert.equal(isValidRepositoryProjectName('.repo'), false);
  assert.equal(isValidRepositoryProjectName('+repo'), false);
  assert.equal(isValidRepositoryProjectName('repo$name'), false);
});

test('isValidRepositoryName rejects final repository names longer than the GitLab limit', () => {
  const overMax = `A${'b'.repeat(REPOSITORY_NAME_MAX_LENGTH)}`;
  assert.equal(isValidRepositoryName(overMax), false);
});

test('isRepositoryNameOverMaxLength returns true only when repository name exceeds the limit', () => {
  const maxLengthName = 'A'.repeat(REPOSITORY_NAME_MAX_LENGTH);
  const overMaxName = `A${'b'.repeat(REPOSITORY_NAME_MAX_LENGTH)}`;

  assert.equal(isRepositoryNameOverMaxLength(maxLengthName), false);
  assert.equal(isRepositoryNameOverMaxLength(overMaxName), true);
});

test('isValidRepositoryName validates the final repository name after joining group prefixes', () => {
  const repositoryName = buildRepositoryName({
    rootGroup: 'ROOT',
    subGroup: 'SUB',
    projectName: 'A'.repeat(REPOSITORY_NAME_MAX_LENGTH),
  });

  assert.equal(isValidRepositoryName(repositoryName), false);
});
