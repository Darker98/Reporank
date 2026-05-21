const BASE_URL = 'https://api.github.com';

export async function fetchRateLimit(token) {
  try {
    const headers = {
      'Accept': 'application/vnd.github+json'
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${BASE_URL}/rate_limit`, { headers });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    const coreLimit = data.resources.core;

    return {
      limit: coreLimit.limit,
      remaining: coreLimit.remaining,
      reset: formatResetTime(coreLimit.reset)
    };
  } catch (err) {
    return null;
  }
}

function formatResetTime(unixTimestamp) {
  const now = Math.floor(Date.now() / 1000);
  const diff = unixTimestamp - now;

  if (diff <= 0) return 'now';

  const mins = Math.floor(diff / 60);
  const secs = diff % 60;

  if (mins > 0) {
    return `${mins}m ${secs}s`;
  }
  return `${secs}s`;
}
