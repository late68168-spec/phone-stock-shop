// ============================================================================
// PhoneStock Pro - Real-Time Stock & Telegram Order Notification
// ============================================================================

const DEFAULT_PRODUCTS = {
  p1: { brand: "Apple", model: "iPhone 16 Pro Max", spec: "256GB สีไทเทเนียมธรรมชาติ", price: 48900, stock: 5 },
  p2: { brand: "Apple", model: "iPhone 16", spec: "128GB สีดำ", price: 29900, stock: 8 },
  p3: { brand: "Samsung", model: "Galaxy S24 Ultra", spec: "256GB Titanium Gray", price: 42900, stock: 4 },
  p4: { brand: "Samsung", model: "Galaxy A55 5G", spec: "128GB Awesome Navy", price: 13999, stock: 10 },
  p5: { brand: "Xiaomi", model: "Xiaomi 14T Pro", spec: "512GB Titan Black", price: 21990, stock: 2 },
  p6: { brand: "OPPO", model: "Reno 12 5G", spec: "256GB Astro Silver", price: 14999, stock: 0 },
  p7: { brand: "Vivo", model: "V40 5G", spec: "256GB Stellar Silver", price: 15999, stock: 6 }
};

let products = {};
let cart = {}; // { productId: quantity }
let isAdmin = false;
let currentBrand = "ALL";
let searchQuery = "";
let db = null;
let isFirebaseLive = false;

// DOM Elements
const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const brandFilters = document.getElementById("brandFilters");
const connectionStatus = document.getElementById("connectionStatus");

const adminPanel = document.getElementById("adminPanel");
const toggleAdminBtn = document.getElementById("toggleAdminBtn");
const closeAdminBtn = document.getElementById("closeAdminBtn");
const addProductForm = document.getElementById("addProductForm");

const pinModal = document.getElementById("pinModal");
const closePinModal = document.getElementById("closePinModal");
const adminPinInput = document.getElementById("adminPinInput");
const confirmPinBtn = document.getElementById("confirmPinBtn");

const cartBtn = document.getElementById("cartBtn");
const cartCount = document.getElementById("cartCount");
const cartModal = document.getElementById("cartModal");
const closeCartModal = document.getElementById("closeCartModal");
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");
const staffNameInput = document.getElementById("staffName");
const orderNoteInput = document.getElementById("orderNote");
const submitOrderBtn = document.getElementById("submitOrderBtn");
const toastEl = document.getElementById("toast");

// Initialize App
function init() {
  initDatabase();
  bindEvents();
}

function initDatabase() {
  const fbConfig = APP_CONFIG.FIREBASE_CONFIG;
  if (fbConfig && fbConfig.databaseURL && fbConfig.apiKey) {
    try {
      firebase.initializeApp(fbConfig);
      db = firebase.database();
      isFirebaseLive = true;

      connectionStatus.textContent = "● เชื่อมต่อ Real-Time แล้ว";
      connectionStatus.className = "status-badge status-live";

      // Listen for real-time updates
      db.ref("products").on("value", (snapshot) => {
        const data = snapshot.val();
        if (!data) {
          // Seed initial data if empty
          db.ref("products").set(DEFAULT_PRODUCTS);
        } else {
          products = data;
          renderProducts();
          renderCart();
        }
      });
      return;
    } catch (err) {
      console.error("Firebase init error:", err);
      showToast("เชื่อมต่อ Firebase ไม่สำเร็จ กลับสู่โหมดทดลอง", true);
    }
  }

  // Fallback: LocalStorage Demo Mode
  const saved = localStorage.getItem("phone_stock_demo");
  products = saved ? JSON.parse(saved) : { ...DEFAULT_PRODUCTS };
  saveLocalProducts();
  renderProducts();
}

function saveLocalProducts() {
  if (!isFirebaseLive) {
    localStorage.setItem("phone_stock_demo", JSON.stringify(products));
  }
}

// Render Products
function renderProducts() {
  productGrid.innerHTML = "";
  const entries = Object.entries(products).filter(([_, item]) => {
    const matchBrand = currentBrand === "ALL" || item.brand.toLowerCase() === currentBrand.toLowerCase();
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      item.brand.toLowerCase().includes(q) ||
      item.model.toLowerCase().includes(q) ||
      item.spec.toLowerCase().includes(q);
    return matchBrand && matchSearch;
  });

  if (entries.length === 0) {
    productGrid.innerHTML = `<p style="color: var(--text-muted); grid-column: 1/-1; text-align:center; padding: 40px;">ไม่พบสินค้าที่ค้นหา</p>`;
    return;
  }

  entries.forEach(([id, item]) => {
    const card = document.createElement("div");
    card.className = "product-card";

    let stockClass = "stock-ok";
    let stockText = `มีสินค้า ${item.stock} เครื่อง`;
    if (item.stock <= 0) {
      stockClass = "stock-out";
      stockText = "สินค้าหมด";
    } else if (item.stock <= 3) {
      stockClass = "stock-low";
      stockText = `ใกล้หมด (${item.stock} เครื่อง)`;
    }

    const adminHtml = isAdmin
      ? `
      <div class="admin-controls">
        <button class="btn btn-sm btn-outline" onclick="adjustStock('${id}', -1)">-1</button>
        <button class="btn btn-sm btn-outline" onclick="adjustStock('${id}', 1)">+1</button>
        <button class="btn btn-sm btn-outline" onclick="adjustStock('${id}', 5)">+5</button>
        <button class="btn btn-sm btn-danger" style="margin-left:auto" onclick="deleteProduct('${id}')">ลบ</button>
      </div>`
      : "";

    card.innerHTML = `
      <div>
        <div class="phone-art">${getPhoneCartoonSvg(item.brand)}</div>
        <div class="product-brand">${escapeHtml(item.brand)}</div>
        <h3 class="product-title">${escapeHtml(item.model)}</h3>
        <p class="product-spec">${escapeHtml(item.spec)}</p>
        <div class="product-price">฿${Number(item.price).toLocaleString()}</div>
      </div>
      <div>
        <div class="stock-row">
          <span class="stock-badge ${stockClass}">${stockText}</span>
          <button class="btn btn-sm btn-primary" ${item.stock <= 0 ? "disabled" : ""} onclick="addToCart('${id}')">
            + สั่งซื้อ
          </button>
        </div>
        ${adminHtml}
      </div>
    `;
    productGrid.appendChild(card);
  });
}

// Stock Management
window.adjustStock = function (id, delta) {
  if (!products[id]) return;
  const newStock = Math.max(0, (products[id].stock || 0) + delta);
  if (isFirebaseLive) {
    db.ref(`products/${id}/stock`).set(newStock);
  } else {
    products[id].stock = newStock;
    saveLocalProducts();
    renderProducts();
  }
  showToast(`อัปเดตสต็อค ${products[id].model} เป็น ${newStock} เครื่อง`);
};

window.deleteProduct = function (id) {
  if (!confirm(`ต้องการลบ "${products[id]?.model}" ใช่หรือไม่?`)) return;
  if (isFirebaseLive) {
    db.ref(`products/${id}`).remove();
  } else {
    delete products[id];
    saveLocalProducts();
    renderProducts();
  }
  showToast("ลบสินค้าเรียบร้อยแล้ว");
};

// Cart Management
window.addToCart = function (id) {
  const item = products[id];
  if (!item || item.stock <= 0) return;

  const currentQty = cart[id] || 0;
  if (currentQty >= item.stock) {
    showToast(`สต็อคมีเพียง ${item.stock} เครื่องเท่านั้น`, true);
    return;
  }

  cart[id] = currentQty + 1;
  updateCartBadge();
  showToast(`เพิ่ม ${item.model} ลงตะกร้าแล้ว`);
};

window.changeCartQty = function (id, delta) {
  const item = products[id];
  if (!item) return;
  const nextQty = (cart[id] || 0) + delta;
  if (nextQty <= 0) {
    delete cart[id];
  } else if (nextQty > item.stock) {
    showToast(`สต็อคมีเพียง ${item.stock} เครื่อง`, true);
    return;
  } else {
    cart[id] = nextQty;
  }
  updateCartBadge();
  renderCart();
};

function updateCartBadge() {
  const totalItems = Object.values(cart).reduce((sum, q) => sum + q, 0);
  cartCount.textContent = totalItems;
}

function renderCart() {
  const entries = Object.entries(cart).filter(([id]) => products[id]);
  if (entries.length === 0) {
    cartItemsEl.innerHTML = `<p style="text-align:center; color: var(--text-muted); padding: 20px;">ยังไม่มีสินค้าในตะกร้า</p>`;
    cartTotalEl.textContent = "฿0";
    return;
  }

  let total = 0;
  cartItemsEl.innerHTML = "";
  entries.forEach(([id, qty]) => {
    const item = products[id];
    const subTotal = item.price * qty;
    total += subTotal;

    const div = document.createElement("div");
    div.className = "cart-item";
    div.innerHTML = `
      <div class="cart-item-info">
        <h4>${escapeHtml(item.model)}</h4>
        <p>${escapeHtml(item.spec)} • ฿${Number(item.price).toLocaleString()}</p>
      </div>
      <div class="cart-item-qty">
        <button class="btn btn-sm btn-outline" onclick="changeCartQty('${id}', -1)">-</button>
        <strong>${qty}</strong>
        <button class="btn btn-sm btn-outline" onclick="changeCartQty('${id}', 1)">+</button>
      </div>
    `;
    cartItemsEl.appendChild(div);
  });

  cartTotalEl.textContent = `฿${total.toLocaleString()}`;
}

// Submit Order & Send Telegram Notification
async function submitOrder() {
  const entries = Object.entries(cart).filter(([id]) => products[id]);
  if (entries.length === 0) {
    showToast("กรุณาเลือกสินค้าก่อนสั่งซื้อ", true);
    return;
  }

  const staffName = staffNameInput.value.trim();
  if (!staffName) {
    showToast("กรุณาระบุชื่อผู้สั่ง / พนักงาน", true);
    staffNameInput.focus();
    return;
  }

  // Verify stock availability
  for (const [id, qty] of entries) {
    if (products[id].stock < qty) {
      showToast(`สินค้า ${products[id].model} มีสต็อคไม่พอ`, true);
      return;
    }
  }

  submitOrderBtn.disabled = true;
  submitOrderBtn.textContent = "⏳ กำลังดำเนินการ...";

  let totalAmount = 0;
  const orderLines = entries.map(([id, qty]) => {
    const item = products[id];
    const sub = item.price * qty;
    totalAmount += sub;

    // Deduct stock
    const newStock = item.stock - qty;
    if (isFirebaseLive) {
      db.ref(`products/${id}/stock`).set(newStock);
    } else {
      products[id].stock = newStock;
    }

    return `• ${item.brand} ${item.model} (${item.spec}) x ${qty} = ฿${sub.toLocaleString()}`;
  });

  if (!isFirebaseLive) {
    saveLocalProducts();
    renderProducts();
  }

  const note = orderNoteInput.value.trim();
  const timeStr = new Date().toLocaleString("th-TH");
  const message =
    `📱 <b>มีรายการสั่งซื้อ / เบิกสินค้าใหม่!</b>\n` +
    `👤 <b>ผู้สั่ง:</b> ${escapeHtml(staffName)}\n` +
    `🕒 <b>เวลา:</b> ${timeStr}\n\n` +
    `<b>รายการสินค้า:</b>\n${orderLines.join("\n")}\n\n` +
    `💰 <b>ยอดรวม:</b> ฿${totalAmount.toLocaleString()}\n` +
    (note ? `📝 <b>หมายเหตุ:</b> ${escapeHtml(note)}` : "");

  const tgSuccess = await sendTelegramNotification(message);

  // Reset cart
  cart = {};
  updateCartBadge();
  renderCart();
  cartModal.classList.add("hidden");
  orderNoteInput.value = "";

  submitOrderBtn.disabled = false;
  submitOrderBtn.textContent = "🚀 ยืนยันสั่งซื้อ & แจ้งเตือน Telegram";

  if (tgSuccess) {
    showToast("✅ สั่งซื้อสำเร็จ และส่งแจ้งเตือน Telegram แล้ว!");
  } else {
    showToast("✅ ตัดสต็อคสำเร็จ (ยังไม่ได้ตั้งค่า Telegram Bot)", false);
  }
}

async function sendTelegramNotification(htmlMessage) {
  const token = APP_CONFIG.TELEGRAM_BOT_TOKEN;
  const chatId = APP_CONFIG.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.info("Telegram not configured. Message preview:\n", htmlMessage);
    return false;
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: htmlMessage,
        parse_mode: "HTML"
      })
    });
    const data = await res.json();
    return data.ok === true;
  } catch (err) {
    console.error("Telegram error:", err);
    return false;
  }
}

// Event Listeners
function bindEvents() {
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderProducts();
  });

  brandFilters.addEventListener("click", (e) => {
    if (!e.target.classList.contains("filter-btn")) return;
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    e.target.classList.add("active");
    currentBrand = e.target.dataset.brand;
    renderProducts();
  });

  toggleAdminBtn.addEventListener("click", () => {
    if (isAdmin) {
      adminPanel.classList.toggle("hidden");
    } else {
      adminPinInput.value = "";
      pinModal.classList.remove("hidden");
      adminPinInput.focus();
    }
  });

  closeAdminBtn.addEventListener("click", () => {
    isAdmin = false;
    adminPanel.classList.add("hidden");
    renderProducts();
  });

  closePinModal.addEventListener("click", () => pinModal.classList.add("hidden"));

  confirmPinBtn.addEventListener("click", () => {
    if (adminPinInput.value === APP_CONFIG.ADMIN_PIN) {
      isAdmin = true;
      pinModal.classList.add("hidden");
      adminPanel.classList.remove("hidden");
      renderProducts();
      showToast("เข้าสู่โหมด Admin แล้ว");
    } else {
      showToast("รหัส PIN ไม่ถูกต้อง", true);
    }
  });

  addProductForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const newItem = {
      brand: document.getElementById("newBrand").value.trim(),
      model: document.getElementById("newModel").value.trim(),
      spec: document.getElementById("newSpec").value.trim(),
      price: Number(document.getElementById("newPrice").value),
      stock: Number(document.getElementById("newStock").value)
    };

    if (isFirebaseLive) {
      db.ref("products").push(newItem);
    } else {
      const id = "p_" + Date.now();
      products[id] = newItem;
      saveLocalProducts();
      renderProducts();
    }

    addProductForm.reset();
    showToast(`เพิ่ม ${newItem.model} เรียบร้อยแล้ว`);
  });

  cartBtn.addEventListener("click", () => {
    renderCart();
    cartModal.classList.remove("hidden");
  });

  closeCartModal.addEventListener("click", () => cartModal.classList.add("hidden"));
  submitOrderBtn.addEventListener("click", submitOrder);
}

// Helpers
function showToast(msg, isError = false) {
  toastEl.textContent = msg;
  toastEl.style.background = isError ? "#dc2626" : "#1e293b";
  toastEl.classList.remove("hidden");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 3000);
}

function getPhoneCartoonSvg(brand) {
  const b = (brand || "").toLowerCase();
  let c1 = "#10b981", c2 = "#06b6d4"; // Default emerald -> cyan
  if (b.includes("apple")) { c1 = "#a855f7"; c2 = "#ec4899"; }
  else if (b.includes("samsung")) { c1 = "#3b82f6"; c2 = "#06b6d4"; }
  else if (b.includes("xiaomi")) { c1 = "#f59e0b"; c2 = "#ef4444"; }
  else if (b.includes("oppo")) { c1 = "#10b981"; c2 = "#34d399"; }
  else if (b.includes("vivo")) { c1 = "#6366f1"; c2 = "#38bdf8"; }

  const gradId = "grad_" + b.replace(/[^a-z0-9]/g, "") + "_" + Math.floor(Math.random() * 10000);
  return `
    <svg width="72" height="96" viewBox="0 0 72 96" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="72" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
      </defs>
      <rect x="10" y="4" width="52" height="88" rx="12" fill="#0f172a" stroke="url(#${gradId})" stroke-width="3"/>
      <rect x="15" y="10" width="42" height="72" rx="8" fill="url(#${gradId})" fill-opacity="0.9"/>
      <rect x="27" y="13" width="18" height="4" rx="2" fill="#0f172a"/>
      <circle cx="36" cy="44" r="10" fill="#ffffff" fill-opacity="0.22"/>
      <path d="M31 44L35 48L42 39" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="24" y="62" width="24" height="4" rx="2" fill="#ffffff" fill-opacity="0.6"/>
      <rect x="29" y="69" width="14" height="3" rx="1.5" fill="#ffffff" fill-opacity="0.4"/>
    </svg>
  `;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

init();
