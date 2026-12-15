'use client';

import { Select, Spin, Tag } from 'antd';
import type { SelectProps } from 'antd';
import type { CSSProperties, ReactNode } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type Id = string | number;

type OptionType<T> = {
  value: Id;
  label: ReactNode;
  disabled?: boolean;
  data?: T;
};

export type AsyncSearchSelectProps<T> = {
  /** 현재 선택된 ID 목록 (source of truth). */
  selectedIds: Array<Id>;
  /** 서버 검색 함수. `filterOption=false` 고정. */
  loadOptions: (query: string) => Promise<T[]>;
  /** 아이템의 고유 ID 반환. */
  getKey: (item: T) => Id;
  /** 드롭다운 옵션 렌더러. 태그 렌더링에는 영향 없음. */
  renderOption: (item: T) => ReactNode;
  /** 선택 변경 콜백. */
  onChangeIds: (nextIds: Array<Id>) => void;
  /** 옵션 선택 시 콜백. `onChangeIds`보다 먼저 호출. */
  onSelectItem?: (item: T) => void;
  /** 선택된 ID를 아이템으로 해석. 드롭다운에 없는 선택값의 태그 표시용. */
  resolveSelected?: (ids: Array<Id>) => Promise<T[]>;
  /** 태그 제거 시 콜백. */
  onDeselectId?: (id: Id) => void;
  /** 태그 렌더러. 캐시에 없으면 `item`은 `undefined`. */
  renderTag?: (item: T | undefined, id: Id) => ReactNode;
  /** 선택 모드. 기본 `multiple`. */
  mode?: 'single' | 'multiple';
  placeholder?: string;
  disabled?: boolean;
  /** 최대 선택 개수. `multiple`에서만 유효. */
  maxCount?: number;
  /** 검색 디바운스(ms). */
  debounceMs?: number;
  /** 검색 최소 글자 수. */
  minSearchLength?: number;
  /** 포커스 시 드롭다운 자동 오픈. */
  openOnFocus?: boolean;
  allowClear?: boolean;
  className?: string;
  style?: CSSProperties;
  dropdownMatchSelectWidth?: boolean;
  /** 검색 결과 없을 때 표시 컨텐츠. */
  emptyText?: ReactNode;
  /** 에러 상태 표시 컨텐츠. */
  errorText?: ReactNode;
};

const DEFAULT_EMPTY_TEXT = 'No results';
const DEFAULT_ERROR_TEXT = 'Failed to load';

const AsyncSearchSelect = <T,>({
  selectedIds,
  loadOptions,
  getKey,
  renderOption,
  onChangeIds,
  onSelectItem,
  resolveSelected,
  onDeselectId,
  renderTag,
  mode = 'multiple',
  placeholder,
  disabled = false,
  maxCount,
  debounceMs = 250,
  minSearchLength = 0,
  openOnFocus = true,
  allowClear = true,
  className,
  style,
  dropdownMatchSelectWidth = true,
  emptyText = DEFAULT_EMPTY_TEXT,
  errorText,
}: AsyncSearchSelectProps<T>) => {
  const itemById = useRef(new Map<Id, T>());
  const searchSeq = useRef(0);
  const resolveSeq = useRef(0);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [options, setOptions] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const isInteractive = !disabled;

  const normalizedSelectedIds = useMemo(() => {
    return Array.from(new Set(selectedIds));
  }, [selectedIds]);

  const selectedSet = useMemo(() => new Set(normalizedSelectedIds), [normalizedSelectedIds]);

  const isMaxReached = useMemo(() => {
    return mode === 'multiple' && typeof maxCount === 'number' && normalizedSelectedIds.length >= maxCount;
  }, [mode, maxCount, normalizedSelectedIds.length]);

  const updateCache = useCallback(
    (items: T[]) => {
      for (const item of items) {
        const key = getKey(item);
        const existing = itemById.current.get(key);
        if (!existing || existing !== item) {
          itemById.current.set(key, item);
        }
      }
    },
    [getKey],
  );

  const runSearch = useCallback(
    async (query: string) => {
      if (!isInteractive) {
        return;
      }
      if (query.length < minSearchLength) {
        // Clear options when the query is too short to avoid showing stale results.
        searchSeq.current += 1;
        setOptions([]);
        setLoading(false);
        setError(null);
        return;
      }

      const requestId = ++searchSeq.current;
      setLoading(true);
      setError(null);

      try {
        const items = await loadOptions(query);
        if (requestId !== searchSeq.current) {
          return;
        }
        setOptions(items);
        updateCache(items);
      } catch (err) {
        if (requestId !== searchSeq.current) {
          return;
        }
        setOptions([]);
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        if (requestId === searchSeq.current) {
          setLoading(false);
        }
      }
    },
    [isInteractive, loadOptions, minSearchLength, updateCache],
  );

  const handleSearch = useCallback(
    (query: string) => {
      if (!isInteractive) {
        return;
      }
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
      searchTimeoutRef.current = setTimeout(() => {
        runSearch(query);
      }, debounceMs);
    },
    [debounceMs, isInteractive, runSearch],
  );

  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isInteractive) {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
      searchSeq.current += 1;
      setLoading(false);
      setOpen(false);
    }
  }, [isInteractive]);

  useEffect(() => {
    if (!resolveSelected) {
      return;
    }

    const missingIds = normalizedSelectedIds.filter((id) => !itemById.current.has(id));
    if (missingIds.length === 0) {
      return;
    }

    const requestId = ++resolveSeq.current;
    resolveSelected(missingIds)
      .then((items) => {
        if (requestId !== resolveSeq.current) {
          return;
        }
        updateCache(items);
      })
      .catch((err) => {
        if (requestId !== resolveSeq.current) {
          return;
        }
        setError(err instanceof Error ? err.message : String(err));
      });
  }, [normalizedSelectedIds, resolveSelected, updateCache]);

  const selectOptions = useMemo(() => {
    const mapped = new Map<Id, OptionType<T>>();

    const addItem = (item: T) => {
      const value = getKey(item);
      mapped.set(value, {
        value,
        label: renderOption(item),
        disabled: isMaxReached && !selectedSet.has(value),
        data: item,
      });
    };

    for (const item of options) {
      addItem(item);
    }

    for (const id of normalizedSelectedIds) {
      if (mapped.has(id)) {
        continue;
      }
      const cached = itemById.current.get(id);
      if (cached) {
        addItem(cached);
      } else {
        mapped.set(id, {
          value: id,
          label: String(id),
          disabled: false,
        });
      }
    }

    return Array.from(mapped.values());
  }, [getKey, isMaxReached, normalizedSelectedIds, options, renderOption, selectedSet]);

  const selectedValue = useMemo(() => {
    if (mode === 'multiple') {
      return normalizedSelectedIds;
    }
    return normalizedSelectedIds[0];
  }, [mode, normalizedSelectedIds]);

  const handleChange: SelectProps<Id | Id[] | undefined, OptionType<T>>['onChange'] = (value) => {
    if (!isInteractive) {
      return;
    }
    const nextIds = Array.isArray(value) ? value : value == null ? [] : [value];
    const deduped = Array.from(new Set(nextIds));

    if (mode === 'multiple' && typeof maxCount === 'number' && deduped.length > maxCount) {
      return;
    }

    onChangeIds(deduped);
  };

  const handleSelect: SelectProps<Id | Id[] | undefined, OptionType<T>>['onSelect'] = (value, option) => {
    if (!isInteractive) {
      return;
    }
    if (mode === 'multiple' && typeof maxCount === 'number' && isMaxReached && !selectedSet.has(value as Id)) {
      return;
    }

    const optionData = (option as OptionType<T> | undefined)?.data;
    if (optionData && onSelectItem) {
      onSelectItem(optionData);
    }
  };

  const handleDeselect: SelectProps<Id | Id[] | undefined, OptionType<T>>['onDeselect'] = (value) => {
    if (!isInteractive) {
      return;
    }
    onDeselectId?.(value as Id);
  };

  const tagRender: SelectProps<Id | Id[] | undefined, OptionType<T>>['tagRender'] | undefined =
    renderTag || !isInteractive
      ? (tagProps) => {
          const id = tagProps.value as Id;
          const item = itemById.current.get(id);
          const content = renderTag ? renderTag(item, id) : tagProps.label;
          const onMouseDown = (tagProps as typeof tagProps & { onMouseDown?: (event: React.MouseEvent<HTMLElement>) => void })
            .onMouseDown;
          return (
            <Tag
              closable={isInteractive && tagProps.closable}
              onClose={isInteractive ? tagProps.onClose : undefined}
              onMouseDown={onMouseDown}
              style={{ marginInlineEnd: 4 }}
            >
              {content}
            </Tag>
          );
        }
      : undefined;

  const handleDropdownVisibleChange = (nextOpen: boolean) => {
    if (!isInteractive) {
      return;
    }
    setOpen(nextOpen);
  };

  const handleFocus = () => {
    if (openOnFocus && isInteractive) {
      setOpen(true);
    }
  };

  const errorContent = errorText ?? error ?? DEFAULT_ERROR_TEXT;
  const notFoundContent = loading ? <Spin size="small" /> : error ? <span>{errorContent}</span> : emptyText;

  return (
    <Select<Id | Id[] | undefined, OptionType<T>>
      className={className}
      style={style}
      aria-disabled={disabled}
      mode={mode === 'multiple' ? 'multiple' : undefined}
      placeholder={placeholder}
      showSearch={isInteractive}
      filterOption={false}
      open={isInteractive ? open : false}
      onDropdownVisibleChange={handleDropdownVisibleChange}
      onFocus={handleFocus}
      onSearch={handleSearch}
      options={selectOptions}
      value={selectedValue}
      onChange={handleChange}
      onSelect={handleSelect}
      onDeselect={handleDeselect}
      allowClear={allowClear && isInteractive}
      tagRender={tagRender}
      dropdownMatchSelectWidth={dropdownMatchSelectWidth}
      notFoundContent={notFoundContent}
      loading={loading}
    />
  );
};

export default AsyncSearchSelect;
