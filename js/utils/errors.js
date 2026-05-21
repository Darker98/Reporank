export function classifyError(response) {
  const status = response.status;

  if (status === 404) {
    return {
      type: 'not_found',
      message: 'Repository not found.'
    };
  }

  if (status === 403) {
    return {
      type: 'rate_limited',
      message: 'Rate limit reached. Add a GitHub token for 5,000 req/hr.'
    };
  }

  if (status === 401) {
    return {
      type: 'bad_token',
      message: 'Invalid token. Check your GitHub PAT.'
    };
  }

  if (status === 408) {
    return {
      type: 'timeout',
      message: 'Request timed out. GitHub may be slow — try again.'
    };
  }

  if (status >= 500) {
    return {
      type: 'server_error',
      message: `GitHub API error (${status}). Try again shortly.`
    };
  }

  return {
    type: 'unknown',
    message: 'Something went wrong.'
  };
}
