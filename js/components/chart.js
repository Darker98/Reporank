let chart = null;

export function initChart() {
  const canvas = document.getElementById('activityCanvas');
  if (!canvas) {
    console.error('Canvas not found');
    return;
  }
  if (!window.Chart) {
    console.error('Chart.js not loaded');
    return;
  }

  chart = new window.Chart(canvas, {
    type: 'bar',
    data: {
      labels: generateWeekLabels(),
      datasets: []
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top'
        }
      },
      scales: {
        y: {
          beginAtZero: true
        }
      }
    }
  });
}

function generateWeekLabels() {
  const labels = [];
  for (let i = 1; i <= 52; i++) {
    labels.push(`W${i}`);
  }
  return labels;
}

const colors = [
  '#0969da',
  '#d1198e',
  '#0d7377',
  '#ff6b6b',
  '#feca57',
  '#48dbfb'
];

export function updateChart(repos) {
  if (!chart) return;

  const readyRepos = repos.filter(r => r.status === 'ready');

  if (readyRepos.length === 0) {
    document.getElementById('activity-chart-section').style.display = 'none';
    return;
  }

  document.getElementById('activity-chart-section').style.display = 'block';

  const reposWithActivity = readyRepos.filter(r => r.activity);

  if (reposWithActivity.length === 0) {
    chart.data.datasets = [];
    chart.update();
    return;
  }

  chart.data.datasets = reposWithActivity.map((repo, idx) => {
    const activityData = repo.activity.map(w => w.total);
    return {
      label: `${repo.owner}/${repo.repo}`,
      data: activityData,
      backgroundColor: colors[idx % colors.length],
      borderColor: colors[idx % colors.length],
      borderRadius: 4
    };
  });

  chart.update();
}

export function destroyChart() {
  if (chart) {
    chart.destroy();
    chart = null;
  }
}
