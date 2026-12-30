"use strict";

const STORAGE_KEY = "shopease.cart";
const MAX_QTY = 10; // largest quantity allowed for one product

// ---------- Product pictures ----------
// Small drawings made with SVG, so no image files or outside links are needed
function picture(background, shapes) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150"><rect width="200" height="150" fill="${background}"/>${shapes}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

// ---------- Product data ----------
const products = [
  { id: 1, name: "Wireless Headphones", category: "Electronics", price: 1999,
    image: picture("#e0f2fe", '<path d="M60 90V75a40 40 0 0180 0v15" fill="none" stroke="#0f172a" stroke-width="10"/><rect x="48" y="80" width="28" height="40" rx="12" fill="#0f766e"/><rect x="124" y="80" width="28" height="40" rx="12" fill="#0f766e"/>') },
  { id: 2, name: "Smart Watch", category: "Electronics", price: 2499,
    image: picture("#ede9fe", '<rect x="82" y="15" width="36" height="120" rx="10" fill="#4c1d95"/><rect x="68" y="43" width="64" height="64" rx="18" fill="#111827"/><path d="M100 57v18l13 9" fill="none" stroke="#5eead4" stroke-width="5" stroke-linecap="round"/>') },
  { id: 3, name: "Cotton T-Shirt", category: "Fashion", price: 499,
    image: picture("#fef3c7", '<path d="M72 30l-34 20 14 28 16-8v55h64V70l16 8 14-28-34-20q-28 22-56 0z" fill="#ea580c"/>') },
  { id: 4, name: "Running Sneakers", category: "Fashion", price: 1799,
    image: picture("#dcfce7", '<path d="M35 65q25 20 50 0l35 28q45 5 45 25H35z" fill="#1d4ed8"/><rect x="35" y="114" width="130" height="10" rx="5" fill="#0f172a"/><path d="M92 78l-9 10m21-1l-9 10" stroke="#fff" stroke-width="4"/>') },
  { id: 5, name: "Everyday Backpack", category: "Accessories", price: 1299,
    image: picture("#fee2e2", '<path d="M80 40V30a20 20 0 0140 0v10" fill="none" stroke="#7f1d1d" stroke-width="7"/><rect x="60" y="38" width="80" height="96" rx="24" fill="#b91c1c"/><rect x="74" y="86" width="52" height="34" rx="8" fill="#fca5a5"/>') },
  { id: 6, name: "Classic Sunglasses", category: "Accessories", price: 799,
    image: picture("#fce7f3", '<circle cx="66" cy="80" r="28" fill="#1f2937"/><circle cx="134" cy="80" r="28" fill="#1f2937"/><path d="M92 72q8-10 16 0M38 75L22 60m140 15l16-15" fill="none" stroke="#9d174d" stroke-width="6" stroke-linecap="round"/>') },
  { id: 7, name: "Ceramic Coffee Mug", category: "Home Essentials", price: 349,
    image: picture("#ffedd5", '<path d="M130 70h10a18 18 0 010 36h-10" fill="none" stroke="#0f766e" stroke-width="10"/><rect x="62" y="55" width="70" height="72" rx="12" fill="#0f766e"/><path d="M82 45q-10-12 0-24m28 24q-10-12 0-24" fill="none" stroke="#9a3412" stroke-width="4" stroke-linecap="round"/>') },
  { id: 8, name: "LED Desk Lamp", category: "Home Essentials", price: 899,
    image: picture("#e2e8f0", '<path d="M80 128l-12-55 45-38" fill="none" stroke="#334155" stroke-width="8" stroke-linecap="round"/><path d="M100 25l42 8-10 38z" fill="#f59e0b"/><rect x="55" y="124" width="60" height="12" rx="6" fill="#334155"/>') },
];

// ---------- Page elements ----------
const $ = (id) => document.getElementById(id);
const grid = $("product-grid");
const cartDialog = $("cart-dialog");
const checkoutDialog = $("checkout-dialog");
const cartList = $("cart-items");
const form = $("checkout-form");
const nameInput = $("name");
const emailInput = $("email");
const toast = $("toast");
const menuButton = $("menu-button");
const navLinks = $("nav-links");

let activeCategory = "All";
let toastTimer;

// ---------- Helpers ----------
const money = (value) => "₹" + value.toLocaleString("en-IN");
const findProduct = (id) => products.find((product) => product.id === Number(id));

function loadCart() {
  const clean = {};
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    // Accept only known products with sensible whole-number quantities
    for (const [id, qty] of Object.entries(saved)) {
      if (findProduct(id) && Number.isInteger(qty) && qty >= 1 && qty <= MAX_QTY) clean[id] = qty;
    }
  } catch (error) {
    // Damaged or blocked storage: start with an empty cart
  }
  return clean;
}

// The cart maps a product id to a quantity, for example { "1": 2 }.
// It is loaded here because loadCart() needs findProduct() above.
let cart = loadCart();

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch (error) {
    showToast("Your browser blocked saving the cart.");
  }
}

function getTotal() {
  return Object.entries(cart).reduce((sum, [id, qty]) => sum + findProduct(id).price * qty, 0);
}

function showToast(text) {
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

// ---------- Products ----------
function renderProducts() {
  const term = $("search").value.trim().toLowerCase();
  const matches = products.filter(
    (p) => (activeCategory === "All" || p.category === activeCategory) && p.name.toLowerCase().includes(term)
  );

  // Product data is written by us, so it is safe to use in innerHTML
  grid.innerHTML = matches.map((p) => `
    <li class="product">
      <img src="${p.image}" alt="${p.name}">
      <div class="product-info">
        <span class="category">${p.category}</span>
        <h3>${p.name}</h3>
        <p class="price">${money(p.price)}</p>
        <button type="button" class="button" data-add="${p.id}" aria-label="Add ${p.name} to cart">Add to Cart</button>
      </div>
    </li>`).join("");

  $("result-count").textContent = `${matches.length} product${matches.length === 1 ? "" : "s"}`;
  $("no-results").hidden = matches.length > 0;
}

function renderFilters() {
  const categories = ["All", ...new Set(products.map((p) => p.category))];
  $("filters").innerHTML = categories
    .map((c) => `<button type="button" data-category="${c}" aria-pressed="${c === activeCategory}">${c}</button>`)
    .join("");
}

// ---------- Cart ----------
function renderCart() {
  const entries = Object.entries(cart);
  const count = entries.reduce((sum, [, qty]) => sum + qty, 0);

  cartList.innerHTML = entries.map(([id, qty]) => {
    const p = findProduct(id);
    return `
      <li class="cart-item">
        <img src="${p.image}" alt="">
        <div>
          <strong>${p.name}</strong>
          <p>${money(p.price)} × ${qty} = ${money(p.price * qty)}</p>
          <div class="qty">
            <button type="button" data-action="decrease" data-id="${id}" aria-label="Decrease ${p.name}" ${qty <= 1 ? "disabled" : ""}>−</button>
            <output>${qty}</output>
            <button type="button" data-action="increase" data-id="${id}" aria-label="Increase ${p.name}" ${qty >= MAX_QTY ? "disabled" : ""}>+</button>
            <button type="button" class="remove" data-action="remove" data-id="${id}" aria-label="Remove ${p.name}">Remove</button>
          </div>
        </div>
      </li>`;
  }).join("");

  $("cart-count").textContent = count;
  $("subtotal").textContent = money(getTotal());
  $("total").textContent = money(getTotal());
  $("empty-cart").hidden = count > 0;
  $("cart-summary").hidden = count === 0;
}

// Save and redraw after every change
function updateCart() {
  saveCart();
  renderCart();
}

function addToCart(id) {
  const product = findProduct(id);
  if ((cart[id] || 0) >= MAX_QTY) {
    showToast(`You can add up to ${MAX_QTY} of one item.`);
    return;
  }
  cart[id] = (cart[id] || 0) + 1;
  updateCart();
  showToast(`✅ ${product.name} added to cart`);
}

function changeCart(id, action) {
  if (!cart[id]) return;
  if (action === "increase") cart[id] = Math.min(cart[id] + 1, MAX_QTY);
  if (action === "decrease") cart[id] = Math.max(cart[id] - 1, 1);
  if (action === "remove") delete cart[id];
  updateCart();

  // Redrawing removes the clicked button, so give keyboard focus back
  const button = cartList.querySelector(`[data-action="${action}"][data-id="${id}"]:not(:disabled)`)
    || cartList.querySelector("button:not(:disabled)")
    || cartDialog.querySelector(".close");
  button.focus();
}

// ---------- Checkout ----------
function openCheckout() {
  if (Object.keys(cart).length === 0) return;

  $("order-list").innerHTML = Object.entries(cart).map(([id, qty]) => {
    const p = findProduct(id);
    return `<li><span>${p.name} × ${qty}</span><span>${money(p.price * qty)}</span></li>`;
  }).join("");
  $("order-subtotal").textContent = money(getTotal());
  $("order-total").textContent = money(getTotal());

  $("checkout-view").hidden = false;
  $("success-view").hidden = true;
  cartDialog.close();
  checkoutDialog.showModal();
}

function setError(input, message) {
  $(`${input.id}-error`).textContent = message;
  if (message) input.setAttribute("aria-invalid", "true");
  else input.removeAttribute("aria-invalid");
  return message === "";
}

function validateName() {
  const value = nameInput.value.trim();
  const valid = /^[\p{L}\p{M} .'-]{2,}$/u.test(value);
  return setError(nameInput, valid ? "" : "Enter your name (at least 2 letters).");
}

function validateEmail() {
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailInput.value.trim());
  return setError(emailInput, valid ? "" : "Enter a valid email, like name@example.com.");
}

// ---------- Event listeners ----------
grid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(button.dataset.add);
});

$("filters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  $("filters").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
  renderProducts();
});

$("search").addEventListener("input", renderProducts);

$("cart-open").addEventListener("click", () => cartDialog.showModal());
$("checkout-button").addEventListener("click", openCheckout);

cartList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (button) changeCart(button.dataset.id, button.dataset.action);
});

// Close buttons, and clicks on the dark area outside a dialog
[cartDialog, checkoutDialog].forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target.closest("[data-close]")) return dialog.close();
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) {
      dialog.close();
    }
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const nameOk = validateName();
  const emailOk = validateEmail();
  if (!nameOk) return nameInput.focus();
  if (!emailOk) return emailInput.focus();

  // textContent keeps anything typed by the user as plain text
  $("success-text").textContent =
    `Thank you, ${nameInput.value.trim()}. Your demo order of ${money(getTotal())} is confirmed. No email is sent and no payment was taken.`;
  $("checkout-view").hidden = true;
  $("success-view").hidden = false;

  cart = {};
  updateCart();
  form.reset();
});

nameInput.addEventListener("input", () => setError(nameInput, ""));
emailInput.addEventListener("input", () => setError(emailInput, ""));

// Mobile menu
function setMenu(open) {
  navLinks.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  menuButton.textContent = open ? "✕" : "☰";
}
menuButton.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
navLinks.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});

// Keep two open tabs in step
window.addEventListener("storage", () => {
  cart = loadCart();
  renderCart();
});

// ---------- Start ----------
renderFilters();
renderProducts();
renderCart();
