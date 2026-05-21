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

    // Fetch data
    Promise.all([
      github.fetchRepo(parsed.owner, parsed.repo, store.store.token),
      github.fetchCommitActivity(parsed.owner, parsed.repo, store.store.token)
    ]).then(([repoData, activityData]) => {
      store.updateRepo(id, {
        status: 'ready',
        data: repoData,
        activity: activityData
      });
      repoCard.renderCard(id, repoData);
      table.renderTable(store.getAllRepos());
      chart.updateChart(store.getAllRepos());
    }).catch(async (err) => {
      const errorClassified = errors.classifyError(err);
      store.updateRepo(id, {
        status: 'error',
        error: errorClassified
      });
      repoCard.renderError(id, errorClassified.message);
      if (errorClassified.type === 'rate_limited') {
        showErrorBanner(errorClassified.message);
      }
    });

    // Commit activity errors are silent
    github.fetchCommitActivity(parsed.owner, parsed.repo, store.store.token)
      .then(activityData => {
        const repo = store.getRepo(id);
        if (repo && repo.status === 'ready') {
          store.updateRepo(id, { activity: activityData });
          chart.updateChart(store.getAllRepos());
        }
      })
      .catch(() => {
        // Silent fail for activity data
      });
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
