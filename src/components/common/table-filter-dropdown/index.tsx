'use client';

import type { CSSProperties, Key } from 'react';
import { useMemo } from 'react';
import { Button, Checkbox, theme } from 'antd';
import type { FilterDropdownProps } from 'antd/es/table/interface';
import { ShiIconListFilter } from '@/components/common/icons';
import styles from './index.module.css';

export type TableFilterDropdownOption = {
  value: string;
  label: string;
};

type ExtendedAliasToken = ReturnType<typeof theme.useToken>['token'] & {
  boxShadowSecondary?: string;
  colorBorderSecondary?: string;
  colorIcon?: string;
  controlItemBgActive?: string;
  controlItemBgHover?: string;
};

type TableFilterDropdownCssVars = CSSProperties & Record<
  | '--table-filter-dropdown-width'
  | '--table-filter-dropdown-max-height'
  | '--table-filter-dropdown-item-height'
  | '--table-filter-dropdown-button-height'
  | '--table-filter-dropdown-border-radius'
  | '--table-filter-dropdown-item-radius'
  | '--table-filter-dropdown-padding-inline'
  | '--table-filter-dropdown-padding-inline-sm'
  | '--table-filter-dropdown-padding-block-sm'
  | '--table-filter-dropdown-gap'
  | '--table-filter-dropdown-list-padding'
  | '--table-filter-dropdown-font-size'
  | '--table-filter-dropdown-line-height'
  | '--table-filter-dropdown-bg'
  | '--table-filter-dropdown-footer-bg'
  | '--table-filter-dropdown-hover-bg'
  | '--table-filter-dropdown-active-bg'
  | '--table-filter-dropdown-border-color'
  | '--table-filter-dropdown-shadow'
  | '--table-filter-dropdown-text-color'
  | '--table-filter-dropdown-disabled-text-color'
  | '--table-filter-dropdown-icon-color'
  | '--table-filter-dropdown-icon-active-color'
  | '--table-filter-dropdown-icon-size',
  string
>;

export type TableMultiFilterDropdownProps = Pick<
  FilterDropdownProps,
  'confirm' | 'selectedKeys' | 'setSelectedKeys'
> & {
  doneLabel: string;
  dropdownWidth?: number;
  maxVisibleOptions?: number;
  options: TableFilterDropdownOption[];
  resetLabel: string;
};

export type TableMultiFilterDropdownRendererParams = Omit<
  TableMultiFilterDropdownProps,
  'confirm' | 'selectedKeys' | 'setSelectedKeys'
>;

const DEFAULT_DROPDOWN_WIDTH = 248;
const DEFAULT_MAX_VISIBLE_OPTIONS = 10;

const toSelectedValueSet = (selectedKeys: Key[]) => new Set(selectedKeys.map(String));

function TableFilterIcon({ filtered }: { filtered: boolean }) {
  const { token } = theme.useToken();
  const extendedToken = token as ExtendedAliasToken;

  return (
    <ShiIconListFilter
      style={{
        color: filtered
          ? token.colorPrimary
          : (extendedToken.colorIcon ?? token.colorTextDescription),
        fontSize: token.fontSizeSM,
      }}
    />
  );
}

export function TableMultiFilterDropdown({
  confirm,
  doneLabel,
  dropdownWidth = DEFAULT_DROPDOWN_WIDTH,
  maxVisibleOptions = DEFAULT_MAX_VISIBLE_OPTIONS,
  options,
  resetLabel,
  selectedKeys,
  setSelectedKeys,
}: TableMultiFilterDropdownProps) {
  const { token } = theme.useToken();
  const extendedToken = token as ExtendedAliasToken;

  const selectedValueSet = useMemo(
    () => toSelectedValueSet(selectedKeys),
    [selectedKeys],
  );

  const hasSelection = selectedValueSet.size > 0;

  const style = useMemo<TableFilterDropdownCssVars>(() => ({
    '--table-filter-dropdown-width': `${dropdownWidth}px`,
    '--table-filter-dropdown-max-height': `${Math.max(1, maxVisibleOptions) * token.controlHeight}px`,
    '--table-filter-dropdown-item-height': `${token.controlHeight}px`,
    '--table-filter-dropdown-button-height': `${token.controlHeightSM}px`,
    '--table-filter-dropdown-border-radius': `${token.borderRadius}px`,
    '--table-filter-dropdown-item-radius': `${token.borderRadiusSM}px`,
    '--table-filter-dropdown-padding-inline': `${token.paddingSM}px`,
    '--table-filter-dropdown-padding-inline-sm': `${token.paddingXS}px`,
    '--table-filter-dropdown-padding-block-sm': `${token.paddingXXS}px`,
    '--table-filter-dropdown-gap': `${token.marginXS}px`,
    '--table-filter-dropdown-list-padding': `${token.paddingXS}px`,
    '--table-filter-dropdown-font-size': `${token.fontSize}px`,
    '--table-filter-dropdown-line-height': `${token.fontSize * token.lineHeight}px`,
    '--table-filter-dropdown-bg': token.colorBgContainer,
    '--table-filter-dropdown-footer-bg': token.colorFillAlter,
    '--table-filter-dropdown-hover-bg':
      extendedToken.controlItemBgHover ?? 'var(--color-bg-hover)',
    '--table-filter-dropdown-active-bg':
      extendedToken.controlItemBgActive ?? 'var(--color-primary-bg)',
    '--table-filter-dropdown-border-color':
      extendedToken.colorBorderSecondary ?? token.colorBorder,
    '--table-filter-dropdown-shadow':
      extendedToken.boxShadowSecondary ?? 'var(--shadow-dropdown)',
    '--table-filter-dropdown-text-color': token.colorText,
    '--table-filter-dropdown-disabled-text-color': token.colorTextDisabled,
    '--table-filter-dropdown-icon-color':
      extendedToken.colorIcon ?? token.colorTextDescription,
    '--table-filter-dropdown-icon-active-color': token.colorPrimary,
    '--table-filter-dropdown-icon-size': `${token.fontSizeSM}px`,
  }), [dropdownWidth, extendedToken, maxVisibleOptions, token]);

  const toggleSelection = (value: string) => {
    const nextSelectedValueSet = new Set(selectedValueSet);

    if (nextSelectedValueSet.has(value)) {
      nextSelectedValueSet.delete(value);
    } else {
      nextSelectedValueSet.add(value);
    }

    setSelectedKeys([...nextSelectedValueSet]);
  };

  const handleReset = () => {
    if (!hasSelection) {
      return;
    }

    setSelectedKeys([]);
  };

  return (
    <div className={styles.dropdown} style={style}>
      <div className={styles.optionList}>
        {options.map((option) => {
          const isSelected = selectedValueSet.has(option.value);

          return (
            <label
              key={option.value}
              className={styles.optionItem}
              data-selected={isSelected}
            >
              <Checkbox
                checked={isSelected}
                onChange={() => {
                  toggleSelection(option.value);
                }}
              />
              <span className={styles.optionLabel}>{option.label}</span>
            </label>
          );
        })}
      </div>
      <div className={styles.footer}>
        <Button
          type='text'
          size='small'
          disabled={!hasSelection}
          className={styles.footerButton}
          onClick={handleReset}
        >
          {resetLabel}
        </Button>
        <Button
          type='primary'
          size='small'
          className={styles.footerButton}
          onClick={() => {
            confirm();
          }}
        >
          {doneLabel}
        </Button>
      </div>
    </div>
  );
}

export const createTableMultiFilterDropdown = ({
  doneLabel,
  dropdownWidth,
  maxVisibleOptions,
  options,
  resetLabel,
}: TableMultiFilterDropdownRendererParams) => {
  function TableMultiFilterDropdownRenderer(props: FilterDropdownProps) {
    return (
      <TableMultiFilterDropdown
        doneLabel={doneLabel}
        dropdownWidth={dropdownWidth}
        maxVisibleOptions={maxVisibleOptions}
        options={options}
        resetLabel={resetLabel}
        {...props}
      />
    );
  }

  return TableMultiFilterDropdownRenderer;
};

export const renderTableFilterIcon = (filtered: boolean) => (
  <TableFilterIcon filtered={filtered} />
);
