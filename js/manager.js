// ============================================
// MANAGER DASHBOARD
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  const user = QDC.requireAuth('manager');
  if (!user) return;

  setupSidebar(user);
  loadManagerStats();
  loadManagerBills();

  // Search
  const searchInput = document.getElementById('billSearch');
  if (searchInput) {
    searchInput.addEventListener('input', debounce((e) => {
      loadManagerBills(e.target.value);
    }));
  }

  // Status filter
  const statusFilter = document.getElementById('statusFilter');
  if (statusFilter) {
    statusFilter.addEventListener('change', () => {
      loadManagerBills(searchInput?.value || '', statusFilter.value);
    });
  }

  // Set outlet name in header
  const outletLabel = document.getElementById('outletLabel');
  if (outletLabel) {
    outletLabel.textContent = user.outlet;
  }
});

function loadManagerStats() {
  const user = QDC.getCurrentUser();
  const outlets = QDC.getOutlets();
  const outlet = outlets.find(o => o.name === user.outlet);
  if (!outlet) return;

  const stats = QDC.getStats(outlet.id);

  document.getElementById('statTodayRevenue').textContent = QDC.formatCurrency(stats.todayRevenue);
  document.getElementById('statTodayBills').textContent = stats.todayBills;
  document.getElementById('statPendingPayment').textContent = QDC.formatCurrency(stats.pendingPayments);
  document.getElementById('statPendingDelivery').textContent = stats.pendingDelivery;
}

function loadManagerBills(search = '', status = '') {
  const user = QDC.getCurrentUser();
  const outlets = QDC.getOutlets();
  const outlet = outlets.find(o => o.name === user.outlet);
  if (!outlet) return;

  const filters = { outletId: outlet.id };
  if (search) filters.search = search;
  if (status) filters.paymentStatus = status;

  const bills = QDC.getBills(filters);
  const tbody = document.getElementById('billsTableBody');
  if (!tbody) return;

  if (bills.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6">
          <div class="empty-state">
            <div class="empty-icon">📋</div>
            <h4>No bills yet</h4>
            <p>Click "New Bill" to create your first bill</p>
          </div>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = bills.map(bill => `
    <tr onclick="sessionStorage.setItem('viewBillId','${bill.id}'); window.location.href='bill-view.html?id=${bill.id}&from=manager'">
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
      <td><strong>${QDC.formatCurrency(bill.grandTotal)}</strong></td>
      <td><span class="badge badge-${bill.paymentStatus}">${bill.paymentStatus.charAt(0).toUpperCase() + bill.paymentStatus.slice(1)}</span></td>
      <td><span class="badge badge-${bill.deliveryStatus}">${bill.deliveryStatus.charAt(0).toUpperCase() + bill.deliveryStatus.slice(1)}</span></td>
      <td>${QDC.timeAgo(bill.createdAt)}</td>
    </tr>
  `).join('');
}
