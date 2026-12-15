import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/common/back-button/index.tsx'),
  'utf8',
);

test('back button uses Ant Design button component tokens for visual defaults', () => {
  assert.match(source, /import \{ useThemeOverride \} from '@\/lib\/providers\/theme-override-provider';/);
  assert.match(source, /import lightFigmaTokens from '@\/lib\/theme\/figmaTokens\.json';/);
  assert.match(source, /import darkFigmaTokens from '@\/lib\/theme\/figmaTokens\.dark\.json';/);
  assert.match(source, /const \{ resolvedThemeMode \} = useThemeOverride\(\);/);
  assert.match(
    source,
    /const buttonComponentTokens: BackButtonComponentTokens = resolvedThemeMode === 'dark'/,
  );
  assert.match(source, /'--back-button-bg': buttonComponentTokens\.defaultBg \?\? token\.colorBgContainer,/);
  assert.match(source, /'--back-button-color': buttonComponentTokens\.defaultColor \?\? token\.colorText,/);
  assert.match(source, /'--back-button-border-color':[\s\S]*buttonComponentTokens\.defaultBorderColor/);
  assert.match(source, /'--back-button-bg-hover':[\s\S]*buttonComponentTokens\.defaultHoverBg/);
  assert.match(source, /'--back-button-bg-active':[\s\S]*buttonComponentTokens\.defaultActiveBg/);
  assert.match(source, /background: buttonComponentTokens\.defaultBg \?\? token\.colorBgContainer,/);
  assert.match(source, /color: buttonComponentTokens\.defaultColor \?\? token\.colorText,/);
});
