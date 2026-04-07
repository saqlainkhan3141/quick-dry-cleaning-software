// ============================================
// QUICK DRY CLEANING SOFTWARE - FIREBASE CONFIG
// Uses localStorage as demo database
// ============================================

const QDC = {
  // ---- DEMO DATABASE (localStorage) ----
  db: {
    get(key) {
      try {
        return JSON.parse(localStorage.getItem(`qdc_${key}`)) || null;
      } catch { return null; }
    },
    set(key, value) {
      localStorage.setItem(`qdc_${key}`, JSON.stringify(value));
    },
    remove(key) {
      localStorage.removeItem(`qdc_${key}`);
    }
  },

  // ---- DEMO USERS ----
  defaultUsers: [
    { id: 'admin1', email: 'admin@quickdry.com', password: 'admin123', name: 'Admin User', role: 'admin', outlet: 'All Outlets' },
    { id: 'mgr1', email: 'manager1@quickdry.com', password: 'mgr123', name: 'Rahul Sharma', role: 'manager', outlet: 'Outlet 1 - Andheri West' },
    { id: 'mgr2', email: 'manager2@quickdry.com', password: 'mgr123', name: 'Priya Patel', role: 'manager', outlet: 'Outlet 2 - Bandra East' },
    { id: 'mgr3', email: 'manager3@quickdry.com', password: 'mgr123', name: 'Amit Kumar', role: 'manager', outlet: 'Outlet 3 - Juhu' },
    { id: 'mgr4', email: 'manager4@quickdry.com', password: 'mgr123', name: 'Neha Singh', role: 'manager', outlet: 'Outlet 4 - Powai' },
    { id: 'mgr5', email: 'manager5@quickdry.com', password: 'mgr123', name: 'Vikram Reddy', role: 'manager', outlet: 'Outlet 5 - Malad West' },
  ],

  // ---- OUTLETS ----
  defaultOutlets: [
    { id: 'out1', name: 'Outlet 1 - Andheri West', prefix: 'ANH', address: 'Shop 5, Link Road, Andheri West, Mumbai' },
    { id: 'out2', name: 'Outlet 2 - Bandra East', prefix: 'BND', address: '12, Hill Road, Bandra East, Mumbai' },
    { id: 'out3', name: 'Outlet 3 - Juhu', prefix: 'JHU', address: '8A, Juhu Tara Road, Juhu, Mumbai' },
    { id: 'out4', name: 'Outlet 4 - Powai', prefix: 'PWI', address: 'Unit 3, Hiranandani Gardens, Powai' },
    { id: 'out5', name: 'Outlet 5 - Malad West', prefix: 'MLD', address: '22, SV Road, Malad West, Mumbai' },
  ],

  // ---- SERVICES ----
  defaultServices: [
    { id: 's1', name: 'Dry Clean - Shirt', price: 80 },
    { id: 's2', name: 'Dry Clean - Trouser', price: 90 },
    { id: 's3', name: 'Dry Clean - Suit (2pc)', price: 350 },
    { id: 's4', name: 'Dry Clean - Suit (3pc)', price: 450 },
    { id: 's5', name: 'Dry Clean - Saree', price: 200 },
    { id: 's6', name: 'Dry Clean - Lehenga', price: 500 },
    { id: 's7', name: 'Dry Clean - Jacket/Blazer', price: 250 },
    { id: 's8', name: 'Dry Clean - Coat', price: 300 },
    { id: 's9', name: 'Wash & Fold (per kg)', price: 60 },
    { id: 's10', name: 'Wash & Iron (per kg)', price: 80 },
    { id: 's11', name: 'Iron Only - Shirt', price: 20 },
    { id: 's12', name: 'Iron Only - Trouser', price: 25 },
    { id: 's13', name: 'Iron Only - Saree', price: 40 },
    { id: 's14', name: 'Starch Treatment', price: 30 },
    { id: 's15', name: 'Curtain Cleaning (per panel)', price: 150 },
    { id: 's16', name: 'Carpet Cleaning (per sq ft)', price: 15 },
    { id: 's17', name: 'Shoe Cleaning', price: 200 },
    { id: 's18', name: 'Bag Cleaning', price: 300 },
    { id: 's19', name: 'Blanket / Comforter', price: 350 },
    { id: 's20', name: 'Wedding Dress', price: 800 },
  ],

  // ---- INIT ----
  init() {
    if (!this.db.get('users')) {
      this.db.set('users', this.defaultUsers);
    }
    if (!this.db.get('outlets')) {
      this.db.set('outlets', this.defaultOutlets);
    }
    if (!this.db.get('services')) {
      this.db.set('services', this.defaultServices);
    }
    if (!this.db.get('bills')) {
      this.db.set('bills', this.generateDemoBills());
    }
    if (!this.db.get('billCounter')) {
      this.db.set('billCounter', { ANH: 42, BND: 35, JHU: 28, PWI: 19, MLD: 23 });
    }
  },

  // ---- RESET DEMO DATA ----
  reset() {
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith('qdc_')) {
        localStorage.removeItem(key);
      }
    });
    this.init();
    showToast('success', 'Demo data refreshed!');
    setTimeout(() => window.location.reload(), 1000);
  },

  // ---- GENERATE DEMO BILLS ----
  generateDemoBills() {
    const bills = [];
    const customers = [
      { name: 'Anil Kapoor', phone: '9876543210' },
      { name: 'Sunita Mehta', phone: '9876543211' },
      { name: 'Raj Malhotra', phone: '9876543212' },
      { name: 'Kavita Joshi', phone: '9876543213' },
      { name: 'Deepak Verma', phone: '9876543214' },
      { name: 'Sonia Gandhi', phone: '9876543215' },
      { name: 'Manoj Tiwari', phone: '9876543216' },
      { name: 'Pooja Bhatt', phone: '9876543217' },
      { name: 'Ravi Shankar', phone: '9876543218' },
      { name: 'Meena Kumari', phone: '9876543219' },
      { name: 'Ashok Kumar', phone: '9876543220' },
      { name: 'Nisha Agarwal', phone: '9876543221' },
      { name: 'Suresh Raina', phone: '9876543222' },
      { name: 'Preeti Zinta', phone: '9876543223' },
      { name: 'Gaurav Tandon', phone: '9876543224' },
    ];

    const statuses = ['paid', 'unpaid', 'partial'];
    const deliveryStatuses = ['pending', 'ready', 'delivered'];
    const services = this.defaultServices;
    const outlets = this.defaultOutlets;
    const managers = this.defaultUsers.filter(u => u.role === 'manager');

    for (let i = 0; i < 50; i++) {
      const outlet = outlets[i % outlets.length];
      const manager = managers[i % managers.length];
      const customer = customers[i % customers.length];
      const numItems = Math.floor(Math.random() * 4) + 1;

      const items = [];
      const usedServices = new Set();
      for (let j = 0; j < numItems; j++) {
        let svc;
        do {
          svc = services[Math.floor(Math.random() * services.length)];
        } while (usedServices.has(svc.id));
        usedServices.add(svc.id);
        const qty = Math.floor(Math.random() * 3) + 1;
        items.push({
          serviceId: svc.id,
          service: svc.name,
          qty,
          price: svc.price,
          total: svc.price * qty
        });
      }

      const subtotal = items.reduce((sum, it) => sum + it.total, 0);
      const taxPercent = 18;
      const taxAmount = Math.round(subtotal * taxPercent / 100);
      const grandTotal = subtotal + taxAmount;
      const paymentStatus = statuses[Math.floor(Math.random() * statuses.length)];
      const amountPaid = paymentStatus === 'paid' ? grandTotal : paymentStatus === 'partial' ? Math.round(grandTotal * 0.5) : 0;

      const daysAgo = Math.floor(Math.random() * 30);
      const created = new Date();
      created.setDate(created.getDate() - daysAgo);

      const deliveryDate = new Date(created);
      deliveryDate.setDate(deliveryDate.getDate() + 3);

      const deliveryStatus = daysAgo > 5 ? 'delivered' : daysAgo > 2 ? 'ready' : 'pending';

      const counter = 50 - i;
      bills.push({
        id: `bill_${Date.now()}_${i}`,
        billNumber: `${outlet.prefix}-${String(counter).padStart(5, '0')}`,
        outletId: outlet.id,
        outletName: outlet.name,
        managerId: manager.id,
        managerName: manager.name,
        customer: { name: customer.name, phone: customer.phone },
        items,
        subtotal,
        taxPercent,
        taxAmount,
        grandTotal,
        paymentStatus,
        amountPaid,
        deliveryDate: deliveryDate.toISOString(),
        deliveryStatus,
        notes: '',
        createdAt: created.toISOString(),
        updatedAt: created.toISOString()
      });
    }

    return bills;
  },

  // ---- AUTH ----
  login(email, password) {
    const users = this.db.get('users') || [];
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      this.db.set('currentUser', user);
      return { success: true, user };
    }
    return { success: false, error: 'Invalid email or password' };
  },

  logout() {
    this.db.remove('currentUser');
    window.location.href = 'index.html';
  },

  getCurrentUser() {
    return this.db.get('currentUser');
  },

  requireAuth(requiredRole) {
    const user = this.getCurrentUser();
    if (!user) {
      window.location.href = 'index.html';
      return null;
    }
    if (requiredRole && user.role !== requiredRole) {
      window.location.href = user.role === 'admin' ? 'admin.html' : 'manager.html';
      return null;
    }
    return user;
  },

  // ---- BILLS CRUD ----
  getBills(filters = {}) {
    let bills = this.db.get('bills') || [];

    if (filters.outletId) {
      bills = bills.filter(b => b.outletId === filters.outletId);
    }
    if (filters.managerId) {
      bills = bills.filter(b => b.managerId === filters.managerId);
    }
    if (filters.paymentStatus) {
      bills = bills.filter(b => b.paymentStatus === filters.paymentStatus);
    }
    if (filters.deliveryStatus) {
      bills = bills.filter(b => b.deliveryStatus === filters.deliveryStatus);
    }
    if (filters.search) {
      const s = filters.search.toLowerCase();
      bills = bills.filter(b =>
        b.billNumber.toLowerCase().includes(s) ||
        b.customer.name.toLowerCase().includes(s) ||
        b.customer.phone.includes(s)
      );
    }
    if (filters.dateFrom) {
      bills = bills.filter(b => new Date(b.createdAt) >= new Date(filters.dateFrom));
    }
    if (filters.dateTo) {
      const to = new Date(filters.dateTo);
      to.setHours(23, 59, 59);
      bills = bills.filter(b => new Date(b.createdAt) <= to);
    }

    // Sort newest first
    bills.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return bills;
  },

  getBillById(billId) {
    const bills = this.db.get('bills') || [];
    return bills.find(b => b.id === billId);
  },

  createBill(billData) {
    const bills = this.db.get('bills') || [];
    const counters = this.db.get('billCounter') || {};

    const outlets = this.db.get('outlets') || [];
    const outlet = outlets.find(o => o.id === billData.outletId);
    if (!outlet) return { success: false, error: 'Invalid outlet' };

    const prefix = outlet.prefix;
    counters[prefix] = (counters[prefix] || 0) + 1;
    const billNumber = `${prefix}-${String(counters[prefix]).padStart(5, '0')}`;

    const newBill = {
      id: `bill_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      billNumber,
      ...billData,
      outletName: outlet.name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    bills.unshift(newBill);
    this.db.set('bills', bills);
    this.db.set('billCounter', counters);

    return { success: true, bill: newBill };
  },

  updateBill(billId, updates) {
    const bills = this.db.get('bills') || [];
    const index = bills.findIndex(b => b.id === billId);
    if (index === -1) return { success: false, error: 'Bill not found' };

    bills[index] = { ...bills[index], ...updates, updatedAt: new Date().toISOString() };
    this.db.set('bills', bills);

    return { success: true, bill: bills[index] };
  },

  deleteBill(billId) {
    const bills = this.db.get('bills') || [];
    const filtered = bills.filter(b => b.id !== billId);
    this.db.set('bills', filtered);
    return { success: true };
  },

  // ---- STATS ----
  getStats(outletId = null) {
    let bills = this.getBills(outletId ? { outletId } : {});
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayBills = bills.filter(b => new Date(b.createdAt) >= today);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekBills = bills.filter(b => new Date(b.createdAt) >= weekAgo);

    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthBills = bills.filter(b => new Date(b.createdAt) >= monthStart);

    return {
      totalBills: bills.length,
      todayBills: todayBills.length,
      todayRevenue: todayBills.reduce((s, b) => s + b.grandTotal, 0),
      weekRevenue: weekBills.reduce((s, b) => s + b.grandTotal, 0),
      monthRevenue: monthBills.reduce((s, b) => s + b.grandTotal, 0),
      totalRevenue: bills.reduce((s, b) => s + b.grandTotal, 0),
      pendingPayments: bills.filter(b => b.paymentStatus !== 'paid').reduce((s, b) => s + (b.grandTotal - b.amountPaid), 0),
      unpaidCount: bills.filter(b => b.paymentStatus === 'unpaid').length,
      pendingDelivery: bills.filter(b => b.deliveryStatus === 'pending').length,
      readyForPickup: bills.filter(b => b.deliveryStatus === 'ready').length,
    };
  },

  // ---- HELPERS ----
  getOutlets() {
    return this.db.get('outlets') || [];
  },

  getServices() {
    return this.db.get('services') || [];
  },

  getUsers() {
    return this.db.get('users') || [];
  },

  getOutletById(id) {
    return this.getOutlets().find(o => o.id === id);
  },

  formatCurrency(amount) {
    return '₹' + Number(amount).toLocaleString('en-IN');
  },

  formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  },

  formatDateTime(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  },

  timeAgo(dateStr) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return this.formatDate(dateStr);
  }
};

// Initialize
QDC.init();
