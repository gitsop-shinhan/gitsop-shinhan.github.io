/**
 * Temporary QA flag for the Windows Chrome search-input regression.
 *
 * Real-app verification flow:
 * 1. Open the groups page with `?searchExperiment=baseline`.
 * 2. Compare `baseline`, `layout-fix`, `ime-fix`, and `both-fix`.
 * 3. Test both the header search and the groups search with `yuy`, `유유`,
 *    Backspace during composition, Enter during composition, and Chrome zoom 100% / 125%.
 *
 * TODO(debug-search-experiment): remove this flag set after Windows IME QA is complete.
 */
export const SEARCH_EXPERIMENT_QUERY_KEY = 'searchExperiment';

export const SEARCH_EXPERIMENT_MODES = [
  'baseline',
  'layout-fix',
  'ime-fix',
  'both-fix',
] as const;

export type SearchExperimentMode = (typeof SEARCH_EXPERIMENT_MODES)[number];

export const SEARCH_EXPERIMENT_OPTIONS: Array<{
  value: SearchExperimentMode;
  label: string;
}> = [
  { value: 'baseline', label: '기본' },
  { value: 'layout-fix', label: '레이아웃' },
  { value: 'ime-fix', label: 'IME' },
  { value: 'both-fix', label: '둘 다' },
];

const SEARCH_EXPERIMENT_MODE_SET = new Set<SearchExperimentMode>(SEARCH_EXPERIMENT_MODES);

export const resolveSearchExperimentMode = (
  value: string | null | undefined,
): SearchExperimentMode | null => {
  if (value == null) {
    return null;
  }

  return SEARCH_EXPERIMENT_MODE_SET.has(value as SearchExperimentMode)
    ? value as SearchExperimentMode
    : 'baseline';
};

export const getSearchExperimentFlags = (mode: SearchExperimentMode | null | undefined) => ({
  enableLayoutFix: mode === 'layout-fix' || mode === 'both-fix',
  enableImeFix: mode === 'ime-fix' || mode === 'both-fix',
});
