// ============================
// DATA & STATE
// ============================
let currentUser = null;
let currentPage = 'page-landing';
let currentAdminPage = 'dashboard';
let selectedProductId = null;
let cartQty = {};

const ADMIN_CRED = { email:'admin@greenmart.com', password:'admin123' };

const DEFAULT_PRODUCTS = [
  { id:'p1', name:'Tulsi (Holy Basil)', category:'Herbs', price:49, emoji:'🌿', image:'https://images.unsplash.com/photo-161', desc:'Sacred and medicinal plant. Easy to grow indoors. Great for home remedies and religious use.' },
  { id:'p2', name:'Mango Sapling', category:'Fruits', price:149, emoji:'🥭', image:'https://images.unsplash.com/photo-1553279768-865429fa0078?w=400&h=400&fit=crop', desc:'Alphonso variety mango sapling. Grow your own sweet mangoes at home or in your garden.' },
  { id:'p3', name:'Tomato Plant', category:'Vegetables', price:39, emoji:'🍅', image:'https://images.unsplash.com/photo-1592841200221-a6898f307baa?w=400&h=400&fit=crop', desc:'Cherry tomato plant, ready to bear fruit in 45 days. Perfect for terrace or kitchen gardens.' },
  { id:'p4', name:'Fenugreek Seeds', category:'Seeds', price:29, emoji:'🌾', image:'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=400&h=400&fit=crop', desc:'Premium quality methi seeds. Use for cooking or growing microgreens at home.' },
  { id:'p5', name:'Money Plant', category:'Indoor', price:59, emoji:'🪴', image:'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=400&h=400&fit=crop', desc:'Brings good luck! Easy care, thrives in low light. Perfect for offices and living rooms.' },
  { id:'p6', name:'Aloe Vera', category:'Medicinal', price:79, emoji:'🌵', image:'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=400&h=400&fit=crop', desc:'Multipurpose succulent — great for skin care, burns, and digestive health. Very low maintenance.' },
  { id:'p7', name:'Banana Sapling', category:'Fruits', price:129, emoji:'🍌', image:'https://images.unsplash.com/photo-1603833665858-e61d17a86279?w=400&h=400&fit=crop', desc:'Grow your own bananas! Ideal for backyards. Grows fast with proper watering.' },
  { id:'p8', name:'Spinach Seeds', category:'Seeds', price:19, emoji:'🥬', image:'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&h=400&fit=crop', desc:'Sow and harvest in 30 days. High in iron and nutrients. Perfect for home kitchen gardens.' },
  { id:'p9', name:'Rose Plant', category:'Flowers', price:89, emoji:'🌹', image:'https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=400&h=400&fit=crop', desc:'Red rose bush with fragrant blooms. Thrives in sunlight. Makes your garden colourful.' },
  { id:'p10', name:'Coriander Seeds', category:'Seeds', price:15, emoji:'🌱', image:'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400&h=400&fit=crop', desc:'Fresh coriander seeds for growing or cooking. Ready to harvest in 3-4 weeks.' },
  { id:'p11', name:'Snake Plant', category:'Indoor', price:99, emoji:'🐍', image:'https://images.unsplash.com/photo-1593482892290-f54927ae1bb6?w=400&h=400&fit=crop', desc:'Air purifying indoor plant. Grows in low light, requires minimal watering. Great for bedrooms.' },
  { id:'p12', name:'Chilli Plant', category:'Vegetables', price:45, emoji:'🌶️', image:'https://images.unsplash.com/photo-1585672840563-f2af2ced55c5?w=400&h=400&fit=crop', desc:'Green chilli plant with 2-3 fruits ready. Spicy and aromatic variety for Indian kitchens.' },
];

// ============================
// LOCAL STORAGE HELPERS
// ============================
function saveData(key, val) { try { localStorage.setItem('gm_'+key, JSON.stringify(val)); } catch(e){} }
function loadData(key, def=[]) { try { const d=localStorage.getItem('gm_'+key); return d?JSON.parse(d):def; } catch(e){return def;} }

function getUsers() { return loadData('users',[]); }
function saveUsers(u) { saveData('users',u); }
function getProducts() { 
  const p = loadData('products',null);
  if(!p) { saveData('products',DEFAULT_PRODUCTS); return DEFAULT_PRODUCTS; }
  return p;
}
function saveProducts(p) { saveData('products',p); }
function getOrders() { return loadData('orders',[]); }
function saveOrders(o) { saveData('orders',o); }
function getCart() { return loadData('cart',{}); }
function saveCart(c) { saveData('cart',c); }

// ============================
// PAGE NAVIGATION
// ============================
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const el = document.getElementById(id);
  if(el) { el.classList.add('active'); }
  currentPage = id;
  window.scrollTo(0,0);
  
  // Page-specific init
  if(id==='page-user-dashboard') renderDashboard();
  if(id==='page-cart') renderCart();
  if(id==='page-my-orders') renderMyOrders();
  if(id==='page-order') renderOrderForm();
  if(id==='page-admin-dashboard') renderAdminPage(currentAdminPage);
  
  updateCartBadge();
}

function goHome() {
  if(currentUser && currentUser.role==='admin') showPage('page-admin-dashboard');
  else if(currentUser) showPage('page-user-dashboard');
  else showPage('page-landing');
}

function adminLogin() { showPage('page-admin-login'); }

// ============================
// USER AUTH
// ============================
function registerUser() {
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const phone = document.getElementById('reg-phone').value.trim();
  const pw = document.getElementById('reg-password').value;
  const cpw = document.getElementById('reg-confirm').value;
  const alert = document.getElementById('reg-alert');

  if(!name||!email||!phone||!pw) return showAlert(alert,'error','Please fill all fields.');
  if(pw.length<6) return showAlert(alert,'error','Password must be at least 6 characters.');
  if(pw!==cpw) return showAlert(alert,'error','Passwords do not match.');

  const users = getUsers();
  if(users.find(u=>u.email===email)) return showAlert(alert,'error','Email already registered.');

  const user = {id:'u'+Date.now(), name, email, phone, password:pw, role:'user', joinedAt:new Date().toLocaleDateString('en-IN')};
  users.push(user);
  saveUsers(users);
  currentUser = user;
  updateUserNav();
  showAlert(alert,'success','Account created! Redirecting...');
  setTimeout(()=>showPage('page-user-dashboard'),1000);
}

function loginUser() {
  const email = document.getElementById('login-email').value.trim();
  const pw = document.getElementById('login-password').value;
  const alert = document.getElementById('login-alert');

  if(!email||!pw) return showAlert(alert,'error','Please fill all fields.');
  const users = getUsers();
  const user = users.find(u=>u.email===email&&u.password===pw);
  if(!user) return showAlert(alert,'error','Invalid email or password.');
  currentUser = user;
  updateUserNav();
  showPage('page-user-dashboard');
}

function loginAdmin() {
  const email = document.getElementById('admin-login-email').value.trim();
  const pw = document.getElementById('admin-login-password').value;
  const alert = document.getElementById('admin-login-alert');
  if(email===ADMIN_CRED.email && pw===ADMIN_CRED.password) {
    currentUser = {name:'Admin', email, role:'admin'};
    showPage('page-admin-dashboard');
    renderAdminPage('dashboard');
  } else {
    showAlert(alert,'error','Invalid admin credentials.');
  }
}

function logoutAdmin() {
  currentUser = null;
  showPage('page-landing');
}

// ============================
// USER DASHBOARD
// ============================
let activeCategory = 'All';

function renderDashboard() {
  if(!currentUser) return showPage('page-user-login');
  
  const products = getProducts();
  const categories = ['All', ...new Set(products.map(p=>p.category))];
  
  const catFilters = document.getElementById('category-filters');
  if(catFilters) {
    catFilters.innerHTML = categories.map(c=>`
      <button class="cat-btn${c===activeCategory?' active':''}" onclick="setCat('${c}')">${c}</button>
    `).join('');
  }

  renderProducts();
}

function setCat(cat) {
  activeCategory = cat;
  document.querySelectorAll('.cat-btn').forEach(b => {
    b.classList.toggle('active', b.textContent===cat);
  });
  renderProducts();
}

function filterProducts() { renderProducts(); }

function renderProducts() {
  const search = (document.getElementById('search-input')?.value||'').toLowerCase();
  let products = getProducts();
  if(activeCategory!=='All') products = products.filter(p=>p.category===activeCategory);
  if(search) products = products.filter(p=>p.name.toLowerCase().includes(search)||p.category.toLowerCase().includes(search));

  const grid = document.getElementById('products-grid');
  if(!grid) return;

  if(products.length===0) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <div class="empty-icon">🌿</div>
      <div class="empty-title">No plants found</div>
      <div class="empty-sub">Try a different category or search term</div>
    </div>`;
    return;
  }

  grid.innerHTML = products.map(p=>`
    <div class="product-card" onclick="viewProduct('${p.id}')">
      <div class="product-img">
        <span class="product-category-badge">${p.category}</span>
        ${p.image ? `<img src="${p.image}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';"><span style="display:none;font-size:3rem;align-items:center;justify-content:center;height:100%;">${p.emoji}</span>` : `<span style="font-size:3rem;align-items:center;justify-content:center;height:100%;">${p.emoji}</span>`}
      </div>
      <div class="product-body">
        <div class="product-name">${p.name}</div>
        <div class="product-desc">${p.desc.substring(0,70)}...</div>
        <div class="product-footer">
          <div class="product-price">Rs. ${p.price} <span>/plant</span></div>
          <button class="btn btn-primary btn-sm" onclick="event.stopPropagation();addToCart('${p.id}')">+ Cart</button>
        </div>
      </div>
    </div>
  `).join('');
}

// ============================
// PRODUCT DETAIL
// ============================
function viewProduct(id) {
  selectedProductId = id;
  const products = getProducts();
  const p = products.find(x=>x.id===id);
  if(!p) return;

  const cart = getCart();
  const qty = cart[id]?.qty || 1;

  document.getElementById('product-detail-content').innerHTML = `
    <div style="background:linear-gradient(120deg,var(--green-dark),var(--green-mid));padding:24px 0;color:white">
      <div class="container">
        <button class="btn btn-outline btn-sm" style="border-color:rgba(255,255,255,.4);color:white;margin-bottom:16px" onclick="showPage('page-user-dashboard')">← Back</button>
        <p style="opacity:.7">${p.category}</p>
      </div>
    </div>
    <div class="product-detail-wrap">
      <div class="product-detail-img">${p.image ? `<img src="${p.image}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';"><span style="display:none;font-size:5rem;align-items:center;justify-content:center;height:100%;">${p.emoji}</span>` : `<span style="font-size:5rem;align-items:center;justify-content:center;height:100%;">${p.emoji}</span>`}</div>
      <div class="product-detail-info">
        <div class="detail-cat">🌿 ${p.category}</div>
        <div class="detail-name">${p.name}</div>
        <div class="detail-price">Rs. ${p.price} <span style="font-size:1rem;color:var(--text-light);font-weight:400">per plant</span></div>
        <div class="detail-desc">${p.desc}</div>
        <div class="qty-wrap">
          <span style="font-weight:600">Quantity:</span>
          <button class="qty-btn" onclick="changeDetailQty(-1)">−</button>
          <span class="qty-val" id="detail-qty">${qty}</span>
          <button class="qty-btn" onclick="changeDetailQty(1)">+</button>
        </div>
        <div style="display:flex;gap:12px;flex-wrap:wrap">
          <button class="btn btn-primary" onclick="addToCartFromDetail('${id}')">🛒 Add to Cart</button>
          <button class="btn btn-accent" onclick="buyNow('${id}')">⚡ Buy Now</button>
        </div>
      </div>
    </div>
  `;
  showPage('page-product-detail');
}

function changeDetailQty(delta) {
  const el = document.getElementById('detail-qty');
  let v = parseInt(el.textContent)+delta;
  if(v<1) v=1;
  el.textContent = v;
}

function addToCartFromDetail(id) {
  const qty = parseInt(document.getElementById('detail-qty').textContent);
  const cart = getCart();
  const products = getProducts();
  const p = products.find(x=>x.id===id);
  cart[id] = { qty, name:p.name, price:p.price, emoji:p.emoji, category:p.category, image:p.image };
  saveCart(cart);
  updateCartBadge();
  showPage('page-cart');
}

function buyNow(id) {
  addToCart(id);
  showPage('page-order');
}

// ============================
// CART
// ============================
function addToCart(id) {
  const cart = getCart();
  const products = getProducts();
  const p = products.find(x=>x.id===id);
  if(!p) return;
  if(cart[id]) cart[id].qty++;
  else cart[id] = {qty:1, name:p.name, price:p.price, emoji:p.emoji, category:p.category, image:p.image};
  saveCart(cart);
  updateCartBadge();
}

function updateCartBadge() {
  const cart = getCart();
  const total = Object.values(cart).reduce((s,i)=>s+i.qty,0);
  document.querySelectorAll('.cart-count').forEach(el=>el.textContent=total);
}

function updateUserNav() {
  const nav = document.getElementById('main-nav');
  const navActions = document.getElementById('nav-actions');
  if(!nav || !navActions) return;
  
  if(currentUser && currentUser.role !== 'admin') {
    nav.style.display = 'flex';
    navActions.innerHTML = `
      <button class="nav-btn" onclick="showPage('page-my-orders')">📦 My Orders</button>
      <button class="cart-badge" onclick="showPage('page-cart')">
        🛒 <span class="cart-count" id="header-cart-count">0</span>
      </button>
      <button class="nav-btn" onclick="logoutUser()" style="border-color:var(--accent);color:var(--accent)">🚪 Logout</button>
    `;
    updateCartBadge();
  } else if(currentUser && currentUser.role === 'admin') {
    nav.style.display = 'flex';
    navActions.innerHTML = `
      <button class="nav-btn" onclick="showPage('page-admin-dashboard')">🛡️ Admin</button>
      <button class="nav-btn" onclick="logoutAdmin()" style="border-color:var(--accent);color:var(--accent)">🚪 Logout</button>
    `;
  } else {
    nav.style.display = 'none';
  }
}

function logoutUser() {
  currentUser = null;
  localStorage.removeItem('greenmart_user');
  localStorage.removeItem('greenmart_cart');
  updateUserNav();
  showPage('page-landing');
}

function removeFromCart(id) {
  const cart = getCart();
  delete cart[id];
  saveCart(cart);
  renderCart();
  updateCartBadge();
}

function changeCartQty(id, delta) {
  const cart = getCart();
  if(!cart[id]) return;
  cart[id].qty += delta;
  if(cart[id].qty<=0) delete cart[id];
  saveCart(cart);
  renderCart();
  updateCartBadge();
}

function renderCart() {
  const cart = getCart();
  const items = Object.entries(cart);
  const listEl = document.getElementById('cart-items-list');
  const summaryEl = document.getElementById('order-summary-content');
  if(!listEl) return;

  if(items.length===0) {
    listEl.innerHTML = `<div class="empty-state">
      <div class="empty-icon">🛒</div>
      <div class="empty-title">Your cart is empty</div>
      <div class="empty-sub">Add some plants to get started!</div>
      <button class="btn btn-primary" style="margin-top:20px" onclick="showPage('page-user-dashboard')">🌿 Browse Plants</button>
    </div>`;
    if(summaryEl) summaryEl.innerHTML='';
    return;
  }

  listEl.innerHTML = items.map(([id,item])=>`
    <div class="cart-item">
      <div class="cart-item-emoji"><img src="${item.image}" alt="${item.name}" style="width:100%;height:100%;object-fit:cover;border-radius:12px;" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';"><span style="display:none;font-size:3rem;align-items:center;justify-content:center;">${item.emoji}</span></div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-cat">${item.category}</div>
        <div class="cart-item-price">Rs. ${item.price} × ${item.qty} = Rs. ${item.price*item.qty}</div>
      </div>
      <div class="cart-item-actions">
        <button class="qty-btn" onclick="changeCartQty('${id}',-1)">−</button>
        <span class="qty-val">${item.qty}</span>
        <button class="qty-btn" onclick="changeCartQty('${id}',1)">+</button>
        <button class="btn btn-danger btn-sm" style="margin-left:8px" onclick="removeFromCart('${id}')">✕</button>
      </div>
    </div>
  `).join('');

  const subtotal = items.reduce((s,[,i])=>s+i.price*i.qty,0);
  const delivery = subtotal>500 ? 0 : 49;
  const total = subtotal + delivery;

  if(summaryEl) summaryEl.innerHTML = `
    <div class="summary-row"><span>Subtotal</span><span>Rs. ${subtotal}</span></div>
    <div class="summary-row"><span>Delivery</span><span>${delivery===0?'<span style="color:var(--green-light)">FREE</span>':'Rs. '+delivery}</span></div>
    ${subtotal>0&&subtotal<=500?'<div style="font-size:0.82rem;color:var(--text-light);margin-bottom:8px">Add Rs. '+(500-subtotal)+' more for free delivery</div>':''}
    <div class="summary-row total"><span>Total</span><span>Rs. ${total}</span></div>
  `;
}

// ============================
// ORDER
// ============================
function renderOrderForm() {
  if(!currentUser) return;
  const cart = getCart();
  const items = Object.entries(cart);
  const subtotal = items.reduce((s,[,i])=>s+i.price*i.qty,0);
  const delivery = subtotal>500?0:49;
  const total = subtotal+delivery;

  const previewEl = document.getElementById('order-items-preview');
  if(previewEl) previewEl.innerHTML = `
    <div class="order-items-mini">
      ${items.map(([,i])=>`<div class="order-item-mini"><span>${i.emoji} ${i.name} ×${i.qty}</span><span>Rs. ${i.price*i.qty}</span></div>`).join('')}
      <div class="order-item-mini fw-bold text-green"><span>Total</span><span>Rs. ${total}</span></div>
    </div>
  `;

  const totEl = document.getElementById('ord-total-display');
  if(totEl) totEl.textContent = `Total Amount: Rs. ${total} (${delivery===0?'Free Delivery':'Rs.49 Delivery'})`;

  // Pre-fill from user
  const nameEl = document.getElementById('ord-name');
  const phoneEl = document.getElementById('ord-phone');
  if(nameEl && !nameEl.value) nameEl.value = currentUser.name||'';
  if(phoneEl && !phoneEl.value) phoneEl.value = currentUser.phone||'';
}

function selectPayment(type) {
  document.querySelectorAll('.payment-option').forEach(el=>el.classList.remove('selected'));
  document.getElementById('pay-'+type)?.classList.add('selected');
}

function placeOrder() {
  const name = document.getElementById('ord-name').value.trim();
  const phone = document.getElementById('ord-phone').value.trim();
  const address = document.getElementById('ord-address').value.trim();
  const pincode = document.getElementById('ord-pincode').value.trim();
  const alertEl = document.getElementById('order-alert');

  if(!name||!phone||!address||!pincode) return showAlert(alertEl,'error','Please fill all delivery details.');
  if(pincode.length!==6) return showAlert(alertEl,'error','Enter a valid 6-digit pincode.');

  const cart = getCart();
  const items = Object.entries(cart);
  if(items.length===0) return showAlert(alertEl,'error','Your cart is empty.');

  const subtotal = items.reduce((s,[,i])=>s+i.price*i.qty,0);
  const delivery = subtotal>500?0:49;
  const total = subtotal+delivery;

  const order = {
    id: 'ORD'+Date.now(),
    userId: currentUser.id,
    userName: currentUser.name,
    userEmail: currentUser.email,
    name, phone, address, pincode,
    items: items.map(([id,i])=>({id,...i})),
    subtotal, delivery, total,
    payment: 'Cash on Delivery',
    status: 'Pending',
    date: new Date().toLocaleDateString('en-IN'),
    time: new Date().toLocaleTimeString('en-IN', {hour:'2-digit',minute:'2-digit'})
  };

  const orders = getOrders();
  orders.push(order);
  saveOrders(orders);
  saveCart({});

  // Show notification
  const notifEl = document.getElementById('notif-order-details');
  if(notifEl) notifEl.innerHTML = `
    <div style="margin-bottom:8px"><strong>Order ID:</strong> ${order.id}</div>
    <div style="margin-bottom:8px"><strong>Items:</strong> ${order.items.map(i=>i.name).join(', ')}</div>
    <div style="margin-bottom:8px"><strong>Total:</strong> Rs. ${order.total}</div>
    <div style="margin-bottom:8px"><strong>Delivery to:</strong> ${address}, ${pincode}</div>
    <div><strong>Payment:</strong> Cash on Delivery</div>
    <div style="margin-top:12px"><span class="badge badge-yellow">⏳ Status: Pending</span></div>
  `;

  showPage('page-notification');
}

// ============================
// MY ORDERS
// ============================
function renderMyOrders() {
  if(!currentUser) return;
  const orders = getOrders().filter(o=>o.userId===currentUser.id);
  const el = document.getElementById('orders-list-content');
  if(!el) return;

  if(orders.length===0) {
    el.innerHTML = `<div class="empty-state">
      <div class="empty-icon">📦</div>
      <div class="empty-title">No orders yet</div>
      <div class="empty-sub">Start shopping to see your orders here</div>
      <button class="btn btn-primary" style="margin-top:20px" onclick="showPage('page-user-dashboard')">🌿 Shop Now</button>
    </div>`;
    return;
  }

  el.innerHTML = orders.slice().reverse().map(o=>`
    <div class="order-card">
      <div class="order-header">
        <div>
          <div class="order-id">${o.id}</div>
          <div class="order-date">📅 ${o.date} at ${o.time}</div>
        </div>
        <span class="badge ${o.status==='Delivered'?'badge-green':o.status==='Cancelled'?'badge-red':'badge-yellow'}">${o.status}</span>
      </div>
      <div class="order-body">
        <div class="order-products">
          ${o.items.map(i=>`<div class="order-product-row"><span>${i.emoji} ${i.name} ×${i.qty}</span><span>Rs. ${i.price*i.qty}</span></div>`).join('')}
        </div>
        <div class="order-footer">
          <div><strong>Total: Rs. ${o.total}</strong> | ${o.payment}</div>
          <div style="color:var(--text-light);font-size:0.88rem">📍 ${o.address}</div>
        </div>
      </div>
    </div>
  `).join('');
}

// ============================
// ADMIN
// ============================
function showAdminPage(page) {
  currentAdminPage = page;
  document.querySelectorAll('.sidebar-link').forEach(l=>l.classList.remove('active'));
  const idx = ['dashboard','products','orders','customers'].indexOf(page);
  const links = document.querySelectorAll('.sidebar-link');
  if(links[idx]) links[idx].classList.add('active');
  renderAdminPage(page);
}

function renderAdminPage(page) {
  const el = document.getElementById('admin-content');
  if(!el) return;
  if(page==='dashboard') el.innerHTML = renderAdminDashboard();
  else if(page==='products') el.innerHTML = renderAdminProducts();
  else if(page==='orders') el.innerHTML = renderAdminOrders();
  else if(page==='customers') el.innerHTML = renderAdminCustomers();
}

function renderAdminDashboard() {
  const products = getProducts();
  const orders = getOrders();
  const users = getUsers();
  const revenue = orders.reduce((s,o)=>s+o.total,0);
  return `
    <h1 class="admin-page-title">Dashboard</h1>
    <p class="admin-page-sub">Welcome back, Admin! Here's today's overview.</p>
    <div class="stats-grid">
      <div class="stat-card"><div class="stat-icon">🌱</div><div class="stat-value">${products.length}</div><div class="stat-label">Total Products</div></div>
      <div class="stat-card"><div class="stat-icon">📦</div><div class="stat-value">${orders.length}</div><div class="stat-label">Total Orders</div></div>
      <div class="stat-card"><div class="stat-icon">👥</div><div class="stat-value">${users.length}</div><div class="stat-label">Customers</div></div>
      <div class="stat-card"><div class="stat-icon">💰</div><div class="stat-value">Rs. ${revenue}</div><div class="stat-label">Total Revenue</div></div>
    </div>
    <div class="admin-card">
      <div class="admin-card-header"><h3>Recent Orders</h3><button class="btn btn-primary btn-sm" onclick="showAdminPage('orders')">View All</button></div>
      <div class="admin-card-body">
        ${orders.length===0?'<div class="empty-state"><div class="empty-icon">📦</div><div class="empty-title">No orders yet</div></div>':
        `<table><tr><th>Order ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr>
        ${orders.slice(-5).reverse().map(o=>`<tr>
          <td style="font-size:0.85rem;font-weight:600">${o.id}</td>
          <td>${o.userName}</td>
          <td>${o.items.length} item(s)</td>
          <td>Rs. ${o.total}</td>
          <td><span class="badge ${o.status==='Delivered'?'badge-green':o.status==='Cancelled'?'badge-red':'badge-yellow'}">${o.status}</span></td>
        </tr>`).join('')}</table>`}
      </div>
    </div>
  `;
}

function renderAdminProducts() {
  const products = getProducts();
  return `
    <h1 class="admin-page-title">Products</h1>
    <p class="admin-page-sub">Manage your plant catalogue</p>
    <div class="add-product-form">
      <h3>➕ Add New Product</h3>
      <div id="add-product-alert"></div>
      <div class="form-row">
        <div class="form-group"><label>Product Name</label><input type="text" id="ap-name" placeholder="e.g., Rose Plant"></div>
        <div class="form-group"><label>Category</label>
          <select id="ap-cat">
            <option>Fruits</option><option>Vegetables</option><option>Seeds</option><option>Indoor</option><option>Medicinal</option><option>Herbs</option><option>Flowers</option>
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Price (Rs.)</label><input type="number" id="ap-price" placeholder="e.g., 99" min="1"></div>
        <div class="form-group"><label>Product Image</label><input type="file" id="ap-image" accept="image/*"></div>
      </div>
      <div class="form-group"><label>Description</label><textarea id="ap-desc" placeholder="Describe the plant..."></textarea></div>
      <button class="btn btn-primary" onclick="addProduct()">➕ Add Product</button>
    </div>
    <div class="admin-card">
      <div class="admin-card-header"><h3>All Products (${products.length})</h3></div>
      <div class="admin-card-body">
        <table>
          <tr><th>Plant</th><th>Category</th><th>Price</th><th>Action</th></tr>
          ${products.map(p=>`<tr>
            <td>${p.image ? `<img src="${p.image}" style="width:40px;height:40px;object-fit:cover;border-radius:4px;margin-right:8px;vertical-align:middle;">` : p.emoji} <strong>${p.name}</strong></td>
            <td><span class="badge badge-green">${p.category}</span></td>
            <td>Rs. ${p.price}</td>
            <td><button class="btn btn-primary btn-sm" onclick="editProduct('${p.id}')">Edit</button> <button class="btn btn-danger btn-sm" onclick="deleteProduct('${p.id}')">Delete</button></td>
          </tr>`).join('')}
        </table>
      </div>
    </div>
  `;
}

function addProduct() {
  const name = document.getElementById('ap-name').value.trim();
  const cat = document.getElementById('ap-cat').value;
  const price = parseInt(document.getElementById('ap-price').value);
  const desc = document.getElementById('ap-desc').value.trim();
  const alertEl = document.getElementById('add-product-alert');
  const imageInput = document.getElementById('ap-image');

  if(!name||!price||!desc) return showAlert(alertEl,'error','Please fill all fields.');
  if(isNaN(price)||price<1) return showAlert(alertEl,'error','Enter a valid price.');

  // Handle image upload - convert to base64
  const handleImage = () => {
    return new Promise((resolve) => {
      if(imageInput && imageInput.files && imageInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
          resolve(e.target.result);
        };
        reader.readAsDataURL(imageInput.files[0]);
      } else {
        resolve('');
      }
    });
  };

  handleImage().then(imageData => {
    const products = getProducts();
    products.push({id:'p'+Date.now(), name, category:cat, price, emoji:'🌿', image:imageData, desc});
    saveProducts(products);
    showAlert(alertEl,'success','Product added successfully!');
    document.getElementById('ap-name').value='';
    document.getElementById('ap-price').value='';
    document.getElementById('ap-image').value='';
    document.getElementById('ap-desc').value='';
    setTimeout(()=>showAdminPage('products'),800);
  });
}

function deleteProduct(id) {
  if(!confirm('Delete this product?')) return;
  const products = getProducts().filter(p=>p.id!==id);
  saveProducts(products);
  showAdminPage('products');
}

function editProduct(id) {
  const products = getProducts();
  const p = products.find(x=>x.id===id);
  if(!p) return;

  // Create edit modal
  const modal = document.createElement('div');
  modal.id = 'edit-product-modal';
  modal.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:1000;';
  modal.innerHTML = `
    <div style="background:white;border-radius:12px;padding:24px;max-width:500px;width:90%;max-height:90vh;overflow-y:auto;">
      <h3 style="margin-top:0;color:var(--green-dark)">Edit Product</h3>
      <div id="edit-product-alert"></div>
      <div class="form-group">
        <label>Product Name</label>
        <input type="text" id="ep-name" value="${p.name}" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;box-sizing:border-box;">
      </div>
      <div class="form-group">
        <label>Category</label>
        <select id="ep-cat" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;box-sizing:border-box;">
          <option ${p.category==='Fruits'?'selected':''}>Fruits</option>
          <option ${p.category==='Vegetables'?'selected':''}>Vegetables</option>
          <option ${p.category==='Seeds'?'selected':''}>Seeds</option>
          <option ${p.category==='Indoor'?'selected':''}>Indoor</option>
          <option ${p.category==='Medicinal'?'selected':''}>Medicinal</option>
          <option ${p.category==='Herbs'?'selected':''}>Herbs</option>
          <option ${p.category==='Flowers'?'selected':''}>Flowers</option>
        </select>
      </div>
      <div class="form-group">
        <label>Price (Rs.)</label>
        <input type="number" id="ep-price" value="${p.price}" min="1" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;box-sizing:border-box;">
      </div>
      <div class="form-group">
        <label>Product Image (leave empty to keep current)</label>
        <input type="file" id="ep-image" accept="image/*" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;box-sizing:border-box;">
        ${p.image ? `<div style="margin-top:8px;"><img src="${p.image}" style="width:60px;height:60px;object-fit:cover;border-radius:4px;"></div>` : ''}
      </div>
      <div class="form-group">
        <label>Description</label>
        <textarea id="ep-desc" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;box-sizing:border-box;min-height:80px;">${p.desc}</textarea>
      </div>
      <div style="display:flex;gap:12px;margin-top:16px;">
        <button class="btn btn-primary" onclick="updateProduct('${p.id}')" style="flex:1;">Save Changes</button>
        <button class="btn btn-outline" onclick="closeEditModal()" style="flex:1;">Cancel</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

function closeEditModal() {
  const modal = document.getElementById('edit-product-modal');
  if(modal) modal.remove();
}

function updateProduct(id) {
  const name = document.getElementById('ep-name').value.trim();
  const cat = document.getElementById('ep-cat').value;
  const price = parseInt(document.getElementById('ep-price').value);
  const desc = document.getElementById('ep-desc').value.trim();
  const alertEl = document.getElementById('edit-product-alert');
  const imageInput = document.getElementById('ep-image');

  if(!name||!price||!desc) return showAlert(alertEl,'error','Please fill all fields.');
  if(isNaN(price)||price<1) return showAlert(alertEl,'error','Enter a valid price.');

  const products = getProducts();
  const idx = products.findIndex(p=>p.id===id);
  if(idx<0) return;

  // Handle image update
  const handleImage = () => {
    return new Promise((resolve) => {
      if(imageInput && imageInput.files && imageInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
          resolve(e.target.result);
        };
        reader.readAsDataURL(imageInput.files[0]);
      } else {
        resolve(products[idx].image); // Keep existing image
      }
    });
  };

  handleImage().then(imageData => {
    products[idx] = { ...products[idx], name, category:cat, price, desc, image:imageData };
    saveProducts(products);
    closeEditModal();
    showAdminPage('products');
  });
}

function renderAdminOrders() {
  const orders = getOrders();
  return `
    <h1 class="admin-page-title">Orders</h1>
    <p class="admin-page-sub">Manage and update customer orders</p>
    ${orders.length===0?'<div class="empty-state"><div class="empty-icon">📦</div><div class="empty-title">No orders yet</div></div>':
    orders.slice().reverse().map(o=>`
      <div class="order-card" style="margin-bottom:20px">
        <div class="order-header">
          <div>
            <div class="order-id">${o.id}</div>
            <div class="order-date">📅 ${o.date} | 👤 ${o.userName} | 📞 ${o.phone}</div>
          </div>
          <span class="badge ${o.status==='Delivered'?'badge-green':o.status==='Cancelled'?'badge-red':'badge-yellow'}">${o.status}</span>
        </div>
        <div class="order-body">
          <div class="order-products">
            ${o.items.map(i=>`<div class="order-product-row"><span>${i.emoji} ${i.name} ×${i.qty}</span><span>Rs. ${i.price*i.qty}</span></div>`).join('')}
          </div>
          <div class="order-footer">
            <div><strong>Total: Rs. ${o.total}</strong></div>
            <div>📍 ${o.address}, ${o.pincode}</div>
          </div>
          <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn btn-success btn-sm" onclick="updateOrderStatus('${o.id}','Delivered')">✅ Mark Delivered</button>
            <button class="btn btn-danger btn-sm" onclick="updateOrderStatus('${o.id}','Cancelled')">✕ Cancel</button>
            <button class="btn btn-outline btn-sm" onclick="updateOrderStatus('${o.id}','Pending')">⏳ Set Pending</button>
          </div>
        </div>
      </div>
    `).join('')}
  `;
}

function updateOrderStatus(orderId, status) {
  const orders = getOrders();
  const idx = orders.findIndex(o=>o.id===orderId);
  if(idx>=0) { orders[idx].status = status; saveOrders(orders); }
  showAdminPage('orders');
}

function renderAdminCustomers() {
  const users = getUsers();
  const orders = getOrders();
  return `
    <h1 class="admin-page-title">Customers</h1>
    <p class="admin-page-sub">Registered GreenMart users</p>
    <div class="admin-card">
      <div class="admin-card-header"><h3>All Customers (${users.length})</h3></div>
      <div class="admin-card-body">
        ${users.length===0?'<div class="empty-state"><div class="empty-icon">👥</div><div class="empty-title">No customers yet</div></div>':
        `<table>
          <tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th><th>Orders</th></tr>
          ${users.map(u=>`<tr>
            <td><strong>${u.name}</strong></td>
            <td>${u.email}</td>
            <td>${u.phone}</td>
            <td>${u.joinedAt}</td>
            <td><span class="badge badge-blue">${orders.filter(o=>o.userId===u.id).length} orders</span></td>
          </tr>`).join('')}
        </table>`}
      </div>
    </div>
  `;
}

// ============================
// HELPERS
// ============================
function showAlert(el, type, msg) {
  if(!el) return;
  el.innerHTML = `<div class="alert alert-${type}">${msg}</div>`;
  setTimeout(()=>{ if(el) el.innerHTML=''; }, 4000);
}

function updateCartBadge() {
  const cart = getCart();
  const total = Object.values(cart).reduce((s,i)=>s+i.qty,0);
  document.querySelectorAll('.cart-count').forEach(el=>el.textContent=total);
}

// ============================
// HERO LEAVES ANIMATION
// ============================
function initLeaves() {
  const container = document.getElementById('hero-leaves');
  if(!container) return;
  const emojis = ['🌿','🍃','🌱','🌾','🍀','🌸','🌺','🍂'];
  for(let i=0;i<14;i++){
    const el = document.createElement('div');
    el.className = 'leaf';
    el.textContent = emojis[Math.floor(Math.random()*emojis.length)];
    el.style.left = Math.random()*100+'%';
    el.style.top = Math.random()*100+'%';
    el.style.animationDelay = Math.random()*6+'s';
    el.style.animationDuration = (6+Math.random()*6)+'s';
    container.appendChild(el);
  }
}

// ============================
// INIT
// ============================
window.onload = function() {
  // Ensure default products
  getProducts();
  initLeaves();
  updateCartBadge();
};