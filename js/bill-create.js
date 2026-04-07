// ============================================
// BILL CREATION
// ============================================

let billItems = [];

document.addEventListener('DOMContentLoaded', () => {
  const user = QDC.getCurrentUser();
  if (!user) { window.location.href = 'index.html'; return; }

  setupSidebar(user);

  // Pre-fill delivery date (3 days from now)
  const deliveryInput = document.getElementById('deliveryDate');
  if (deliveryInput) {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    deliveryInput.value = d.toISOString().split('T')[0];
  }

  // If manager, lock outlet
  if (user.role === 'manager') {
    const outletSelect = document.getElementById('outletSelect');
    const outlets = QDC.getOutlets();
    const outlet = outlets.find(o => o.name === user.outlet);
    if (outletSelect && outlet) {
      outletSelect.innerHTML = `<option value="${outlet.id}">${outlet.name}</option>`;
      outletSelect.disabled = true;
    }
  } else {
    // Admin can pick an outlet
    const outletSelect = document.getElementById('outletSelect');
    if (outletSelect) {
      const outlets = QDC.getOutlets();
      outletSelect.innerHTML = `<option value="">Select Outlet</option>` +
        outlets.map(o => `<option value="${o.id}">${o.name}</option>`).join('');
    }
  }

  // Populate service dropdown template
  addBillItem();

  // Add item button
  document.getElementById('addItemBtn')?.addEventListener('click', addBillItem);

  // Submit
  document.getElementById('billForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    submitBill();
  });
});

function addBillItem() {
  const services = QDC.getServices();
  const tbody = document.getElementById('itemsTableBody');
  if (!tbody) return;

  const index = billItems.length;
  billItems.push({ serviceId: '', service: '', qty: 1, price: 0, total: 0 });

  const row = document.createElement('tr');
  row.id = `item-row-${index}`;
  row.innerHTML = `
    <td>
      <select id="item-service-${index}" onchange="updateItemService(${index})">
        <option value="">Select Service</option>
        ${services.map(s => `<option value="${s.id}" data-price="${s.price}">${s.name} (₹${s.price})</option>`).join('')}
        <option value="custom">Custom Item</option>
      </select>
    </td>
    <td>
      <input type="text" id="item-name-${index}" placeholder="Service name" style="display:none" onchange="updateItemName(${index})">
    </td>
    <td>
      <input type="number" id="item-qty-${index}" value="1" min="1" onchange="updateItemQty(${index})" style="width: 70px">
    </td>
    <td>
      <input type="number" id="item-price-${index}" value="0" min="0" onchange="updateItemPrice(${index})" style="width: 100px">
    </td>
    <td>
      <strong id="item-total-${index}">₹0</strong>
    </td>
    <td>
      <button type="button" class="remove-item-btn" onclick="removeItem(${index})">×</button>
    </td>
  `;

  tbody.appendChild(row);
}

function updateItemService(index) {
  const select = document.getElementById(`item-service-${index}`);
  const nameInput = document.getElementById(`item-name-${index}`);
  const priceInput = document.getElementById(`item-price-${index}`);

  if (select.value === 'custom') {
    nameInput.style.display = 'block';
    nameInput.focus();
    billItems[index].serviceId = 'custom';
    billItems[index].service = '';
  } else {
    nameInput.style.display = 'none';
    const option = select.selectedOptions[0];
    const price = parseFloat(option.dataset.price) || 0;
    billItems[index].serviceId = select.value;
    billItems[index].service = option.textContent.split(' (₹')[0];
    billItems[index].price = price;
    priceInput.value = price;
  }

  recalcItem(index);
}

function updateItemName(index) {
  const nameInput = document.getElementById(`item-name-${index}`);
  billItems[index].service = nameInput.value;
}

function updateItemQty(index) {
  const qty = parseInt(document.getElementById(`item-qty-${index}`).value) || 1;
  billItems[index].qty = qty;
  recalcItem(index);
}

function updateItemPrice(index) {
  const price = parseFloat(document.getElementById(`item-price-${index}`).value) || 0;
  billItems[index].price = price;
  recalcItem(index);
}

function recalcItem(index) {
  const item = billItems[index];
  item.total = item.qty * item.price;
  document.getElementById(`item-total-${index}`).textContent = QDC.formatCurrency(item.total);
  recalcTotals();
}

function removeItem(index) {
  const row = document.getElementById(`item-row-${index}`);
  if (row) row.remove();
  billItems[index] = null;
  recalcTotals();
}

function recalcTotals() {
  const activeItems = billItems.filter(i => i !== null && i.serviceId);
  const subtotal = activeItems.reduce((s, i) => s + i.total, 0);
  const taxPercent = parseFloat(document.getElementById('taxPercent')?.value) || 18;
  const taxAmount = Math.round(subtotal * taxPercent / 100);
  const grandTotal = subtotal + taxAmount;

  document.getElementById('subtotalDisplay').textContent = QDC.formatCurrency(subtotal);
  document.getElementById('taxDisplay').textContent = QDC.formatCurrency(taxAmount);
  document.getElementById('grandTotalDisplay').textContent = QDC.formatCurrency(grandTotal);
}

function submitBill() {
  const user = QDC.getCurrentUser();
  const outletId = document.getElementById('outletSelect').value;
  const customerName = document.getElementById('customerName').value.trim();
  const customerPhone = document.getElementById('customerPhone').value.trim();
  const deliveryDate = document.getElementById('deliveryDate').value;
  const paymentStatus = document.getElementById('paymentStatus').value;
  const notes = document.getElementById('billNotes')?.value || '';

  // Validation
  if (!outletId) { showToast('error', 'Please select an outlet'); return; }
  if (!customerName) { showToast('error', 'Please enter customer name'); return; }
  if (!customerPhone) { showToast('error', 'Please enter customer phone'); return; }

  const activeItems = billItems.filter(i => i !== null && i.serviceId && i.service);
  if (activeItems.length === 0) { showToast('error', 'Please add at least one item'); return; }

  const subtotal = activeItems.reduce((s, i) => s + i.total, 0);
  const taxPercent = parseFloat(document.getElementById('taxPercent')?.value) || 18;
  const taxAmount = Math.round(subtotal * taxPercent / 100);
  const grandTotal = subtotal + taxAmount;

  const amountPaid = paymentStatus === 'paid' ? grandTotal : paymentStatus === 'partial' ? Math.round(grandTotal * 0.5) : 0;

  const billData = {
    outletId,
    managerId: user.id,
    managerName: user.name,
    customer: { name: customerName, phone: customerPhone },
    items: activeItems.map(i => ({
      serviceId: i.serviceId,
      service: i.service,
      qty: i.qty,
      price: i.price,
      total: i.total
    })),
    subtotal,
    taxPercent,
    taxAmount,
    grandTotal,
    paymentStatus,
    amountPaid,
    deliveryDate: new Date(deliveryDate).toISOString(),
    deliveryStatus: 'pending',
    notes
  };

  const result = QDC.createBill(billData);
  if (result.success) {
    showToast('success', 'Bill Created!', `Bill ${result.bill.billNumber} has been created`);
    setTimeout(() => {
      sessionStorage.setItem('viewBillId', result.bill.id);
      window.location.href = `bill-view.html?id=${result.bill.id}&from=${user.role === 'admin' ? 'admin' : 'manager'}`;
    }, 1000);
  } else {
    showToast('error', 'Error', result.error);
  }
}
