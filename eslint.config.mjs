import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { FlatCompat } from '@eslint/eslintrc';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const compat = new FlatCompat({ baseDirectory: __dirname });

const config = [
  {
    ignores: [
      '.next/**',
      '.next-build/**',
      'node_modules/**',
      'out/**',
      'output/**',
      'export/**',
      'next-env.d.ts',
      'lib/*-sdk/src/**',
      'lib/*-sdk/dist/**',
    ],
  },
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
];

export default config;
