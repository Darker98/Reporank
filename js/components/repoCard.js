import * as formatters from '../utils/formatters.js';

export function renderSkeleton(id) {
  const row = document.getElementById('cards-row');
  const card = document.createElement('div');
  card.className = 'card loading';
  card.setAttribute('data-id', id);
  card.innerHTML = `
    <div class="skeleton-line" style="width: 70%;"></div>
    <div class="skeleton-line" style="width: 100%;"></div>
    <div class="skeleton-line" style="width: 60%;"></div>
    <div class="skeleton-line" style="width: 80%;"></div>
  `;
  row.appendChild(card);
}

export function renderCard(id, data) {
  const row = document.getElementById('cards-row');
  const existing = row.querySelector(`[data-id="${id}"]`);

  const card = document.createElement('div');
  card.className = 'card';
  card.setAttribute('data-id', id);

  // Header
  const description = data.description || '—';
  const truncDesc = description.length > 100 ? description.substring(0, 100) + '…' : description;

  let badgeHTML = '';
  if (data.language) {
    badgeHTML = `<span class="badge badge-lang">${data.language}</span>`;
  }

  const statsHTML = `
    <div class="card-stats">
      <div class="card-stat">⭐ ${formatters.formatNumber(data.stargazers_count)}</div>
      <div class="card-stat">🍴 ${formatters.formatNumber(data.forks_count)}</div>
      <div class="card-stat">⚠ ${formatters.formatNumber(data.open_issues_count)}</div>
    </div>
  `;

  const lastPushed = formatters.formatDate(data.pushed_at);

  card.innerHTML = `
    <div class="card-header">
      <img src="${data.owner.avatar_url}" class="card-avatar" alt="${data.owner.login}">
      <span class="card-title">
        <a href="${data.html_url}" target="_blank">${data.full_name}</a>
      </span>
      <button class="card-close" data-id="${id}">×</button>
    </div>
    <div class="card-description">${truncDesc}</div>
    <div class="card-badges">${badgeHTML}</div>
    ${statsHTML}
    <div class="card-footer">Last pushed: ${lastPushed}</div>
  `;

  if (existing) {
    existing.replaceWith(card);
  } else {
    row.appendChild(card);
  }
}

export function renderError(id, message) {
  const row = document.getElementById('cards-row');
  const existing = row.querySelector(`[data-id="${id}"]`);

  const card = document.createElement('div');
  card.className = 'card error';
  card.setAttribute('data-id', id);
  card.innerHTML = `
    <div class="card-header">
      <span class="card-title">Error</span>
      <button class="card-close" data-id="${id}">×</button>
    </div>
    <div class="card-description">${message}</div>
  `;

  if (existing) {
    existing.replaceWith(card);
  } else {
    row.appendChild(card);
  }
}

export function removeCard(id) {
  const row = document.getElementById('cards-row');
  const card = row.querySelector(`[data-id="${id}"]`);
  if (card) {
    card.remove();
  }
}

export function renderActivityLoading(id) {
  const card = document.getElementById('cards-row').querySelector(`[data-id="${id}"]`);
  if (!card) return;
  const existing = card.querySelector('.activity-status');
  if (existing) existing.remove();

  const note = document.createElement('div');
  note.className = 'activity-status loading';
  note.innerHTML = `<span class="activity-spinner"></span> Fetching activity data...`;
  note.style.cssText = 'font-size: 12px; color: var(--text2); margin-top: 8px; display: flex; align-items: center; gap: 6px;';
  card.appendChild(note);
}

export function renderActivityUnavailable(id) {
  const card = document.getElementById('cards-row').querySelector(`[data-id="${id}"]`);
  if (!card) return;
  const existing = card.querySelector('.activity-status');
  if (existing) existing.remove();

  const note = document.createElement('div');
  note.className = 'activity-status unavailable';
  note.textContent = '⚠ Activity data unavailable for this repo.';
  note.style.cssText = `
    font-size: 12px;
    color: var(--warn-text);
    background: var(--warn-bg);
    border: 0.5px solid var(--warn-text);
    border-radius: var(--radius);
    padding: 6px 10px;
    margin-top: 8px;
  `;
  card.appendChild(note);
}