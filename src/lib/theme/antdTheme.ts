import { theme as antdThemeConfig } from 'antd';
import type { ThemeConfig } from 'antd/es/config-provider/context';
import { createPresetPaletteAlgorithm } from './antdPresetPaletteVars';
import lightFigmaTokens from './figmaTokens.json';
import darkFigmaTokens from './figmaTokens.dark.json';

type FigmaTokenTheme = {
  token: Record<string, unknown>;
  components: Record<string, unknown>;
};

// token에서 dot-notation 팔레트 키(blue.1 등)를 제거하여
// Ant Design AliasToken 호환 키만 남긴다.
const toAntdTheme = (figmaTheme: FigmaTokenTheme): ThemeConfig => {
  const token = {
    ...Object.fromEntries(
      Object.entries(figmaTheme.token).filter(([key]) => !key.includes('.')),
    ),
    fontFamilyCode: 'var(--font-family-code-stack)',
  };

  return {
    token,
    // Figma 자동 생성 값에 간헐적 타입 불일치가 있어 타입 단언 유지
    components: figmaTheme.components as unknown as ThemeConfig['components'],
    cssVar: { key: 'gitsop' },
  };
};

export const antdLightTheme = toAntdTheme(lightFigmaTokens as FigmaTokenTheme);
export const antdDarkTheme = toAntdTheme(darkFigmaTokens as FigmaTokenTheme);
export const antdLightAlgorithm = createPresetPaletteAlgorithm(
  antdThemeConfig.defaultAlgorithm,
  lightFigmaTokens.token,
);
export const antdDarkAlgorithm = createPresetPaletteAlgorithm(
  antdThemeConfig.darkAlgorithm,
  darkFigmaTokens.token,
);

// 기존 import 경로 호환용 alias
export const antdTheme = antdLightTheme;
