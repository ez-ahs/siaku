// =========================
// Global
// =========================
let dashboardData = null;
let selectedMonthIndex = 0; // default Januari
let currentTab = "RP"; // default tab
const BACKEND_URL = "https://script.google.com/macros/s/AKfycbzQdJRt0nUDeetFA77WISZBFoZ1qyxdaLDqKVl6rpdP4yjMt7vAmHtoxdDgfuXtwVtO3g/exec";

// =========================
// Helper
// =========================
function formatRupiah(angka) {
  if (!angka) return "Rp0";
  return "Rp" + angka.toLocaleString('id-ID');
}

function renderChart(chartId, labels, dataset, label = "Kinerja") {
  const ctx = document.getElementById(chartId).getContext('2d');
  if (window[chartId + 'Chart']) window[chartId + 'Chart'].destroy();
  window[chartId + 'Chart'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: label,
        data: dataset,
        backgroundColor: 'rgba(54, 162, 235, 0.6)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: { beginAtZero: true }
      }
    }
  });
}

function showDetailModal(title, data) {
  document.getElementById('detaillainnyamodalLabel').textContent = title;
  const tbody = document.getElementById('detailTableBody');
  tbody.innerHTML = '';

  data.forEach((item, idx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${idx+1}</td><td>${item.pic || "-"}</td><td>${item.judul || "-"}</td><td>${item.evidence || "-"}</td>`;
    tbody.appendChild(tr);
  });

  const modal = new bootstrap.Modal(document.getElementById('detaillainnyamodal'));
  modal.show();
}

// =========================
// Initialize Dashboard
// =========================
function initializeDashboard(data) {
  dashboardData = data;

  // Update Cards
  document.getElementById('anggaranValue').textContent = formatRupiah(data.pagu);
  document.getElementById('kinerjaValue').textContent = data.progress + '%';
  document.getElementById('distribusiValue').textContent = data.totalDistribusi + '%';

  // Populate month filter
  const monthSelectRP = document.getElementById('labelFilter');
  const monthSelectFR = document.getElementById('labelFilterFR');
  monthSelectRP.innerHTML = '';
  monthSelectFR.innerHTML = '';
  const months = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus'];
  months.forEach((m, i) => {
    let option = document.createElement('option');
    option.value = i; option.textContent = m;
    monthSelectRP.appendChild(option);
    option = document.createElement('option');
    option.value = i; option.textContent = m;
    monthSelectFR.appendChild(option);
  });

  monthSelectRP.addEventListener('change', (e) => { selectedMonthIndex = parseInt(e.target.value); updateChartsByMonth(); });
  monthSelectFR.addEventListener('change', (e) => { selectedMonthIndex = parseInt(e.target.value); updateChartsByMonth(); });

  updateChartsByMonth();
}

// =========================
// Change Tab
// =========================
function changeTab(tab) {
  currentTab = tab;
  document.querySelectorAll('.tab').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.tab').forEach(el => {
    if(el.textContent === tab) el.classList.add('active');
  });

  document.getElementById('filterRP').style.display = tab === "RP" ? "block" : "none";
  document.getElementById('filterFR').style.display = tab === "FR" ? "block" : "none";

  updateChartsByMonth();
}

// =========================
// Update Charts by Month
// =========================
function updateChartsByMonth() {
  if (!dashboardData) return;
  const m = selectedMonthIndex;

  if (currentTab === "RP") {
    // Chart RP On List
    const labels = ['RP1','RP2','RP3'];
    const dataset = [
      dashboardData.rpOnList[0][m],
      dashboardData.rpOnList[1][m],
      dashboardData.rpOnList[2][m]
    ];
    renderChart('lineChart', labels, dataset, "RP Bulanan");
  } else {
    // Chart FR
    const fr1 = [
      dashboardData.trendFR.rp1.fr1[m],
      dashboardData.trendFR.rp1.fr2[m],
      dashboardData.trendFR.rp1.fr3[m]
    ];
    const fr2 = [
      dashboardData.trendFR.rp2.fr1[m],
      dashboardData.trendFR.rp2.fr2[m]
    ];
    const fr3 = [
      dashboardData.trendFR.rp3.fr1[m],
      dashboardData.trendFR.rp3.fr2[m]
    ];

    renderChart('lineChart', ['RP1','RP2','RP3'], [fr1.reduce((a,b)=>a+b,0), fr2.reduce((a,b)=>a+b,0), fr3.reduce((a,b)=>a+b,0)], "FR Bulanan");
  }
}

// =========================
// Toggle Sidebar
// =========================
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('hidden');
}

// =========================
// Theme
// =========================
function toggleTheme() {
  document.body.classList.toggle('dark-theme');
}

// =========================
// Init (Fetch dari Apps Script)
// =========================
document.addEventListener('DOMContentLoaded', () => {
  fetch(BACKEND_URL)
    .then(res => res.json())
    .then(data => initializeDashboard(data))
    .catch(err => console.error("Gagal memuat dashboard:", err));
});
