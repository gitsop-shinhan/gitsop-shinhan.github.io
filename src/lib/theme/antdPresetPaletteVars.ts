import type { MappingAlgorithm } from 'antd/es/theme/interface';

const ANT_PRESET_COLORS = [
  'blue',
  'purple',
  'cyan',
  'green',
  'magenta',
  'pink',
  'red',
  'orange',
  'yellow',
  'volcano',
  'geekblue',
  'lime',
  'gold',
] as const;

const ANT_PRESET_STEPS = [
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
] as const;

export const buildAntPresetPaletteMapTokens = (
  tokenSource: Record<string, unknown>,
) => {
  const mapTokens: Record<string, string> = {};

  ANT_PRESET_COLORS.forEach((color) => {
    ANT_PRESET_STEPS.forEach((step) => {
      const tokenValue = tokenSource[`${color}.${step}`];

      if (typeof tokenValue !== 'string' || tokenValue.length === 0) {
        return;
      }

      mapTokens[`${color}${step}`] = tokenValue;
    });
  });

  return mapTokens;
};

export const createPresetPaletteAlgorithm = (
  baseAlgorithm: MappingAlgorithm,
  tokenSource: Record<string, unknown>,
): MappingAlgorithm => {
  const presetPaletteMapTokens = buildAntPresetPaletteMapTokens(tokenSource);

  return (seedToken, mapToken) => ({
    ...baseAlgorithm(seedToken, mapToken),
    ...presetPaletteMapTokens,
  });
};
