export const store = {
  token: null,
  repos: []
};

export function setToken(token) {
  store.token = token;
}

export function addRepo(owner, repo) {
  const id = `${owner}/${repo}-${Date.now()}`;
  store.repos.push({
    id,
    owner,
    repo,
    status: 'loading',
    data: null,
    error: null,
    activity: null
  });
  return id;
}

export function updateRepo(id, patch) {
  const repo = store.repos.find(r => r.id === id);
  if (repo) {
    Object.assign(repo, patch);
  }
}

export function removeRepo(id) {
  const idx = store.repos.findIndex(r => r.id === id);
  if (idx >= 0) {
    store.repos.splice(idx, 1);
  }
}

export function getRepo(id) {
  return store.repos.find(r => r.id === id);
}

export function getAllRepos() {
  return store.repos;
}
