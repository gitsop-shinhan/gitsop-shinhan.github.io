export interface MergeRequestPluginEntryLike {
  use?: boolean | null;
  data?: unknown;
}

export type MergeRequestPluginsInfoLike =
  | Record<string, MergeRequestPluginEntryLike | boolean | null | undefined>
  | null
  | undefined;

export const RINO_SEC_PLUGIN_KEY = 'rinoSec' as const;

export function isRinoSecEnabled(pluginsInfo?: MergeRequestPluginsInfoLike) {
  const pluginEntry = pluginsInfo?.[RINO_SEC_PLUGIN_KEY];

  if (pluginEntry == null) {
    return false;
  }

  if (typeof pluginEntry === 'boolean') {
    return pluginEntry;
  }

  if (typeof pluginEntry === 'object' && !Array.isArray(pluginEntry)) {
    return pluginEntry.use === true;
  }

  return false;
}
