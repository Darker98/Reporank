import * as store from './state/store.js';
import * as parseInput from './utils/parseInput.js';
import * as formatters from './utils/formatters.js';
import * as errors from './utils/errors.js';
import * as github from './api/github.js';
import * as rateLimit from './api/rateLimit.js';
import * as repoCard from './components/repoCard.js';
import * as table from './components/table.js';
import * as chart from './components/chart.js';

document.addEventListener('DOMContentLoaded', async () => {
  // Initialize chart
  chart.initChart();

  // Token bar setup
  const tokenInput = document.getElementById('token-input');
  const tokenBtn = document.getElementById('token-save-btn');
  const rateLimitInfo = document.getElementById('rate-limit-info');

  if (tokenBtn) {
    tokenBtn.addEventListener('click', async () => {
      const token = tokenInput.value.trim();
      store.setToken(token);
      tokenInput.value = '';
      await updateRateLimit();
      showConfirmation('Token saved!');
    });
  }

  async function updateRateLimit() {
    const rateLimitData = await rateLimit.fetchRateLimit(store.store.token);
    if (rateLimitData) {
      rateLimitInfo.textContent = `${rateLimitData.remaining}/${rateLimitData.limit} requests | Resets in ${rateLimitData.reset}`;
    }
  }

  await updateRateLimit();

  // Add repo section setup
  const repoInput = document.getElementById('repo-input');
  const addBtn = document.getElementById('add-btn');
  const errorBanner = document.getElementById('error-banner');
  let inputErrorMsg = null;

  function showInputError(msg) {
    let errorEl = document.querySelector('.input-error');
    if (!errorEl) {
      errorEl = document.createElement('div');
      errorEl.className = 'input-error';
      repoInput.parentElement.appendChild(errorEl);
    }
    errorEl.textContent = msg;
    inputErrorMsg = msg;
  }

  function clearInputError() {
    const errorEl = document.querySelector('.input-error');
    if (errorEl) {
      errorEl.remove();
    }
    inputErrorMsg = null;
  }

  function showErrorBanner(msg) {
    errorBanner.textContent = msg;
    errorBanner.classList.add('show');
    setTimeout(() => {
      errorBanner.classList.remove('show');
    }, 5000);
  }

  function showConfirmation(msg) {
    // Simple notification (could be enhanced)
    console.log(msg);
  }

  function fetchActivityWithRetry(owner, repo, token, id, retries = 3, delay = 3000) {
    github.fetchCommitActivity(owner, repo, token)
      .then(activityData => {
        console.log('activity response:', owner + '/' + repo, activityData, 'retries left:', retries);
        if (activityData === null && retries > 0) {
          setTimeout(() => fetchActivityWithRetry(owner, repo, token, id, retries - 1, delay), delay);
          return;
        }
        if (activityData) {
          console.log('updating store with activity, sample:', activityData[0]);
          store.updateRepo(id, { activity: activityData });
            const card = document.getElementById('cards-row').querySelector(`[data-id="${id}"]`);
            const note = card?.querySelector('.activity-status');
            console.log('clearing spinner, note found?', note);
            if (note) note.remove();
          chart.updateChart(store.getAllRepos());
        } else {
        repoCard.renderActivityUnavailable(id); // retries exhausted
        }
      })
      .catch((err) => { 
        console.log('activity fetch error:', err);
        repoCard.renderActivityUnavailable(id);   // 403 or other error
        chart.updateChart(store.getAllRepos());
      });
  }  

  function addRepoFlow() {
    const input = repoInput.value.trim();

    if (!input) {
      showInputError('Enter a repository URL or owner/repo');
      return;
    }

    clearInputError();

    const parsed = parseInput.parseRepoInput(input);
    if (!parsed) {
      showInputError('Invalid format. Try: owner/repo or github.com/owner/repo');
      return;
    }

    // Check for duplicate
    const existing = store.store.repos.find(
      r => r.owner.toLowerCase() === parsed.owner.toLowerCase() &&
           r.repo.toLowerCase() === parsed.repo.toLowerCase()
    );
    if (existing) {
      showInputError('This repository is already added');
      return;
    }

    clearInputError();
    repoInput.value = '';

    // Add repo
    const id = store.addRepo(parsed.owner, parsed.repo);
    repoCard.renderSkeleton(id);

    // Fetch repo data only
    github.fetchRepo(parsed.owner, parsed.repo, store.store.token)
      .then((repoData) => {
        console.log('fetchRepo success:', repoData.full_name);
        store.updateRepo(id, { status: 'ready', data: repoData });
        repoCard.renderCard(id, repoData);
        console.log('card in DOM?', document.querySelector(`[data-id="${id}"]`));
        repoCard.renderActivityLoading(id);
        console.log('store after update:', store.getAllRepos());
        table.renderTable(store.getAllRepos());
        chart.updateChart(store.getAllRepos());
      })
      .catch((err) => {
        console.log('fetchRepo error:', err);
        const errorClassified = errors.classifyError(err);
        store.updateRepo(id, { status: 'error', error: errorClassified });
        repoCard.renderError(id, errorClassified.message);
        if (errorClassified.type === 'rate_limited') {
          showErrorBanner(errorClassified.message);
        }
      });

    // Fetch commit activity with retry logic
    fetchActivityWithRetry(parsed.owner, parsed.repo, store.store.token, id);
  }

  addBtn.addEventListener('click', addRepoFlow);
  repoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      addRepoFlow();
    }
  });

  // Remove repo flow
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('card-close')) {
      const id = e.target.getAttribute('data-id');
      store.removeRepo(id);
      repoCard.removeCard(id);
      table.renderTable(store.getAllRepos());
      chart.updateChart(store.getAllRepos());
    }
  });
});
