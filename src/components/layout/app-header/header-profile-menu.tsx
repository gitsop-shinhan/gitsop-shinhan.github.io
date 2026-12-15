'use client';

import type { ReactNode } from 'react';
import { Button, Radio, Select } from 'antd';
import {
  DownOutlined,
  GlobalOutlined,
  MoonOutlined,
  SunOutlined,
} from '@/components/common/icons';
import type { AppThemeMode } from '@/lib/theme/themeOverride';
import { unsavedChangesNavigationProps } from '@/lib/unsaved-changes-navigation';
import styles from './header-profile-menu.module.css';

type LocaleOption = {
  value: string;
  label: string;
};

type HeaderProfileMenuLabels = {
  themeSectionTitle: string;
  themeModeAriaLabel: string;
  themeLightLabel: string;
  themeDarkLabel: string;
  themeSystemLabel: string;
  languageSectionTitle: string;
  languageSelectAriaLabel: string;
  languageSelectPlaceholder: string;
  logoutLabel: string;
};

interface HeaderProfileMenuProps {
  themeMode: AppThemeMode;
  locale: string;
  localeOptions: LocaleOption[];
  labels: HeaderProfileMenuLabels;
  onThemeModeChange: (mode: AppThemeMode) => void;
  onLocaleChange: (locale: string) => void;
  onLogoutClick: () => void;
  disabled?: boolean;
}

const THEME_BUTTONS: Array<{
  value: AppThemeMode;
  icon?: ReactNode;
  labelKey: keyof Pick<
    HeaderProfileMenuLabels,
    'themeLightLabel' | 'themeDarkLabel' | 'themeSystemLabel'
  >;
}> = [
  {
    value: 'light',
    icon: <SunOutlined className={styles.themeModeIcon} />,
    labelKey: 'themeLightLabel',
  },
  {
    value: 'dark',
    icon: <MoonOutlined className={styles.themeModeIcon} />,
    labelKey: 'themeDarkLabel',
  },
  {
    value: 'system',
    labelKey: 'themeSystemLabel',
  },
];

export default function HeaderProfileMenu({
  themeMode,
  locale,
  localeOptions,
  labels,
  onThemeModeChange,
  onLocaleChange,
  onLogoutClick,
  disabled = false,
}: HeaderProfileMenuProps) {
  const selectedLocale = localeOptions.some((option) => option.value === locale)
    ? locale
    : undefined;

  return (
    <div
      className={`${styles.menu} ${disabled ? styles.disabled : ''}`}
      onMouseDown={(event) => event.stopPropagation()}
      onClick={(event) => event.stopPropagation()}
    >
      <div className={styles.section}>
        <p className={styles.sectionTitle}>{labels.themeSectionTitle}</p>
        <Radio.Group
          block
          value={themeMode}
          optionType="button"
          buttonStyle="solid"
          className={styles.themeModeGroup}
          aria-label={labels.themeModeAriaLabel}
          disabled={disabled}
          onChange={(event) => onThemeModeChange(event.target.value as AppThemeMode)}
        >
          {THEME_BUTTONS.map(({ value, icon, labelKey }) => {
            return (
              <Radio.Button
                key={value}
                value={value}
                className={styles.themeModeButton}
              >
                <span className={styles.themeModeContent}>
                  {icon}
                  <span>{labels[labelKey]}</span>
                </span>
              </Radio.Button>
            );
          })}
        </Radio.Group>
      </div>

      <div className={styles.section}>
        <p className={styles.sectionTitle}>{labels.languageSectionTitle}</p>
        <Select
          value={selectedLocale}
          options={localeOptions}
          onChange={onLocaleChange}
          className={styles.localeSelect}
          classNames={{ popup: { root: styles.localeSelectPopup } }}
          aria-label={labels.languageSelectAriaLabel}
          placeholder={labels.languageSelectPlaceholder}
          disabled={disabled || localeOptions.length === 0}
          prefix={<GlobalOutlined />}
          suffixIcon={<DownOutlined />}
          popupMatchSelectWidth
          getPopupContainer={(triggerNode) => triggerNode.parentElement ?? document.body}
        />
      </div>

      <Button
        color="default"
        variant="filled"
        block
        {...unsavedChangesNavigationProps}
        className={styles.logoutButton}
        onClick={onLogoutClick}
        disabled={disabled}
      >
        {labels.logoutLabel}
      </Button>
    </div>
  );
}
