// ============================================
// BILL VIEW / EDIT
// ============================================

let currentBill = null;
let isEditing = false;

document.addEventListener('DOMContentLoaded', () => {
  const user = QDC.getCurrentUser();
  if (!user) { window.location.href = 'index.html'; return; }

  setupSidebar(user);

  // Try URL param first, then sessionStorage fallback (serve tool strips query params on redirect)
  const billId = getUrlParam('id') || sessionStorage.getItem('viewBillId');
  sessionStorage.removeItem('viewBillId');
  if (!billId) {
    showToast('error', 'No bill specified');
    return;
  }

  currentBill = QDC.getBillById(billId);
  if (!currentBill) {
    showToast('error', 'Bill not found');
    return;
  }

  renderBill();

  // Admin-only actions
  if (user.role === 'admin') {
    document.getElementById('adminActions')?.classList.remove('hidden');
  }

  // Print button
  document.getElementById('printBtn')?.addEventListener('click', () => window.print());

  // Edit button
  document.getElementById('editBtn')?.addEventListener('click', toggleEdit);

  // Save button
  document.getElementById('saveBtn')?.addEventListener('click', saveBill);

  // Delete button
  document.getElementById('deleteBtn')?.addEventListener('click', () => {
    if (confirm('Are you sure you want to delete this bill? This cannot be undone.')) {
      QDC.deleteBill(currentBill.id);
      showToast('success', 'Bill deleted');
      setTimeout(() => {
        window.location.href = user.role === 'admin' ? 'admin.html' : 'manager.html';
      }, 1000);
    }
  });

  // Back button
  document.getElementById('backBtn')?.addEventListener('click', () => {
    const from = getUrlParam('from') || user.role;
    window.location.href = from === 'admin' ? 'admin.html' : 'manager.html';
  });
});

function renderBill() {
  if (!currentBill) return;

  // Header
  document.getElementById('billNumber').textContent = currentBill.billNumber;
  document.getElementById('billDate').textContent = QDC.formatDateTime(currentBill.createdAt);

  // Customer
  document.getElementById('customerName').textContent = currentBill.customer.name;
  document.getElementById('customerPhone').textContent = currentBill.customer.phone;

  // Outlet
  document.getElementById('outletName').textContent = currentBill.outletName;
  document.getElementById('managerName').textContent = currentBill.managerName;

  // Status badges
  document.getElementById('paymentBadge').innerHTML =
    `<span class="badge badge-${currentBill.paymentStatus}">${currentBill.paymentStatus.charAt(0).toUpperCase() + currentBill.paymentStatus.slice(1)}</span>`;
  document.getElementById('deliveryBadge').innerHTML =
    `<span class="badge badge-${currentBill.deliveryStatus}">${currentBill.deliveryStatus.charAt(0).toUpperCase() + currentBill.deliveryStatus.slice(1)}</span>`;

  // Items table
  const itemsBody = document.getElementById('viewItemsBody');
  if (itemsBody) {
    itemsBody.innerHTML = currentBill.items.map(item => `
      <tr>
        <td>${item.service}</td>
        <td style="text-align:center">${item.qty}</td>
        <td style="text-align:right">${QDC.formatCurrency(item.price)}</td>
        <td style="text-align:right"><strong>${QDC.formatCurrency(item.total)}</strong></td>
      </tr>
    `).join('');
  }

  // Totals
  document.getElementById('viewSubtotal').textContent = QDC.formatCurrency(currentBill.subtotal);
  document.getElementById('viewTax').textContent = `${QDC.formatCurrency(currentBill.taxAmount)} (${currentBill.taxPercent}%)`;
  document.getElementById('viewGrandTotal').textContent = QDC.formatCurrency(currentBill.grandTotal);
  document.getElementById('viewAmountPaid').textContent = QDC.formatCurrency(currentBill.amountPaid);

  const balance = currentBill.grandTotal - currentBill.amountPaid;
  document.getElementById('viewBalance').textContent = QDC.formatCurrency(balance);
  document.getElementById('viewBalance').style.color = balance > 0 ? 'var(--danger)' : 'var(--success)';

  // Delivery
  document.getElementById('viewDeliveryDate').textContent = QDC.formatDate(currentBill.deliveryDate);

  // Notes
  if (currentBill.notes) {
    document.getElementById('viewNotes').textContent = currentBill.notes;
    document.getElementById('notesSection').style.display = 'block';
  }
}

function toggleEdit() {
  isEditing = !isEditing;
  const editPanel = document.getElementById('editPanel');
  const editBtn = document.getElementById('editBtn');

  if (isEditing) {
    editBtn.innerHTML = '✕ Cancel';
    editBtn.className = 'btn btn-secondary btn-sm';
    editPanel.style.display = 'block';

    // Populate edit fields
    document.getElementById('editPaymentStatus').value = currentBill.paymentStatus;
    document.getElementById('editDeliveryStatus').value = currentBill.deliveryStatus;
    document.getElementById('editAmountPaid').value = currentBill.amountPaid;
    document.getElementById('editNotes').value = currentBill.notes || '';
  } else {
    editBtn.innerHTML = '✏️ Edit';
    editBtn.className = 'btn btn-primary btn-sm';
    editPanel.style.display = 'none';
  }
}

function saveBill() {
  const paymentStatus = document.getElementById('editPaymentStatus').value;
  const deliveryStatus = document.getElementById('editDeliveryStatus').value;
  const amountPaid = parseFloat(document.getElementById('editAmountPaid').value) || 0;
  const notes = document.getElementById('editNotes').value;

  const result = QDC.updateBill(currentBill.id, {
    paymentStatus,
    deliveryStatus,
    amountPaid,
    notes
  });

  if (result.success) {
    currentBill = result.bill;
    renderBill();
    toggleEdit();
    showToast('success', 'Bill Updated', `Bill ${currentBill.billNumber} has been updated`);
  } else {
    showToast('error', 'Error', result.error);
  }
}
