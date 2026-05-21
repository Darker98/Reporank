const BASE_URL = 'https://api.github.com';

export async function fetchRepo(owner, repo, token) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const headers = {
      'Accept': 'application/vnd.github+json'
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${BASE_URL}/repos/${owner}/${repo}`, {
      signal: controller.signal,
      headers
    });

    clearTimeout(timeout);

    if (!response.ok) {
      throw { status: response.status };
    }

    return await response.json();
  } catch (err) {
    clearTimeout(timeout);
    if (err.name === 'AbortError') {
      throw { status: 408 };
    }
    throw err;
  }
}

export async function fetchCommitActivity(owner, repo, token) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const headers = {
      'Accept': 'application/vnd.github+json'
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${BASE_URL}/repos/${owner}/${repo}/stats/commit_activity`, {
      signal: controller.signal,
      headers
    });

    clearTimeout(timeout);

    console.log('activity status:', response.status, response.ok);

    if (response.status === 202) {
      return null; // still computing, not an error
    }

    if (!response.ok) {
      throw { status: response.status };
    }

    return await response.json();
  } catch (err) {
    clearTimeout(timeout);
    if (err.name === 'AbortError') {
      throw { status: 408 };
    }
    throw err;
  }
}
