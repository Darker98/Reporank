export function formatNumber(n) {
  if (n == null) return '0';
  if (n < 1000) return String(n);
  if (n < 1000000) {
    return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  }
  return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'm';
}

export function formatDate(iso) {
  if (!iso) return 'Never';

  const date = new Date(iso);
  const now = new Date();
  const diffMs = now - date;
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  const diffWeeks = Math.floor(diffDays / 7);
  const diffMonths = Math.floor(diffDays / 30);
  const diffYears = Math.floor(diffDays / 365);

  if (diffSecs < 60) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffWeeks < 4) return `${diffWeeks}w ago`;
  if (diffMonths < 12) return `${diffMonths}mo ago`;
  return `${diffYears}y ago`;
}

export function formatSize(kb) {
  if (kb == null || kb === 0) return '< 1 MB';
  const mb = kb / 1024;
  if (mb < 1) return '< 1 MB';
  if (mb < 1024) {
    return mb.toFixed(1) + ' MB';
  }
  const gb = mb / 1024;
  return gb.toFixed(1) + ' GB';
}
