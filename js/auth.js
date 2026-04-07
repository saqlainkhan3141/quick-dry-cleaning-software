// ============================================
// AUTH - Login Page Logic
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  // If already logged in, redirect
  const user = QDC.getCurrentUser();
  if (user) {
    window.location.href = user.role === 'admin' ? 'admin.html' : 'manager.html';
    return;
  }

  const form = document.getElementById('loginForm');
  const emailInput = document.getElementById('loginEmail');
  const passwordInput = document.getElementById('loginPassword');
  const submitBtn = document.getElementById('loginBtn');
  const errorMsg = document.getElementById('loginError');
  const demoHints = document.getElementById('demoHints');

  // Show demo credentials
  if (demoHints) {
    demoHints.innerHTML = `
      <div style="margin-top: 24px; padding: 16px; background: #f0f9ff; border-radius: 8px; border: 1px solid #bfdbfe;">
        <p style="font-size: 0.75rem; font-weight: 600; color: #1e40af; margin-bottom: 8px;">🔑 Demo Credentials</p>
        <div style="font-size: 0.75rem; color: #475569; line-height: 1.8;">
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 4px 0; border-bottom: 1px solid #e2e8f0;">
            <span><strong>Admin:</strong> admin@quickdry.com</span>
            <button class="demo-fill-btn" onclick="fillDemo('admin@quickdry.com', 'admin123')" style="padding: 2px 10px; background: #2563eb; color: white; border: none; border-radius: 4px; font-size: 0.6875rem; cursor: pointer;">Fill</button>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 4px 0; border-bottom: 1px solid #e2e8f0;">
            <span><strong>Manager 1:</strong> manager1@quickdry.com</span>
            <button class="demo-fill-btn" onclick="fillDemo('manager1@quickdry.com', 'mgr123')" style="padding: 2px 10px; background: #2563eb; color: white; border: none; border-radius: 4px; font-size: 0.6875rem; cursor: pointer;">Fill</button>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 4px 0;">
            <span><strong>Manager 2:</strong> manager2@quickdry.com</span>
            <button class="demo-fill-btn" onclick="fillDemo('manager2@quickdry.com', 'mgr123')" style="padding: 2px 10px; background: #2563eb; color: white; border: none; border-radius: 4px; font-size: 0.6875rem; cursor: pointer;">Fill</button>
          </div>
        </div>
      </div>
    `;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    if (!email || !password) {
      showError('Please enter both email and password');
      return;
    }

    // Show loading
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner"></span> Signing in...';

    setTimeout(() => {
      const result = QDC.login(email, password);

      if (result.success) {
        window.location.href = result.user.role === 'admin' ? 'admin.html' : 'manager.html';
      } else {
        showError(result.error);
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Sign In';
      }
    }, 800);
  });

  function showError(msg) {
    if (errorMsg) {
      errorMsg.textContent = msg;
      errorMsg.style.display = 'block';
    }
  }
});

function fillDemo(email, password) {
  document.getElementById('loginEmail').value = email;
  document.getElementById('loginPassword').value = password;
}
