document.addEventListener('DOMContentLoaded', () => {
  const itemsEl = document.getElementById('items');
  const restNameEl = document.getElementById('rest-name');
  const cartBtn = document.getElementById('cart-btn');
  const backdrop = document.getElementById('backdrop');
  const modal = document.getElementById('checkout-modal');
  const confirmBtn = document.getElementById('confirm-order');
  const closeBtn = document.getElementById('close-modal');

  function decodeData(str) {
    try {
      const json = decodeURIComponent(escape(atob(str)));
      return JSON.parse(json);
    } catch (e) {
      alert('رابط غير صالح أو بيانات تالفة.');
      return null;
    }
  }

  const params = new URLSearchParams(location.search);
  const dataParam = params.get('data');
  if (!dataParam) {
    alert('لا توجد بيانات قائمة في الرابط.');
    return;
  }
  const payload = decodeData(dataParam);
  if (!payload) return;
  const { restaurant, items, wa } = payload;
  restNameEl.textContent = `قائمة: ${restaurant}`;

  const cart = [];
  function updateCartBadge() {
    const count = cart.reduce((a, c) => a + c.qty, 0);
    const total = cart.reduce((a, c) => a + c.qty * c.price, 0);
    cartBtn.textContent = `سلة (${count}) — LYD ${total.toFixed(2)}`;
  }

  function addToCart(item) {
    const existing = cart.find(c => c.name === item.name);
    if (existing) existing.qty += 1; else cart.push({ name: item.name, price: Number(item.price), qty: 1 });
    updateCartBadge();
  }

  function renderItems() {
    itemsEl.innerHTML = '';
    items.forEach(it => {
      const card = document.createElement('div');
      card.className = 'card item-card';
      card.innerHTML = `
        <img src="${it.image}" alt="${it.name}" />
        <div class="item-meta">
          <div>
            <div><strong>${it.name}</strong></div>
            <div class="small">LYD <span class="price">${Number(it.price).toFixed(2)}</span></div>
          </div>
          <button class="btn" data-name="${it.name}">أضف للسلة</button>
        </div>
      `;
      itemsEl.appendChild(card);
      card.querySelector('button').addEventListener('click', () => addToCart(it));
    });
  }
  renderItems();
  updateCartBadge();

  function openModal() {
    if (cart.length === 0) { alert('سلتك فارغة.'); return; }
    backdrop.classList.add('show');
    modal.classList.add('show');
  }
  function closeModal() {
    backdrop.classList.remove('show');
    modal.classList.remove('show');
  }

  cartBtn.addEventListener('click', openModal);
  closeBtn.addEventListener('click', closeModal);
  backdrop.addEventListener('click', closeModal);

  function formatOrderText({ name, location, phone, type }) {
    const lines = [];
    lines.push(`مطعم: ${restaurant}`);
    lines.push('—');
    lines.push('تفاصيل السلة:');
    cart.forEach(c => lines.push(`• ${c.name} x${c.qty} — LYD ${(c.qty * c.price).toFixed(2)}`));
    const total = cart.reduce((a, c) => a + c.qty * c.price, 0);
    lines.push(`الإجمالي: LYD ${total.toFixed(2)}`);
    lines.push('—');
    lines.push(`الاسم: ${name}`);
    lines.push(`المكان: ${location}`);
    lines.push(`الرقم: ${phone}`);
    lines.push(`نوع الطلب: ${type}`);
    return lines.join('\n');
  }

  function sendToWhatsApp(text) {
    const msg = encodeURIComponent(text);
    const number = wa.replace(/\D/g, '');
    const url = `https://wa.me/${number}?text=${msg}`;
    window.open(url, '_blank');
  }

  confirmBtn.addEventListener('click', () => {
    const name = document.getElementById('cust-name').value.trim();
    const location = document.getElementById('cust-location').value.trim();
    const phone = document.getElementById('cust-phone').value.trim();
    const type = document.getElementById('order-type').value;
    if (!name || !location || !phone || !type) {
      alert('يرجى تعبئة كل البيانات.');
      return;
    }
    const text = formatOrderText({ name, location, phone, type });
    sendToWhatsApp(text);
    closeModal();
  });
});