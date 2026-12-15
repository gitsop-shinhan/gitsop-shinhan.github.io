import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const OUTPUT_DIR = path.join(ROOT_DIR, 'src/assets/icons/hddn');
const MANIFEST_PATH = path.join(OUTPUT_DIR, 'figma-icons.manifest.json');

const normalizeSvgMarkup = (svgMarkup) => (
  svgMarkup
    .replaceAll(/\s(fill|stroke)="(?!none)([^"]+)"/g, ' $1="currentColor"')
    .replaceAll(/<style><\/style>/g, '')
);

const buildManifest = () => {
  const entries = fs.readdirSync(OUTPUT_DIR, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.svg'))
    .map((entry) => entry.name)
    .sort((left, right) => left.localeCompare(right));

  const seenNames = new Set();
  const manifest = entries.map((fileName) => {
    const name = path.basename(fileName, '.svg');

    if (seenNames.has(name)) {
      throw new Error(`Duplicate icon name: ${name}`);
    }

    seenNames.add(name);

    const filePath = path.join(OUTPUT_DIR, fileName);
    const svgMarkup = fs.readFileSync(filePath, 'utf8');
    fs.writeFileSync(filePath, normalizeSvgMarkup(svgMarkup), 'utf8');

    return {
      name,
      nodeId: null,
      fileName,
    };
  });

  fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  return manifest;
};

const manifest = buildManifest();
console.log(`Verified ${manifest.length} icon assets in ${path.relative(ROOT_DIR, OUTPUT_DIR)}`);
