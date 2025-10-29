document.addEventListener('DOMContentLoaded', () => {
  function getStore(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  }
  function setStore(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  const itemsList = document.getElementById('items-list');
  const items = getStore('menuItems', []);
  const waNumberInput = document.getElementById('wa-number');
  waNumberInput.value = getStore('waNumber', '') || '';

  function renderItems() {
    itemsList.innerHTML = '';
    items.forEach((it, idx) => {
      const card = document.createElement('div');
      card.className = 'card item-card';
      card.innerHTML = `
        <img src="${it.image}" alt="${it.name}" />
        <div class="item-meta">
          <div>
            <div><strong>${it.name}</strong></div>
            <div class="small">LYD <span class="price">${Number(it.price).toFixed(2)}</span></div>
          </div>
          <button class="btn danger" data-idx="${idx}">حذف</button>
        </div>
      `;
      itemsList.appendChild(card);
      card.querySelector('button').addEventListener('click', (e) => {
        const i = parseInt(e.currentTarget.getAttribute('data-idx'), 10);
        items.splice(i, 1);
        setStore('menuItems', items);
        renderItems();
      });
    });
  }
  renderItems();

  async function fileToResizedDataURL(file, maxW = 480, quality = 0.8) {
    if (!file) return '';
    const img = new Image();
    const fr = new FileReader();
    const loaded = new Promise((resolve, reject) => {
      fr.onload = () => { img.src = fr.result; };
      img.onload = () => resolve();
      img.onerror = reject;
    });
    fr.readAsDataURL(file);
    await loaded;
    const canvas = document.createElement('canvas');
    const ratio = img.width / img.height;
    canvas.width = Math.min(maxW, img.width);
    canvas.height = Math.round(canvas.width / ratio);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', quality);
  }

  document.getElementById('add-item').addEventListener('click', async () => {
    const name = document.getElementById('item-name').value.trim();
    const price = document.getElementById('item-price').value;
    const file = document.getElementById('item-image').files[0];
    if (!name || !price || !file) {
      alert('يرجى إدخال اسم الصنف والسعر وإرفاق صورة.');
      return;
    }
    const image = await fileToResizedDataURL(file);
    items.push({ name, price: Number(price), image });
    setStore('menuItems', items);
    document.getElementById('item-name').value = '';
    document.getElementById('item-price').value = '';
    document.getElementById('item-image').value = '';
    renderItems();
  });

  document.getElementById('save-wa').addEventListener('click', () => {
    const num = waNumberInput.value.trim();
    if (!/^\d{10,15}$/.test(num)) {
      alert('يرجى إدخال رقم واتساب صحيح بدون مسافات.');
      return;
    }
    setStore('waNumber', num);
    alert('تم حفظ رقم واتساب.');
  });

  function encodeData(obj) {
    const json = JSON.stringify(obj);
    const safe = encodeURIComponent(json);
    const base64 = btoa(unescape(safe));
    return base64;
  }

  const exportBtn = document.getElementById('export-link');
  const copyBtn = document.getElementById('copy-link');
  const openLink = document.getElementById('open-link');
  const output = document.getElementById('export-output');

  exportBtn.addEventListener('click', () => {
    const profile = getStore('restaurantProfile', null);
    const wa = getStore('waNumber', '');
    if (!profile) { alert('يرجى إنشاء حساب مطعم أولاً.'); return; }
    if (!wa) { alert('يرجى حفظ رقم واتساب قبل التصدير.'); return; }
    if (!items.length) { alert('أضف بعض الأصناف قبل التصدير.'); return; }
    const payload = {
      restaurant: profile.restaurant,
      items,
      wa
    };
    const data = encodeData(payload);
    const url = `${location.origin}${location.pathname.replace('menu_manager.html','')}menu.html?data=${data}`;
    output.value = url;
    openLink.href = url;
  });

  copyBtn.addEventListener('click', async () => {
    if (!output.value) { alert('قم بإنشاء الرابط أولاً.'); return; }
    try {
      await navigator.clipboard.writeText(output.value);
      alert('تم نسخ الرابط.');
    } catch {
      output.select();
      document.execCommand('copy');
      alert('تم نسخ الرابط (طريقة بديلة).');
    }
  });
});