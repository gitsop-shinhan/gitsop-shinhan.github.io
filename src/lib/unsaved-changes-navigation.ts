export const UNSAVED_CHANGES_NAVIGATION_CLASSNAME = 'unsaved-changes-navigation';
export const UNSAVED_CHANGES_NAVIGATION_ATTRIBUTE = 'data-unsaved-changes-navigation';
export const UNSAVED_CHANGES_NAVIGATION_SELECTOR = `[${UNSAVED_CHANGES_NAVIGATION_ATTRIBUTE}="true"], .${UNSAVED_CHANGES_NAVIGATION_CLASSNAME}`;

export const unsavedChangesNavigationProps = {
  [UNSAVED_CHANGES_NAVIGATION_ATTRIBUTE]: 'true',
} as const;
