// ============================================
// ADMIN DASHBOARD
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  const user = QDC.requireAuth('admin');
  if (!user) return;

  setupSidebar(user);
  loadStats();
  loadRevenueChart();
  loadOutletBreakdown();
  loadRecentBills();
  loadActivityFeed();

  // Outlet filter chips
  const outletFilter = document.getElementById('outletFilter');
  if (outletFilter) {
    const outlets = QDC.getOutlets();
    outletFilter.innerHTML = `<button class="outlet-chip active" data-outlet="">All Outlets</button>` +
      outlets.map(o => `<button class="outlet-chip" data-outlet="${o.id}">${o.name.split(' - ')[1] || o.name}</button>`).join('');

    outletFilter.addEventListener('click', (e) => {
      if (e.target.classList.contains('outlet-chip')) {
        outletFilter.querySelectorAll('.outlet-chip').forEach(c => c.classList.remove('active'));
        e.target.classList.add('active');
        const outletId = e.target.dataset.outlet;
        loadStats(outletId);
        loadRecentBills(outletId);
      }
    });
  }

  // Search
  const searchInput = document.getElementById('billSearch');
  if (searchInput) {
    searchInput.addEventListener('input', debounce((e) => {
      const activeChip = outletFilter?.querySelector('.outlet-chip.active');
      const outletId = activeChip?.dataset.outlet || '';
      loadRecentBills(outletId, e.target.value);
    }));
  }

  // Status filter
  const statusFilter = document.getElementById('statusFilter');
  if (statusFilter) {
    statusFilter.addEventListener('change', () => {
      const activeChip = outletFilter?.querySelector('.outlet-chip.active');
      const outletId = activeChip?.dataset.outlet || '';
      loadRecentBills(outletId, searchInput?.value || '', statusFilter.value);
    });
  }
});

function loadStats(outletId = '') {
  const stats = QDC.getStats(outletId || null);

  document.getElementById('statTodayRevenue').textContent = QDC.formatCurrency(stats.todayRevenue);
  document.getElementById('statTodayBills').textContent = stats.todayBills;
  document.getElementById('statMonthRevenue').textContent = QDC.formatCurrency(stats.monthRevenue);
  document.getElementById('statTotalBills').textContent = stats.totalBills;
  document.getElementById('statPendingPayment').textContent = QDC.formatCurrency(stats.pendingPayments);
  document.getElementById('statUnpaidCount').textContent = `${stats.unpaidCount} unpaid bills`;
  document.getElementById('statPendingDelivery').textContent = stats.pendingDelivery + stats.readyForPickup;
  document.getElementById('statReadyPickup').textContent = `${stats.readyForPickup} ready for pickup`;
}

function loadRevenueChart() {
  const chartContainer = document.getElementById('revenueChart');
  if (!chartContainer) return;

  const bills = QDC.getBills();
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    days.push(d);
  }

  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const values = days.map(day => {
    const nextDay = new Date(day);
    nextDay.setDate(nextDay.getDate() + 1);
    return bills.filter(b => {
      const bd = new Date(b.createdAt);
      return bd >= day && bd < nextDay;
    }).reduce((s, b) => s + b.grandTotal, 0);
  });

  const maxVal = Math.max(...values, 1);
  chartContainer.innerHTML = `<div class="mini-bar-chart">` +
    values.map((v, i) => `
      <div class="bar-item">
        <span class="bar-value">${v > 0 ? QDC.formatCurrency(v) : '-'}</span>
        <div class="bar" style="height: ${Math.max((v / maxVal) * 180, 4)}px"></div>
        <span class="bar-label">${dayLabels[days[i].getDay()]}</span>
      </div>
    `).join('') + `</div>`;
}

function loadOutletBreakdown() {
  const container = document.getElementById('outletBreakdown');
  if (!container) return;

  const outlets = QDC.getOutlets();
  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  container.innerHTML = `<div class="donut-list">` +
    outlets.map((o, i) => {
      const stats = QDC.getStats(o.id);
      return `
        <div class="donut-item">
          <div class="donut-color" style="background: ${colors[i % colors.length]}"></div>
          <span class="donut-label">${o.name.split(' - ')[1] || o.name}</span>
          <span class="donut-value">${QDC.formatCurrency(stats.monthRevenue)}</span>
        </div>
      `;
    }).join('') + `</div>`;
}

function loadRecentBills(outletId = '', search = '', status = '') {
  const tbody = document.getElementById('billsTableBody');
  if (!tbody) return;

  const filters = {};
  if (outletId) filters.outletId = outletId;
  if (search) filters.search = search;
  if (status) filters.paymentStatus = status;

  const bills = QDC.getBills(filters).slice(0, 20);

  if (bills.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7">
          <div class="empty-state">
            <div class="empty-icon">📋</div>
            <h4>No bills found</h4>
            <p>Try adjusting your search or filters</p>
          </div>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = bills.map(bill => `
    <tr onclick="sessionStorage.setItem('viewBillId','${bill.id}'); window.location.href='bill-view.html?id=${bill.id}&from=admin'">
      <td><strong style="color: var(--primary-700)">${bill.billNumber}</strong></td>
      <td>
        <div class="customer-cell">
          <div class="customer-avatar">${getInitials(bill.customer.name)}</div>
          <div>
            <div class="customer-name">${bill.customer.name}</div>
            <div class="customer-phone">${bill.customer.phone}</div>
          </div>
        </div>
      </td>
      <td>${bill.outletName.split(' - ')[1] || bill.outletName}</td>
      <td><strong>${QDC.formatCurrency(bill.grandTotal)}</strong></td>
      <td><span class="badge badge-${bill.paymentStatus}">${bill.paymentStatus.charAt(0).toUpperCase() + bill.paymentStatus.slice(1)}</span></td>
      <td><span class="badge badge-${bill.deliveryStatus}">${bill.deliveryStatus.charAt(0).toUpperCase() + bill.deliveryStatus.slice(1)}</span></td>
      <td>${QDC.timeAgo(bill.createdAt)}</td>
    </tr>
  `).join('');
}

function loadActivityFeed() {
  const container = document.getElementById('activityFeed');
  if (!container) return;

  const bills = QDC.getBills().slice(0, 8);
  container.innerHTML = bills.map(bill => {
    const dotClass = bill.paymentStatus === 'paid' ? 'green' : bill.paymentStatus === 'partial' ? 'orange' : 'blue';
    return `
      <div class="activity-item">
        <div class="activity-dot ${dotClass}"></div>
        <div>
          <div class="activity-text">
            <strong>${bill.managerName}</strong> created bill <strong>${bill.billNumber}</strong> for ${bill.customer.name}
            — ${QDC.formatCurrency(bill.grandTotal)}
          </div>
          <div class="activity-time">${QDC.timeAgo(bill.createdAt)}</div>
        </div>
      </div>
    `;
  }).join('');
}
