document.addEventListener('DOMContentLoaded', () => {
  function getStore(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  }
  function setStore(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  const info = document.getElementById('restaurant-info');
  const profile = getStore('restaurantProfile', null);
  if (!profile) {
    info.textContent = 'لم يتم العثور على حساب مطعم. يرجى إنشاء حساب.';
  } else {
    info.textContent = `اسم المطعم: ${profile.restaurant} — المدير: ${profile.username} — الهاتف: ${profile.phone}`;
  }

  const adminsList = document.getElementById('admins-list');
  function renderAdmins() {
    const admins = getStore('admins', []);
    adminsList.innerHTML = '';
    admins.forEach((a, idx) => {
      const div = document.createElement('div');
      div.className = 'card item-card';
      div.innerHTML = `
        <div class="item-meta">
          <div>
            <div><strong>${a.name}</strong></div>
            <div class="small">${a.phone}</div>
          </div>
          <button class="btn danger" data-idx="${idx}">حذف</button>
        </div>
      `;
      adminsList.appendChild(div);
      div.querySelector('button').addEventListener('click', (e) => {
        const i = parseInt(e.currentTarget.getAttribute('data-idx'), 10);
        const list = getStore('admins', []);
        list.splice(i, 1);
        setStore('admins', list);
        renderAdmins();
      });
    });
  }
  renderAdmins();

  document.getElementById('add-admin').addEventListener('click', () => {
    const name = document.getElementById('adm-name').value.trim();
    const phone = document.getElementById('adm-phone').value.trim();
    const password = document.getElementById('adm-password').value;
    if (!name || !phone || !password) {
      alert('يرجى تعبئة الحقول لإضافة الإداري.');
      return;
    }
    if (!/^\d{10,15}$/.test(phone)) {
      alert('يرجى إدخال رقم هاتف صحيح بدون مسافات.');
      return;
    }
    const admins = getStore('admins', []);
    if (admins.some(a => a.phone === phone)) {
      alert('هذا الرقم موجود مسبقاً ضمن الإداريين.');
      return;
    }
    admins.push({ name, phone, password });
    setStore('admins', admins);
    document.getElementById('adm-name').value = '';
    document.getElementById('adm-phone').value = '';
    document.getElementById('adm-password').value = '';
    renderAdmins();
  });
});