import { existsSync } from 'node:fs';
import { resolve as resolvePath } from 'node:path';
import { pathToFileURL } from 'node:url';

const sourceRoot = resolvePath(process.cwd(), 'src');
const candidateSuffixes = [
  '',
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.mjs',
  '/index.ts',
  '/index.tsx',
  '/index.js',
  '/index.mjs',
];

export function resolve(specifier, context, defaultResolve) {
  if (specifier === '@/services/apis') {
    return {
      shortCircuit: true,
      url: pathToFileURL(
        resolvePath(sourceRoot, 'lib/test-support/repository-search-services.stub.ts'),
      ).href,
    };
  }

  if (specifier.startsWith('@/')) {
    const candidateBase = resolvePath(sourceRoot, specifier.slice(2));

    for (const suffix of candidateSuffixes) {
      const resolvedPath = `${candidateBase}${suffix}`;
      if (!existsSync(resolvedPath)) {
        continue;
      }

      return {
        shortCircuit: true,
        url: pathToFileURL(resolvedPath).href,
      };
    }
  }

  return defaultResolve(specifier, context, defaultResolve);
}
