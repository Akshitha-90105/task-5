
const products = [
  { id: 1, name: "Ceramic Coffee Mug", price: 299, category: "Home", icon: "☕", color: "#eee5d8" },
  { id: 2, name: "Classic Notebook", price: 199, category: "Stationery", icon: "📓", color: "#e4e9df" },
  { id: 3, name: "Canvas Tote Bag", price: 449, category: "Accessories", icon: "👜", color: "#eee4d7" },
  { id: 4, name: "Desk Plant", price: 349, category: "Home", icon: "🪴", color: "#e1e9dc" },
  { id: 5, name: "Minimal Desk Lamp", price: 799, category: "Home", icon: "💡", color: "#eee8d8" },
  { id: 6, name: "Water Bottle", price: 399, category: "Lifestyle", icon: "🧴", color: "#dfe9e9" },
  { id: 7, name: "Wireless Headphones", price: 1299, category: "Technology", icon: "🎧", color: "#e8e2e9" },
  { id: 8, name: "Scented Candle", price: 249, category: "Lifestyle", icon: "🕯️", color: "#f0e4dc" }
];

const CART_KEY = "forma-shopping-cart";

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || "{}");

    if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
      return {};
    }

    const cleanCart = {};

    for (const [id, quantity] of Object.entries(saved)) {
      const validId = products.some(product => product.id === Number(id));
      const validQuantity = Number.isSafeInteger(quantity) && quantity > 0;

      if (validId && validQuantity) {
        cleanCart[id] = quantity;
      }
    }

    return cleanCart;
  } catch {
    return {};
  }
}

let cart = loadCart();

const productGrid = document.getElementById("productGrid");
const cartItems = document.getElementById("cartItems");
const emptyCart = document.getElementById("emptyCart");
const checkoutBtn = document.getElementById("checkoutBtn");
const checkoutDialog = document.getElementById("checkoutDialog");

const money = amount =>
  amount.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  });

function renderProducts() {
  productGrid.replaceChildren();

  products.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";

    const art = document.createElement("div");
    art.className = "product-art";
    art.style.setProperty("--product-bg", product.color);
    art.textContent = product.icon;
    art.setAttribute("aria-hidden", "true");

    const info = document.createElement("div");
    info.className = "product-info";

    const category = document.createElement("span");
    category.className = "product-category";
    category.textContent = product.category;

    const name = document.createElement("h3");
    name.textContent = product.name;

    const bottom = document.createElement("div");
    bottom.className = "product-bottom";

    const price = document.createElement("span");
    price.className = "product-price";
    price.textContent = money(product.price);

    const button = document.createElement("button");
    button.className = "add-btn";
    button.textContent = "Add to cart +";
    button.dataset.id = product.id;
    button.type = "button";

    bottom.append(price, button);
    info.append(category, name, bottom);
    card.append(art, info);
    productGrid.append(card);
  });
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  renderCart();
}

function addToCart(id) {
  const product = products.find(item => item.id === Number(id));
  if (!product) return;

  cart[id] = (cart[id] || 0) + 1;
  saveCart();
}

function changeQuantity(id, delta) {
  if (!cart[id]) return;

  cart[id] += delta;

  if (cart[id] <= 0) {
    delete cart[id];
  }

  saveCart();
}

function removeItem(id) {
  delete cart[id];
  saveCart();
}

function calculateTotals() {
  const subtotal = Object.entries(cart).reduce((sum, [id, quantity]) => {
    const product = products.find(item => item.id === Number(id));
    return sum + (product ? product.price * quantity : 0);
  }, 0);

  const delivery = subtotal > 0 && subtotal < 500 ? 40 : 0;

  return {
    subtotal,
    delivery,
    total: subtotal + delivery
  };
}

function renderCart() {
  cartItems.replaceChildren();

  const entries = Object.entries(cart).filter(([, quantity]) => quantity > 0);
  const itemCount = entries.reduce((sum, [, quantity]) => sum + quantity, 0);

  document.getElementById("cartCount").textContent = itemCount;

  emptyCart.hidden = entries.length > 0;
  document.querySelector(".cart-table-wrap table").hidden = entries.length === 0;

  entries.forEach(([id, quantity]) => {
    const product = products.find(item => item.id === Number(id));
    if (!product) return;

    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    nameCell.className = "cart-product";
    nameCell.textContent = product.name;

    const category = document.createElement("small");
    category.textContent = product.category;
    nameCell.append(category);

    const priceCell = document.createElement("td");
    priceCell.textContent = money(product.price);

    const quantityCell = document.createElement("td");
    const control = document.createElement("div");
    control.className = "quantity-control";

    const minus = document.createElement("button");
    minus.type = "button";
    minus.textContent = "−";
    minus.setAttribute("aria-label", `Decrease ${product.name} quantity`);
    minus.dataset.action = "decrease";
    minus.dataset.id = id;

    const amount = document.createElement("span");
    amount.textContent = quantity;

    const plus = document.createElement("button");
    plus.type = "button";
    plus.textContent = "+";
    plus.setAttribute("aria-label", `Increase ${product.name} quantity`);
    plus.dataset.action = "increase";
    plus.dataset.id = id;

    control.append(minus, amount, plus);
    quantityCell.append(control);

    const totalCell = document.createElement("td");
    totalCell.textContent = money(product.price * quantity);

    const removeCell = document.createElement("td");
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-btn";
    remove.textContent = "Remove";
    remove.dataset.action = "remove";
    remove.dataset.id = id;
    removeCell.append(remove);

    row.append(nameCell, priceCell, quantityCell, totalCell, removeCell);
    cartItems.append(row);
  });

  const totals = calculateTotals();

  document.getElementById("subtotal").textContent = money(totals.subtotal);
  document.getElementById("delivery").textContent =
    totals.delivery === 0 && totals.subtotal > 0
      ? "FREE"
      : money(totals.delivery);

  document.getElementById("grandTotal").textContent = money(totals.total);

  const deliveryMessage = document.getElementById("deliveryMessage");

  if (totals.subtotal === 0) {
    deliveryMessage.textContent = "Add products to calculate delivery.";
  } else if (totals.subtotal < 500) {
    deliveryMessage.textContent =
      `Add ${money(500 - totals.subtotal)} more for free delivery!`;
  } else {
    deliveryMessage.textContent = "You've unlocked free delivery!";
  }

  checkoutBtn.disabled = itemCount === 0;
}

// Add products using their actual IDs
productGrid.addEventListener("click", event => {
  const button = event.target.closest(".add-btn");
  if (!button) return;

  addToCart(button.dataset.id);

  button.textContent = "Added ✓";
  setTimeout(() => {
    button.textContent = "Add to cart +";
  }, 800);
});

// Handle quantity changes and removals
cartItems.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const { id, action } = button.dataset;

  if (action === "increase") changeQuantity(id, 1);
  if (action === "decrease") changeQuantity(id, -1);
  if (action === "remove") removeItem(id);
});

function openCheckout() {
  const entries = Object.entries(cart);
  if (entries.length === 0) return;

  const preview = document.getElementById("orderPreview");
  preview.replaceChildren();

  entries.forEach(([id, quantity]) => {
    const product = products.find(item => item.id === Number(id));
    if (!product) return;

    const row = document.createElement("div");
    row.className = "preview-item";

    const name = document.createElement("span");
    name.textContent = `${product.name} × ${quantity}`;

    const price = document.createElement("strong");
    price.textContent = money(product.price * quantity);

    row.append(name, price);
    preview.append(row);
  });

  document.getElementById("dialogTotal").textContent =
    money(calculateTotals().total);

  checkoutDialog.showModal();
}

checkoutBtn.addEventListener("click", openCheckout);

document.getElementById("closeDialog").addEventListener("click", () => {
  checkoutDialog.close();
});

document.getElementById("finishBtn").addEventListener("click", () => {
  checkoutDialog.close();
});

// Close the dialog when clicking its backdrop
checkoutDialog.addEventListener("click", event => {
  if (event.target === checkoutDialog) {
    checkoutDialog.close();
  }
});

// Initial page rendering
renderProducts();
renderCart();
