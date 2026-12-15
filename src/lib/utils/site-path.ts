// Next's Link and router add basePath themselves. Native URLs need it explicitly.
export function sitePath(path: string) {
  return path.startsWith('/') && !path.startsWith('//')
    ? (process.env.NEXT_PUBLIC_BASE_PATH ?? '') + path
    : path;
}
