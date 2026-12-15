export function joinClassNames(...names: Array<string | undefined | false>) {
  return names.filter(Boolean).join(' ');
}
