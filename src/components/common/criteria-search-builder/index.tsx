'use client';

import { SearchOutlined } from '@/components/common/icons';
import dayjs, { type Dayjs } from 'dayjs';
import {
  Button,
  Calendar,
  Empty,
  Input,
  Popover,
  Tag,
  type InputRef,
} from 'antd';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import lightFigmaTokens from '@/lib/theme/figmaTokens.json';
import darkFigmaTokens from '@/lib/theme/figmaTokens.dark.json';
import { useThemeOverride } from '@/lib/providers/theme-override-provider';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import styles from './criteria-search-builder.module.css';

type PanelType = 'field-menu' | 'text-value' | 'date-value' | null;
type PanelPlacement = 'bottom' | 'top';

export type CriteriaSearchFieldType = 'text' | 'date';
export type CriteriaSearchCriteria<Field extends string> = Partial<Record<Field, string>>;

export interface CriteriaSearchTextField<Field extends string> {
  key: Field;
  label: string;
  type: 'text';
  suggestions?: string[];
}

export interface CriteriaSearchDateField<Field extends string> {
  key: Field;
  label: string;
  type: 'date';
}

export type CriteriaSearchField<Field extends string> =
  | CriteriaSearchTextField<Field>
  | CriteriaSearchDateField<Field>;

export interface CriteriaSearchBuilderProps<Field extends string> {
  scope?: { label: string; onClear: () => void };
  className?: string;
  placeholder: string;
  criteria: CriteriaSearchCriteria<Field>;
  fields: CriteriaSearchField<Field>[];
  searchAriaLabel: string;
  emptyMessage: string;
  onSubmit: (criteria: CriteriaSearchCriteria<Field>) => Promise<void> | void;
  dateFieldOrder?: Field[];
}

type CriteriaSearchBuilderThemeTokens = {
  Input: {
    activeBorderColor: string;
    borderRadius: number;
    colorBgContainer: string;
    colorBorder: string;
    colorText: string;
    colorTextPlaceholder: string;
    controlHeight: number;
    controlOutline: string;
    hoverBorderColor: string;
    paddingInline: number;
  };
  Button: {
    defaultActiveBg: string;
    defaultActiveBorderColor: string;
    defaultActiveColor: string;
    defaultBg: string;
    defaultBorderColor: string;
    defaultColor: string;
    defaultHoverBg: string;
    defaultHoverBorderColor: string;
    defaultHoverColor: string;
    paddingInline: number;
  };
};

type CriteriaSearchBuilderStyleVars = CSSProperties & Record<
  | '--criteria-search-bg'
  | '--criteria-search-border'
  | '--criteria-search-border-hover'
  | '--criteria-search-border-active'
  | '--criteria-search-focus-shadow'
  | '--criteria-search-text'
  | '--criteria-search-placeholder'
  | '--criteria-search-button-bg'
  | '--criteria-search-button-border'
  | '--criteria-search-button-color'
  | '--criteria-search-button-hover-bg'
  | '--criteria-search-button-hover-border'
  | '--criteria-search-button-hover-color'
  | '--criteria-search-button-active-bg'
  | '--criteria-search-button-active-border'
  | '--criteria-search-button-active-color'
  | '--criteria-search-radius'
  | '--criteria-search-control-height'
  | '--criteria-search-padding-inline',
  string
>;

const getCriteriaSearchThemeTokens = (resolvedThemeMode: 'light' | 'dark'): CriteriaSearchBuilderThemeTokens => {
  return (
    resolvedThemeMode === 'dark'
      ? darkFigmaTokens
      : lightFigmaTokens
  ).components as CriteriaSearchBuilderThemeTokens;
};

const parseIsoDate = (value: string | undefined) => {
  if (!value) {
    return undefined;
  }

  const [year, month, day] = value.split('-').map(Number);
  if (!year || !month || !day) {
    return undefined;
  }

  return new Date(year, month - 1, day);
};

const isBeforeIsoDate = (left: string, right: string) => left < right;
const isAfterIsoDate = (left: string, right: string) => left > right;

const getInitialViewMonth = <Field extends string>(
  criteria: CriteriaSearchCriteria<Field>,
  field: Field,
) => {
  const sourceDate = parseIsoDate(criteria[field]);
  return dayjs(sourceDate ?? new Date()).startOf('month');
};

export default function CriteriaSearchBuilder<Field extends string>({
  scope,
  className,
  placeholder,
  criteria,
  fields,
  searchAriaLabel,
  emptyMessage,
  onSubmit,
  dateFieldOrder,
}: CriteriaSearchBuilderProps<Field>) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<InputRef | null>(null);
  const { resolvedThemeMode } = useThemeOverride();

  const [draftCriteria, setDraftCriteria] = useState<CriteriaSearchCriteria<Field>>(criteria);
  const [panelType, setPanelType] = useState<PanelType>(null);
  const [panelPlacement, setPanelPlacement] = useState<PanelPlacement>('bottom');
  const [pendingTextField, setPendingTextField] = useState<Field | null>(null);
  const [pendingTextValue, setPendingTextValue] = useState('');
  const [pendingDateField, setPendingDateField] = useState<Field | null>(null);
  const [viewMonth, setViewMonth] = useState<Dayjs>(() => dayjs().startOf('month'));

  const fieldConfigMap = useMemo(() => {
    return new Map<Field, CriteriaSearchField<Field>>(
      fields.map((field) => [field.key, field]),
    );
  }, [fields]);

  const dateFieldSequence = useMemo(() => {
    if (dateFieldOrder && dateFieldOrder.length > 0) {
      return dateFieldOrder;
    }

    return fields
      .filter((field): field is CriteriaSearchDateField<Field> => field.type === 'date')
      .map((field) => field.key);
  }, [dateFieldOrder, fields]);

  const updatePanelPlacement = useCallback((nextPanelType: PanelType) => {
    const rect = wrapperRef.current?.getBoundingClientRect();
    if (!rect || !nextPanelType || typeof window === 'undefined') {
      setPanelPlacement('bottom');
      return;
    }

    const estimatedHeight = nextPanelType === 'date-value' ? 360 : 248;
    const availableBelow = window.innerHeight - rect.bottom;
    const availableAbove = rect.top;
    setPanelPlacement(
      availableBelow < estimatedHeight && availableAbove > availableBelow
        ? 'top'
        : 'bottom',
    );
  }, []);

  const clearTransientState = useCallback(() => {
    setPanelType(null);
    setPendingTextField(null);
    setPendingTextValue('');
    setPendingDateField(null);
  }, []);

  useEffect(() => {
    setDraftCriteria(criteria);
    clearTransientState();
  }, [clearTransientState, criteria]);

  useEffect(() => {
    if (panelType !== 'text-value') {
      return;
    }

    inputRef.current?.focus({
      cursor: 'end',
    });
  }, [panelType]);

  useEffect(() => {
    if (!panelType) {
      return;
    }

    updatePanelPlacement(panelType);
  }, [panelType, updatePanelPlacement]);

  const availableFields = useMemo(() => {
    return fields.filter((field) => !draftCriteria[field.key]);
  }, [draftCriteria, fields]);

  const visibleSuggestionOptions = useMemo(() => {
    if (!pendingTextField) {
      return [];
    }

    const field = fieldConfigMap.get(pendingTextField);
    if (!field || field.type !== 'text') {
      return [];
    }

    const source = field.suggestions ?? [];
    const normalizedInput = pendingTextValue.trim().toLowerCase();
    const matched = normalizedInput
      ? source.filter((value) => value.toLowerCase().includes(normalizedInput))
      : source;

    return matched.slice(0, 10);
  }, [fieldConfigMap, pendingTextField, pendingTextValue]);

  const openFieldMenu = useCallback(() => {
    if (availableFields.length === 0) {
      return;
    }

    setPanelType('field-menu');
    setPendingTextField(null);
    setPendingTextValue('');
    setPendingDateField(null);
    updatePanelPlacement('field-menu');
  }, [availableFields.length, updatePanelPlacement]);

  const handleSelectField = useCallback((fieldKey: Field) => {
    const field = fieldConfigMap.get(fieldKey);
    if (!field || draftCriteria[fieldKey]) {
      return;
    }

    if (field.type === 'text') {
      setPanelType('text-value');
      setPendingTextField(fieldKey);
      setPendingTextValue(draftCriteria[fieldKey] ?? '');
      setPendingDateField(null);
      updatePanelPlacement('text-value');
      return;
    }

    setPanelType('date-value');
    setPendingDateField(fieldKey);
    setPendingTextField(null);
    setPendingTextValue('');
    setViewMonth(getInitialViewMonth(draftCriteria, fieldKey));
    updatePanelPlacement('date-value');
  }, [draftCriteria, fieldConfigMap, updatePanelPlacement]);

  const commitPendingTextCriteria = useCallback(() => {
    if (!pendingTextField) {
      return draftCriteria;
    }

    const normalizedValue = pendingTextValue.trim();
    const nextCriteria = { ...draftCriteria };

    if (normalizedValue) {
      nextCriteria[pendingTextField] = normalizedValue;
    } else {
      delete nextCriteria[pendingTextField];
    }

    return nextCriteria;
  }, [draftCriteria, pendingTextField, pendingTextValue]);

  const submitCriteria = useCallback(async () => {
    const nextCriteria = commitPendingTextCriteria();
    setDraftCriteria(nextCriteria);
    clearTransientState();
    await onSubmit(nextCriteria);
  }, [clearTransientState, commitPendingTextCriteria, onSubmit]);

  const handleSearchButtonClick = () => {
    const hasAnyCriteria = fields.some((field) => Boolean(draftCriteria[field.key]));

    if (!hasAnyCriteria && !pendingTextField && !pendingDateField) {
      openFieldMenu();
      return;
    }

    void submitCriteria();
  };

  const handleSuggestionSelect = (value: string) => {
    if (!pendingTextField) {
      return;
    }

    const nextCriteria = {
      ...draftCriteria,
      [pendingTextField]: value,
    };

    setDraftCriteria(nextCriteria);
    clearTransientState();
    void onSubmit(nextCriteria);
  };

  const removeCriteriaField = (fieldKey: Field) => {
    if (pendingTextField === fieldKey || pendingDateField === fieldKey) {
      clearTransientState();
      return;
    }

    const nextCriteria = { ...draftCriteria };
    delete nextCriteria[fieldKey];
    setDraftCriteria(nextCriteria);
    void onSubmit(nextCriteria);
  };

  const findNextDateField = useCallback((
    currentField: Field,
    nextCriteria: CriteriaSearchCriteria<Field>,
  ) => {
    const currentIndex = dateFieldSequence.indexOf(currentField);
    if (currentIndex < 0) {
      return null;
    }

    for (let index = currentIndex + 1; index < dateFieldSequence.length; index += 1) {
      const candidate = dateFieldSequence[index];
      if (!nextCriteria[candidate]) {
        return candidate;
      }
    }

    return null;
  }, [dateFieldSequence]);

  const handleDateSelect = (isoValue: string) => {
    if (!pendingDateField) {
      return;
    }

    const nextCriteria = {
      ...draftCriteria,
      [pendingDateField]: isoValue,
    };

    setDraftCriteria(nextCriteria);

    const nextDateField = findNextDateField(pendingDateField, nextCriteria);
    if (nextDateField) {
      setPanelType('date-value');
      setPendingDateField(nextDateField);
      setViewMonth(dayjs(parseIsoDate(isoValue) ?? new Date()).startOf('month'));
      updatePanelPlacement('date-value');
      return;
    }

    clearTransientState();
    void onSubmit(nextCriteria);
  };

  const dateBounds = useMemo(() => {
    if (!pendingDateField) {
      return {
        min: undefined,
        max: undefined,
      };
    }

    const currentIndex = dateFieldSequence.indexOf(pendingDateField);
    if (currentIndex < 0) {
      return {
        min: undefined,
        max: undefined,
      };
    }

    const previousField = dateFieldSequence[currentIndex - 1];
    const nextField = dateFieldSequence[currentIndex + 1];

    return {
      min: previousField ? draftCriteria[previousField] : undefined,
      max: nextField ? draftCriteria[nextField] : undefined,
    };
  }, [dateFieldSequence, draftCriteria, pendingDateField]);

  const isDateDisabled = useCallback((isoValue: string) => {
    if (dateBounds.min && isBeforeIsoDate(isoValue, dateBounds.min)) {
      return true;
    }

    if (dateBounds.max && isAfterIsoDate(isoValue, dateBounds.max)) {
      return true;
    }

    return false;
  }, [dateBounds.max, dateBounds.min]);

  const handleContainerClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('button')) {
      return;
    }

    if (panelType === 'text-value') {
      inputRef.current?.focus({
        cursor: 'end',
      });
      return;
    }

    openFieldMenu();
  };

  const calendarValue = useMemo(() => {
    if (!pendingDateField) {
      return viewMonth;
    }

    const selectedDate = parseIsoDate(draftCriteria[pendingDateField]);
    return dayjs(selectedDate ?? viewMonth.toDate());
  }, [draftCriteria, pendingDateField, viewMonth]);

  const panelContent = panelType ? (
    <div className={`${styles.panel} ${panelType === 'date-value' ? styles.panelCompact : ''}`}>
      {panelType === 'field-menu' ? (
        <div className={styles.fieldMenu}>
          {availableFields.map((field) => (
            <Button
              key={field.key}
              type="text"
              className={styles.menuItem}
              onClick={() => handleSelectField(field.key)}
            >
              {field.label}
            </Button>
          ))}
        </div>
      ) : null}

      {panelType === 'text-value' ? (
        <div className={styles.fieldMenu}>
          {visibleSuggestionOptions.length > 0 ? (
            visibleSuggestionOptions.map((option) => (
              <Button
                key={option}
                type="text"
                className={styles.menuItem}
                onClick={() => handleSuggestionSelect(option)}
              >
                {option}
              </Button>
            ))
          ) : (
            <div className={styles.emptyState}>
              <Empty
                image={(<RepositoryEmptyStateImage />)}
                description={emptyMessage}
              />
            </div>
          )}
        </div>
      ) : null}

      {panelType === 'date-value' && pendingDateField ? (
        <div className={styles.calendar}>
          <Calendar
            fullscreen={false}
            value={calendarValue}
            onSelect={(value) => handleDateSelect(value.format('YYYY-MM-DD'))}
            onPanelChange={(value) => setViewMonth(value.startOf('month'))}
            disabledDate={(value) => isDateDisabled(value.format('YYYY-MM-DD'))}
          />
        </div>
      ) : null}
    </div>
  ) : null;

  const themeTokens = useMemo(
    () => getCriteriaSearchThemeTokens(resolvedThemeMode),
    [resolvedThemeMode],
  );

  const styleVars = useMemo<CriteriaSearchBuilderStyleVars>(() => ({
    '--criteria-search-bg': themeTokens.Input.colorBgContainer,
    '--criteria-search-border': themeTokens.Input.colorBorder,
    '--criteria-search-border-hover': themeTokens.Input.hoverBorderColor,
    '--criteria-search-border-active': themeTokens.Input.activeBorderColor,
    '--criteria-search-focus-shadow': themeTokens.Input.controlOutline,
    '--criteria-search-text': themeTokens.Input.colorText,
    '--criteria-search-placeholder': themeTokens.Input.colorTextPlaceholder,
    '--criteria-search-button-bg': themeTokens.Button.defaultBg,
    '--criteria-search-button-border': themeTokens.Button.defaultBorderColor,
    '--criteria-search-button-color': themeTokens.Button.defaultColor,
    '--criteria-search-button-hover-bg': themeTokens.Button.defaultHoverBg,
    '--criteria-search-button-hover-border': themeTokens.Button.defaultHoverBorderColor,
    '--criteria-search-button-hover-color': themeTokens.Button.defaultHoverColor,
    '--criteria-search-button-active-bg': themeTokens.Button.defaultActiveBg,
    '--criteria-search-button-active-border': themeTokens.Button.defaultActiveBorderColor,
    '--criteria-search-button-active-color': themeTokens.Button.defaultActiveColor,
    '--criteria-search-radius': `${themeTokens.Input.borderRadius}px`,
    '--criteria-search-control-height': `${themeTokens.Input.controlHeight}px`,
    '--criteria-search-padding-inline': `${themeTokens.Input.paddingInline}px`,
  }), [themeTokens]);

  return (
    <Popover
      trigger="click"
      placement={panelPlacement === 'top' ? 'topLeft' : 'bottomLeft'}
      open={Boolean(panelType)}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          clearTransientState();
        }
      }}
      classNames={{ root: styles.panelOverlay }}
      content={panelContent}
    >
      <div ref={wrapperRef} className={className ? `${styles.root} ${className}` : styles.root} style={styleVars}>
        <div
          className={`${styles.control} ${panelType ? styles.controlActive : ''}`}
          onClick={handleContainerClick}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              if (panelType === 'text-value') {
                void submitCriteria();
              } else {
                openFieldMenu();
              }
            }
          }}
        >
          <div className={styles.content}>
            {scope ? (
              <Tag
                closable
                className={styles.criteriaTag}
                onClose={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  scope.onClear();
                }}
              >
                {scope.label}
              </Tag>
            ) : null}
            {fields.map((field) => {
              const value = draftCriteria[field.key];
              if (!value) {
                return null;
              }

              return (
                <Tag
                  key={field.key}
                  closable
                  className={styles.criteriaTag}
                  onClose={(event) => {
                    event.preventDefault();
                    removeCriteriaField(field.key);
                  }}
                >
                  {field.label}: {value}
                </Tag>
              );
            })}

            {pendingTextField ? (
              <div className={styles.pendingFieldWrap}>
                <Tag
                  closable
                  className={styles.criteriaTag}
                  onClose={(event) => {
                    event.preventDefault();
                    clearTransientState();
                  }}
                >
                  {fieldConfigMap.get(pendingTextField)?.label}
                </Tag>
                <Input
                  ref={inputRef}
                  value={pendingTextValue}
                  onChange={(event) => setPendingTextValue(event.target.value)}
                  className={styles.inlineInput}
                  variant="borderless"
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      void submitCriteria();
                    }
                  }}
                />
              </div>
            ) : null}

            {pendingDateField && !draftCriteria[pendingDateField] ? (
              <div className={styles.pendingFieldWrap}>
                <Tag
                  closable
                  className={styles.criteriaTag}
                  onClose={(event) => {
                    event.preventDefault();
                    clearTransientState();
                  }}
                >
                  {fieldConfigMap.get(pendingDateField)?.label}
                </Tag>
              </div>
            ) : null}

            {!scope && fields.every((field) => !draftCriteria[field.key]) && !pendingTextField && !pendingDateField ? (
              <span className={styles.placeholder}>{placeholder}</span>
            ) : null}
          </div>

          <Button
            type="text"
            className={styles.searchButton}
            aria-label={searchAriaLabel}
            icon={<SearchOutlined />}
            onClick={(event) => {
              event.stopPropagation();
              handleSearchButtonClick();
            }}
          />
        </div>
      </div>
    </Popover>
  );
}
