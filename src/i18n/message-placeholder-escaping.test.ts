import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

const ASCII_QUOTED_PLACEHOLDER_PATTERN = /'\{[A-Za-z0-9_]+\}'/;

const readMessages = (fileName: 'ko.json' | 'en.json') => {
  return JSON.parse(
    readFileSync(join(process.cwd(), 'messages', fileName), 'utf8'),
  ) as JsonValue;
};

const collectQuotedPlaceholderPaths = (value: JsonValue, path: string[] = []): string[] => {
  if (typeof value === 'string') {
    return ASCII_QUOTED_PLACEHOLDER_PATTERN.test(value) ? [path.join('.')] : [];
  }

  if (Array.isArray(value)) {
    return value.flatMap((item, index) => collectQuotedPlaceholderPaths(item, [...path, String(index)]));
  }

  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, nestedValue]) => {
      return collectQuotedPlaceholderPaths(nestedValue, [...path, key]);
    });
  }

  return [];
};

test('messages do not wrap ICU placeholders with ASCII single quotes', () => {
  const koViolations = collectQuotedPlaceholderPaths(readMessages('ko.json'));
  const enViolations = collectQuotedPlaceholderPaths(readMessages('en.json'));

  assert.deepEqual(koViolations, []);
  assert.deepEqual(enViolations, []);
});
