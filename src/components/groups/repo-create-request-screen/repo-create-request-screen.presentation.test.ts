import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { isRepoCreateProjectSettingsReady } from './repo-create-request-screen.presentation.ts';

const repoCreateScreenSource = readFileSync(
  join(
    process.cwd(),
    'src/components/groups/repo-create-request-screen/index.tsx',
  ),
  'utf8',
);

test('does not render a project settings switch on the repo create screen', () => {
  assert.doesNotMatch(repoCreateScreenSource, /getRepoCreateProjectSettingsToggleState/);
  assert.doesNotMatch(repoCreateScreenSource, /t\('section\.projectSettings'\)[\s\S]{0,220}<Switch/);
});

test('isRepoCreateProjectSettingsReady keeps language fields mandatory even on the create screen', () => {
  assert.equal(
    isRepoCreateProjectSettingsReady({
      values: {
        language: '',
        languageVersion: '21',
        framework: 'Spring Boot',
        etc: 'Gradle',
        deployEnv: 'container',
        repository: 'CIPRepo',
        deployCluster: 'nav',
      },
      pipelineEnabled: true,
    }),
    false,
  );

  assert.equal(
    isRepoCreateProjectSettingsReady({
      values: {
        language: 'Java',
        languageVersion: '21',
        framework: 'Spring Boot',
        etc: 'Gradle',
      },
      pipelineEnabled: false,
    }),
    true,
  );
});
