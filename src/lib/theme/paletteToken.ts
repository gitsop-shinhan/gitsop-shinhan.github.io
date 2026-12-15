import lightFigmaTokens from './figmaTokens.json';
import darkFigmaTokens from './figmaTokens.dark.json';

type FigmaPaletteTheme = {
  token: Record<string, unknown>;
};

export const getPaletteTokenValue = (tokenName: string, isDarkTheme: boolean) => {
  const source = (isDarkTheme ? darkFigmaTokens : lightFigmaTokens) as FigmaPaletteTheme;
  return String(source.token[tokenName] ?? '');
};
