// Navigation logic
const navLinks = document.querySelectorAll('.nav-link');
const pages = document.querySelectorAll('.page');
const bannerText = document.getElementById('banner-text');

navLinks.forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const page = link.getAttribute('data-page');

    navLinks.forEach(l => l.classList.remove('active'));
    link.classList.add('active');

    pages.forEach(p => p.classList.toggle('active', p.id === page));

    // Update banner text
    switch(page) {
      case 'home': bannerText.textContent = "Welcome to Our Food Shop!"; break;
      case 'menu': bannerText.textContent = "Choose Your Favorite Combos"; break;
      case 'contact': bannerText.textContent = "Get in Touch with Us"; break;
    }
  });
});

// Data combo món ăn (dùng chung cho sale & menu)
const combosData = [
  {
    id: 1,
    name: "Combo 1",
    price: 5,
    image: "https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=150&q=80"
  },
  {
    id: 2,
    name: "Combo 2",
    price: 7.5,
    image: "https://images.unsplash.com/photo-1604908177521-9160e0d09e99?auto=format&fit=crop&w=150&q=80"
  },
  {
    id: 3,
    name: "Combo 3",
    price: 6,
    image: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=150&q=80"
  },
  {
    id: 4,
    name: "Combo 4",
    price: 8,
    image: "https://images.unsplash.com/photo-1562967916-eb82221dfb36?auto=format&fit=crop&w=150&q=80"
  }
];

// --- Home: Sale combos + countdown + click chuyển Menu ---
const saleCombosContainer = document.getElementById('sale-combos');
const countdownElem = document.getElementById('countdown');
let countdownSeconds = 30; // 30 giây đếm ngược

// Hiển thị 3 combo ngẫu nhiên làm sale
function getRandomCombos(arr, n) {
  const shuffled = arr.slice().sort(() => 0.5 - Math.random());
  return shuffled.slice(0, n);
}

function renderSaleCombos() {
  const saleCombos = getRandomCombos(combosData, 3);
  saleCombosContainer.innerHTML = '';
  saleCombos.forEach(combo => {
    const div = document.createElement('div');
    div.classList.add('sale-combo-item');
    div.setAttribute('tabindex', 0);
    div.innerHTML = `
      <img src="${combo.image}" alt="${combo.name}" />
      <div class="combo-label">${combo.name} - $${combo.price.toFixed(2)}</div>
    `;
    div.addEventListener('click', () => {
      goToMenuAndSelect(combo.id);
    });
    saleCombosContainer.appendChild(div);
  });
  return saleCombos;
}

let currentSaleCombos = renderSaleCombos();

function startCountdown() {
  countdownSeconds = 30;
  countdownElem.textContent = formatTime(countdownSeconds);
  const timerId = setInterval(() => {
    countdownSeconds--;
    countdownElem.textContent = formatTime(countdownSeconds);
    if (countdownSeconds <= 0) {
      clearInterval(timerId);
      // Chọn random 1 món trong sale và chuyển trang menu
      const randomCombo = currentSaleCombos[Math.floor(Math.random() * currentSaleCombos.length)];
      goToMenuAndSelect(randomCombo.id);
    }
  }, 1000);
}

function formatTime(s) {
  return `00:${s < 10 ? '0' : ''}${s}`;
}

// Chuyển sang trang Menu và chọn món combo id
function goToMenuAndSelect(comboId) {
  // Chuyển nav active
  navLinks.forEach(l => l.classList.remove('active'));
  const menuLink = [...navLinks].find(l => l.getAttribute('data-page') === 'menu');
  menuLink.classList.add('active');

  // Hiển thị trang menu
  pages.forEach(p => p.classList.toggle('active', p.id === 'menu'));
  bannerText.textContent = "Choose Your Favorite Combos";

  // Chọn món trong menu
  selectComboById(comboId);
}

// --- Menu: Hiển thị món, chọn/bỏ chọn nhiều món, thêm ghi chú ---
// DOM
const menuList = document.getElementById('menu-list');
const cartItemsContainer = document.getElementById('cart-items');
const orderBtn = document.getElementById('order-btn');

let cart = {}; // id: { combo: obj, note: '' }

function renderMenu() {
  menuList.innerHTML = '';
  combosData.forEach(combo => {
    const div = document.createElement('div');
    div.classList.add('combo-item');
    div.setAttribute('data-id', combo.id);
    div.innerHTML = `
      <img src="${combo.image}" alt="${combo.name}" />
      <div class="combo-info">
        <h3>${combo.name}</h3>
        <div class="price">$${combo.price.toFixed(2)}</div>
        <textarea class="note-input" placeholder="Add a note (e.g. no onions)" rows="2"></textarea>
      </div>
    `;
    // Click chọn/bỏ chọn
    div.addEventListener('click', e => {
      // Tránh click vào textarea làm mất chọn
      if(e.target.tagName.toLowerCase() === 'textarea') return;

      const id = combo.id;
      if(cart[id]) {
        removeFromCart(id);
      } else {
        addToCart(combo);
      }
      updateUI();
    });

    // Xử lý note input thay đổi
    const textarea = div.querySelector('.note-input');
    textarea.addEventListener('input', (e) => {
      const id = combo.id;
      if(cart[id]) {
        cart[id].note = e.target.value;
        updateCartUI();
      }
    });

    menuList.appendChild(div);
  });
}

// Thêm món vào cart
function addToCart(combo) {
  cart[combo.id] = { combo: combo, note: '' };
}

// Xóa món khỏi cart
function removeFromCart(id) {
  delete cart[id];
}

// Cập nhật giao diện khi chọn món/bỏ chọn
function updateUI() {
  // Các món được chọn
  document.querySelectorAll('.combo-item').forEach(item => {
    const id = parseInt(item.getAttribute('data-id'));
    if(cart[id]) {
      item.classList.add('selected');
      // Điền lại ghi chú nếu có
      item.querySelector('.note-input').value = cart[id].note;
    } else {
      item.classList.remove('selected');
      item.querySelector('.note-input').value = '';
    }
  });
  updateCartUI();
}

// Cập nhật phần giỏ hàng bên phải
function updateCartUI() {
  if(Object.keys(cart).length === 0) {
    cartItemsContainer.textContent = "No items selected.";
    orderBtn.disabled = true;
    return;
  }
  orderBtn.disabled = false;
  cartItemsContainer.innerHTML = '';

  for(const id in cart) {
    const item = cart[id];
    const div = document.createElement('div');
    div.classList.add('cart-item');
    div.innerHTML = `<strong>${item.combo.name} - $${item.combo.price.toFixed(2)}</strong>`;
    if(item.note && item.note.trim() !== '') {
      div.innerHTML += `<div class="note-text">Note: ${item.note}</div>`;
    }
    cartItemsContainer.appendChild(div);
  }
}

// Chọn món dựa theo ID (khi chuyển từ home sang menu)
function selectComboById(id) {
  const combo = combosData.find(c => c.id === id);
  if(!combo) return;
  addToCart(combo);
  updateUI();
}

// Xử lý nút đặt hàng
orderBtn.addEventListener('click', () => {
  let orderSummary = "You ordered:\n";
  for(const id in cart) {
    const item = cart[id];
    orderSummary += `- ${item.combo.name} ($${item.combo.price.toFixed(2)})`;
    if(item.note && item.note.trim() !== '') {
      orderSummary += ` [Note: ${item.note}]`;
    }
    orderSummary += "\n";
  }
  alert(orderSummary + "\nThank you for your order!");
  cart = {};
  updateUI();
});

// Khởi tạo
renderMenu();
startCountdown();
