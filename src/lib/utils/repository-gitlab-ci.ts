export function isGitlabCiConfigFileName(fileName: string): boolean {
  const normalized = fileName.trim().toLowerCase();
  return normalized === '.gitlab-ci.yml' || normalized === '.gitlab-ci.yaml';
}
