import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/common/repository-empty-state-image/index.tsx'),
  'utf8',
);

test('RepositoryEmptyStateImage switches between light and dark assets from the theme override context', () => {
  assert.match(
    source,
    /import \{ useThemeOverride \} from '@\/lib\/providers\/theme-override-provider';/,
  );
  assert.match(source, /const \{ resolvedThemeMode \} = useThemeOverride\(\);/);
  assert.match(
    source,
    /const imageSrc = resolvedThemeMode === 'dark'\s*\?\s*'\/assets\/images\/repository-empty-state-dark\.svg'\s*:\s*'\/assets\/images\/repository-empty-state\.svg';/,
  );
  assert.match(source, /<Image[\s\S]*?src=\{imageSrc\}/);
});
