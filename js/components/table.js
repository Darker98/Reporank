import * as formatters from '../utils/formatters.js';

let sortColumn = null;
let sortAsc = true;

export function renderTable(repos) {
  const section = document.querySelector('#comparison-table-section');
  const container = document.getElementById('comparison-table-section');

  const readyRepos = repos.filter(r => r.status === 'ready');

  if (readyRepos.length < 1) {
    container.innerHTML = '';
    section.style.display = 'none';
    return;
  }

  section.style.display = 'block';

  const data = readyRepos.map(r => ({
    id: r.id,
    repo: r.data.full_name,
    url: r.data.html_url,
    stars: r.data.stargazers_count,
    forks: r.data.forks_count,
    issues: r.data.open_issues_count,
    watchers: r.data.watchers_count,
    license: r.data.license?.name || '—',
    lastPush: r.data.pushed_at,
    size: r.data.size
  }));

  // Sort
  let sortedData = [...data];
  if (sortColumn) {
    sortedData.sort((a, b) => {
      let aVal = a[sortColumn];
      let bVal = b[sortColumn];

      if (sortColumn === 'repo') {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      } else if (sortColumn === 'lastPush') {
        aVal = new Date(aVal).getTime();
        bVal = new Date(bVal).getTime();
      }

      if (aVal < bVal) return sortAsc ? -1 : 1;
      if (aVal > bVal) return sortAsc ? 1 : -1;
      return 0;
    });
  }

  let html = `
    <table>
      <thead>
        <tr>
          <th class="col-repo ${sortColumn === 'repo' ? 'sorted' : ''}">Repo</th>
          <th class="col-stars ${sortColumn === 'stars' ? 'sorted' : ''}">Stars</th>
          <th class="col-forks ${sortColumn === 'forks' ? 'sorted' : ''}">Forks</th>
          <th class="col-issues ${sortColumn === 'issues' ? 'sorted' : ''}">Open Issues</th>
          <th class="col-watchers ${sortColumn === 'watchers' ? 'sorted' : ''}">Watchers</th>
          <th class="col-license ${sortColumn === 'license' ? 'sorted' : ''}">License</th>
          <th class="col-lastPush ${sortColumn === 'lastPush' ? 'sorted' : ''}">Last Push</th>
          <th class="col-size ${sortColumn === 'size' ? 'sorted' : ''}">Size</th>
        </tr>
      </thead>
      <tbody>
  `;

  sortedData.forEach(row => {
    html += `
      <tr>
        <td><a href="${row.url}" target="_blank">${row.repo}</a></td>
        <td>${formatters.formatNumber(row.stars)}</td>
        <td>${formatters.formatNumber(row.forks)}</td>
        <td>${formatters.formatNumber(row.issues)}</td>
        <td>${formatters.formatNumber(row.watchers)}</td>
        <td>${row.license}</td>
        <td>${formatters.formatDate(row.lastPush)}</td>
        <td>${formatters.formatSize(row.size)}</td>
      </tr>
    `;
  });

  html += `
      </tbody>
    </table>
  `;

  container.innerHTML = html;

  // Attach sort listeners
  container.querySelectorAll('th').forEach(th => {
    th.style.cursor = 'pointer';
    th.addEventListener('click', () => {
      const className = th.className.split(' ')[0];
      const col = className.replace('col-', '');
      if (sortColumn === col) {
        sortAsc = !sortAsc;
      } else {
        sortColumn = col;
        sortAsc = true;
      }
      renderTable(repos);
    });
  });
}

export function clearTable() {
  document.getElementById('comparison-table').innerHTML = '';
  sortColumn = null;
  sortAsc = true;
}
