document.addEventListener('DOMContentLoaded', () => {
  const tabLogin = document.getElementById('tab-login');
  const tabRegister = document.getElementById('tab-register');
  const loginView = document.getElementById('login-view');
  const registerView = document.getElementById('register-view');

  tabLogin.addEventListener('click', () => {
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
    loginView.style.display = 'block';
    registerView.style.display = 'none';
  });
  tabRegister.addEventListener('click', () => {
    tabRegister.classList.add('active');
    tabLogin.classList.remove('active');
    registerView.style.display = 'block';
    loginView.style.display = 'none';
  });

  const loginBtn = document.getElementById('login-btn');
  const registerBtn = document.getElementById('register-btn');

  function getStore(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  }
  function setStore(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  registerBtn.addEventListener('click', () => {
    const username = document.getElementById('reg-username').value.trim();
    const restaurant = document.getElementById('reg-restaurant').value.trim();
    const phone = document.getElementById('reg-phone').value.trim();
    const password = document.getElementById('reg-password').value;

    if (!username || !restaurant || !phone || !password) {
      alert('يرجى تعبئة كل الحقول لإنشاء الحساب.');
      return;
    }
    if (!/^\d{10,15}$/.test(phone)) {
      alert('يرجى إدخال رقم هاتف صحيح بدون مسافات وبصيغة دولية إن أمكن.');
      return;
    }

    const profile = { username, restaurant, phone, password };
    setStore('restaurantProfile', profile);

    const admins = getStore('admins', []);
    const exists = admins.find(a => a.phone === phone);
    if (!exists) {
      admins.push({ name: username, phone, password });
    }
    setStore('admins', admins);

    sessionStorage.setItem('loggedIn', 'true');
    window.location.href = './admin.html';
  });

  loginBtn.addEventListener('click', () => {
    const phone = document.getElementById('login-phone').value.trim();
    const password = document.getElementById('login-password').value;
    if (!phone || !password) {
      alert('يرجى إدخال رقم الهاتف وكلمة السر.');
      return;
    }
    const profile = getStore('restaurantProfile', null);
    const admins = getStore('admins', []);

    const isMain = profile && profile.phone === phone && profile.password === password;
    const isAdmin = admins.some(a => a.phone === phone && a.password === password);

    if (isMain || isAdmin) {
      sessionStorage.setItem('loggedIn', 'true');
      window.location.href = './admin.html';
    } else {
      alert('بيانات الدخول غير صحيحة.');
    }
  });
});