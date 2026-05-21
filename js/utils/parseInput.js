export function parseRepoInput(input) {
  if (!input || typeof input !== 'string') {
    return null;
  }

  input = input.trim().toLowerCase();

  if (!input) {
    return null;
  }

  // Format: owner/repo
  if (input.includes('/') && !input.includes('github.com')) {
    const parts = input.split('/');
    if (parts.length === 2 && parts[0] && parts[1]) {
      return {
        owner: parts[0].trim(),
        repo: parts[1].trim()
      };
    }
    return null;
  }

  // Format: https://github.com/owner/repo or https://github.com/owner/repo/
  const httpsMatch = input.match(/^https?:\/\/github\.com\/([^\/]+)\/([^\/]+)\/?$/);
  if (httpsMatch) {
    return {
      owner: httpsMatch[1].trim(),
      repo: httpsMatch[2].trim()
    };
  }

  // Format: github.com/owner/repo
  const noProtoMatch = input.match(/^github\.com\/([^\/]+)\/([^\/]+)\/?$/);
  if (noProtoMatch) {
    return {
      owner: noProtoMatch[1].trim(),
      repo: noProtoMatch[2].trim()
    };
  }

  return null;
}
