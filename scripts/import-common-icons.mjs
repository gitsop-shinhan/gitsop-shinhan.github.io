import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const DEFAULT_SOURCE_DIR = '/Users/jinukbaek/Downloads/Icon';
const OUTPUT_DIR = path.join(ROOT_DIR, 'src/assets/icons/hddn');
const TYPES_PATH = path.join(ROOT_DIR, 'src/components/common/icons/types.ts');
const REGISTRY_PATH = path.join(ROOT_DIR, 'src/components/common/icons/registry.tsx');
const MANIFEST_PATH = path.join(OUTPUT_DIR, 'figma-icons.manifest.json');

const DEFAULT_SPIN_ICON_NAMES = new Set(['LoadingOutlined']);

const FILE_NAME_OVERRIDES = new Map([
  ['enterOutlined', 'EnterOutlined'],
  ['go-backOutlined', 'GoBackOutlined'],
  ['go-forwardOutlined', 'GoForwardOutlined'],
]);

const parseSourceDir = () => {
  const sourceFlagIndex = process.argv.findIndex((value) => value === '--source');
  if (sourceFlagIndex >= 0) {
    return process.argv[sourceFlagIndex + 1] ?? DEFAULT_SOURCE_DIR;
  }

  return DEFAULT_SOURCE_DIR;
};

const sourceDir = path.resolve(parseSourceDir());

const normalizeIconName = (fileName) => (
  FILE_NAME_OVERRIDES.get(fileName) ?? fileName
);

const normalizeSvgMarkup = (svgMarkup) => {
  let normalized = svgMarkup.replace(/\r\n/g, '\n').trim();

  normalized = normalized.replace(/<svg\b([^>]*)>/, (_, attrs) => {
    const cleanedAttrs = attrs
      .replace(/\s(width|height|fill)="[^"]*"/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();

    return cleanedAttrs.length > 0 ? `<svg ${cleanedAttrs}>` : '<svg>';
  });

  normalized = normalized
    .replace(/\sfill="[^"]*"/g, '')
    .replace(/\sstroke="(?!none)(?!currentColor)[^"]*"/g, ' stroke="currentColor"')
    .replace(/\sstyle="[^"]*"/g, '')
    .replace(/>\s+</g, '>\n<');

  return `${normalized}\n`;
};

const readCurrentIconNames = () => {
  const content = fs.readFileSync(TYPES_PATH, 'utf8');
  return new Set([...content.matchAll(/\| '([^']+)'/g)].map((match) => match[1]));
};

const buildTypesFile = (iconNames) => `'use client';

import type {
  AriaAttributes,
  ForwardRefExoticComponent,
  HTMLProps,
  PropsWithoutRef,
  RefAttributes,
} from 'react';

export interface AppIconProps extends HTMLProps<HTMLSpanElement> {
  spin?: boolean;
  rotate?: number;
  twoToneColor?: string;
  ariaLabel?: AriaAttributes['aria-label'];
}

export type AppIconComponent = ForwardRefExoticComponent<
  PropsWithoutRef<AppIconProps> & RefAttributes<HTMLSpanElement>
>;

export type AppIconName =
${iconNames.map((name) => `  | '${name}'`).join('\n')};
`;

const buildRegistryFile = (iconNames) => {
  const svgImports = iconNames
    .map((name) => `import ${name}Svg from '@/assets/icons/hddn/${name}.svg';`)
    .join('\n');

  const wrappedIcons = iconNames
    .map((name) => {
      const options = DEFAULT_SPIN_ICON_NAMES.has(name) ? ", { defaultSpin: true }" : '';
      return `export const ${name} = wrapSvgIcon(${name}Svg, '${name}'${options});`;
    })
    .join('\n');

  const registryEntries = iconNames.map((name) => `  ${name},`).join('\n');

  return `'use client';

import { forwardRef } from 'react';
import type { ComponentType, SVGProps } from 'react';
${svgImports}
import IconBase from './IconBase';
import type { AppIconComponent, AppIconName, AppIconProps } from './types';

type SvgIconSource = ComponentType<SVGProps<SVGSVGElement>>;

const wrapSvgIcon = (
  Component: SvgIconSource,
  displayName: AppIconName,
  options?: { defaultSpin?: boolean },
): AppIconComponent => {
  const WrappedIcon = forwardRef<HTMLSpanElement, AppIconProps>(function WrappedIcon(props, ref) {
    return <IconBase ref={ref} component={Component} defaultSpin={options?.defaultSpin} {...props} />;
  });

  WrappedIcon.displayName = displayName;
  return WrappedIcon;
};

${wrappedIcons}

export const appIconRegistry: Record<AppIconName, AppIconComponent> = {
${registryEntries}
};

export const appIconNames = Object.keys(appIconRegistry) as AppIconName[];
`;
};

const buildManifest = () => {
  const entries = fs.readdirSync(OUTPUT_DIR, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.svg'))
    .map((entry) => entry.name)
    .sort((left, right) => left.localeCompare(right))
    .map((fileName) => ({
      name: path.basename(fileName, '.svg'),
      nodeId: null,
      fileName,
    }));

  fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(entries, null, 2)}\n`, 'utf8');
};

const copySourceIcons = () => {
  const copiedNames = [];
  const entries = fs.readdirSync(sourceDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.svg'))
    .sort((left, right) => left.name.localeCompare(right.name));

  entries.forEach((entry) => {
    const sourcePath = path.join(sourceDir, entry.name);
    const sourceName = path.basename(entry.name, '.svg');
    const normalizedName = normalizeIconName(sourceName);
    const targetPath = path.join(OUTPUT_DIR, `${normalizedName}.svg`);
    const normalizedSvg = normalizeSvgMarkup(fs.readFileSync(sourcePath, 'utf8'));

    fs.writeFileSync(targetPath, normalizedSvg, 'utf8');
    copiedNames.push(normalizedName);
  });

  return copiedNames;
};

const main = () => {
  if (!fs.existsSync(sourceDir)) {
    throw new Error(`Source icon directory not found: ${sourceDir}`);
  }

  const currentIconNames = readCurrentIconNames();
  const copiedIconNames = copySourceIcons();
  const finalIconNames = [...new Set([...currentIconNames, ...copiedIconNames])]
    .sort((left, right) => left.localeCompare(right));

  fs.writeFileSync(TYPES_PATH, buildTypesFile(finalIconNames), 'utf8');
  fs.writeFileSync(REGISTRY_PATH, buildRegistryFile(finalIconNames), 'utf8');
  buildManifest();

  console.log(`Imported ${copiedIconNames.length} icons from ${sourceDir}`);
  console.log(`Registered ${finalIconNames.length} AppIcon names`);
};

main();
