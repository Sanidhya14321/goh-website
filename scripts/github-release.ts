import { readFile, rename, writeFile } from 'node:fs/promises';

export async function latestRelease(repository: string, fixture?: string): Promise<unknown> {
  if (fixture) return JSON.parse(await readFile(fixture, 'utf8'));

  // Actions runners share IPs, so unauthenticated lookups hit GitHub's rate limit (HTTP 403).
  const token = process.env.GITHUB_TOKEN;
  const response = await fetch(`https://api.github.com/repos/${repository}/releases/latest`, {
    headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(token && { Authorization: `Bearer ${token}` }) },
    signal: AbortSignal.timeout(15_000),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`GitHub release lookup for ${repository} failed (HTTP ${response.status})`);
  return response.json();
}

export async function updateCatalog(file: string, catalog: unknown, check = false) {
  const contents = JSON.stringify(catalog, null, 2) + '\n';
  if (check) {
    if (await readFile(file, 'utf8') !== contents) {
      throw new Error(`${file} differs from the GitHub release catalog. Run the matching refresh command.`);
    }
    return;
  }
  const temporary = `${file}.${process.pid}.tmp`;
  await writeFile(temporary, contents);
  await rename(temporary, file);
}
