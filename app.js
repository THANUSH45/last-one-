const app = document.getElementById("app");
const cartCount = document.getElementById("cartCount");
const menuBtn = document.getElementById("menuBtn");
const navMenu = document.getElementById("navMenu");

let products = [];
let cart = JSON.parse(localStorage.getItem("shopsphere-cart")) || [];

menuBtn.addEventListener("click", () => navMenu.classList.toggle("open"));
window.addEventListener("hashchange", router);
window.addEventListener("load", init);

async function init() {
  await loadProducts();
  updateCartCount();
  router();
}

async function loadProducts() {
  try {
    const response = await fetch("products.json");
    if (!response.ok) throw new Error("Failed to load products.");
    products = await response.json();
  } catch (error) {
    app.innerHTML = `<div class="container section"><p class="error">${error.message}</p></div>`;
  }
}

function router() {
  const hash = location.hash || "#/home";
  const [route, id] = hash.replace("#/", "").split("/");
  navMenu.classList.remove("open");
  if (route === "home") renderHome();
  else if (route === "products") renderProducts();
  else if (route === "product") renderProductDetails(Number(id));
  else if (route === "cart") renderCart();
  else if (route === "about") renderAbout();
  else renderHome();
  app.focus();
}

function renderHome() {
  app.innerHTML = `
    <section class="container hero">
      <div class="hero-card">
        <p class="eyebrow">Full-Stack Deployment & Project Architecture</p>
        <h1>Modern E-Commerce Product Catalog</h1>
        <p class="lead">A responsive capstone app with modular frontend architecture, client-side routing, search, filters, JSON data, cart management, localStorage, and deployment-ready structure.</p>
        <a class="btn" href="#/products">Explore Products</a>
      </div>
      <div class="hero-stats">
        <div class="stat"><strong>${products.length}</strong><span>Products</span></div>
        <div class="stat"><strong>4</strong><span>Categories</span></div>
        <div class="stat"><strong>SPA</strong><span>Routing</span></div>
      </div>
    </section>
    <section class="container section">
      <h2>Featured Products</h2>
      <div class="product-grid">${products.slice(0, 3).map(productCard).join("")}</div>
    </section>`;
}

function renderProducts() {
  const categories = ["All", ...new Set(products.map((product) => product.category))];
  app.innerHTML = `
    <section class="container section">
      <p class="eyebrow">Product Catalog</p>
      <h1>Browse Products</h1>
      <p class="lead">Search, filter, and sort products dynamically using JavaScript.</p>
      <div class="toolbar">
        <input id="searchInput" type="search" placeholder="Search products..." aria-label="Search products">
        <select id="categoryFilter" aria-label="Filter by category">
          ${categories.map((category) => `<option value="${category}">${category}</option>`).join("")}
        </select>
        <select id="sortFilter" aria-label="Sort products">
          <option value="default">Default</option>
          <option value="low-high">Price: Low to High</option>
          <option value="high-low">Price: High to Low</option>
          <option value="rating">Highest Rating</option>
        </select>
      </div>
      <div id="productsGrid" class="product-grid"></div>
    </section>`;
  const searchInput = document.getElementById("searchInput");
  const categoryFilter = document.getElementById("categoryFilter");
  const sortFilter = document.getElementById("sortFilter");
  const productsGrid = document.getElementById("productsGrid");

  function updateProducts() {
    let list = [...products];
    const searchText = searchInput.value.toLowerCase();
    const category = categoryFilter.value;
    const sort = sortFilter.value;
    if (category !== "All") list = list.filter((product) => product.category === category);
    if (searchText) list = list.filter((product) => product.name.toLowerCase().includes(searchText) || product.category.toLowerCase().includes(searchText));
    if (sort === "low-high") list.sort((a, b) => a.price - b.price);
    if (sort === "high-low") list.sort((a, b) => b.price - a.price);
    if (sort === "rating") list.sort((a, b) => b.rating - a.rating);
    productsGrid.innerHTML = list.length ? list.map(productCard).join("") : `<p class="empty">No products found.</p>`;
  }
  searchInput.addEventListener("input", updateProducts);
  categoryFilter.addEventListener("change", updateProducts);
  sortFilter.addEventListener("change", updateProducts);
  updateProducts();
}

function productCard(product) {
  return `
    <article class="product-card">
      <div class="product-image">${product.icon}</div>
      <div class="product-body">
        <div class="product-meta"><span>${product.category}</span><span>⭐ ${product.rating}</span></div>
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <p class="price">₹${product.price}</p>
        <div class="card-actions">
          <a class="btn secondary" href="#/product/${product.id}">View Details</a>
          <button class="btn" onclick="addToCart(${product.id})">Add to Cart</button>
        </div>
      </div>
    </article>`;
}

function renderProductDetails(id) {
  const product = products.find((item) => item.id === id);
  if (!product) {
    app.innerHTML = `<section class="container section"><p class="error">Product not found.</p></section>`;
    return;
  }
  app.innerHTML = `
    <section class="container section details-layout">
      <div class="details-image">${product.icon}</div>
      <article class="details-panel">
        <p class="eyebrow">${product.category}</p>
        <h1>${product.name}</h1>
        <p class="lead">${product.description}</p>
        <p>⭐ Rating: <strong>${product.rating}</strong></p>
        <p class="price">₹${product.price}</p>
        <button class="btn" onclick="addToCart(${product.id})">Add to Cart</button>
        <a class="btn secondary" href="#/products">Back to Products</a>
      </article>
    </section>`;
}

function addToCart(id) {
  const existingItem = cart.find((item) => item.id === id);
  if (existingItem) existingItem.quantity += 1;
  else cart.push({ id, quantity: 1 });
  saveCart();
  updateCartCount();
  alert("Product added to cart!");
}

function renderCart() {
  if (cart.length === 0) {
    app.innerHTML = `<section class="container section"><h1>Your Cart</h1><p class="empty">Your cart is empty.</p><a class="btn" href="#/products">Shop Now</a></section>`;
    return;
  }
  const total = cart.reduce((sum, item) => {
    const product = products.find((p) => p.id === item.id);
    return sum + product.price * item.quantity;
  }, 0);
  app.innerHTML = `<section class="container section"><h1>Your Cart</h1><div class="cart-panel"><div class="cart-list">${cart.map(cartItem).join("")}</div><h2>Total: ₹${total}</h2><button class="btn" onclick="checkout()">Checkout</button></div></section>`;
}

function cartItem(item) {
  const product = products.find((p) => p.id === item.id);
  return `<article class="cart-item"><div><h3>${product.icon} ${product.name}</h3><p>₹${product.price} × ${item.quantity} = <strong>₹${product.price * item.quantity}</strong></p></div><div class="qty-controls"><button class="small-btn" onclick="changeQuantity(${item.id}, -1)">−</button><strong>${item.quantity}</strong><button class="small-btn" onclick="changeQuantity(${item.id}, 1)">+</button><button class="small-btn danger" onclick="removeFromCart(${item.id})">Remove</button></div></article>`;
}

function changeQuantity(id, amount) {
  cart = cart.map((item) => item.id === id ? { ...item, quantity: item.quantity + amount } : item).filter((item) => item.quantity > 0);
  saveCart();
  updateCartCount();
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter((item) => item.id !== id);
  saveCart();
  updateCartCount();
  renderCart();
}

function checkout() {
  alert("Checkout simulation completed. Thank you!");
  cart = [];
  saveCart();
  updateCartCount();
  renderCart();
}

function saveCart() {
  localStorage.setItem("shopsphere-cart", JSON.stringify(cart));
}

function updateCartCount() {
  cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
}

function renderAbout() {
  app.innerHTML = `<section class="container section"><article class="info-panel"><p class="eyebrow">About Project</p><h1>Project Architecture</h1><p class="lead">This capstone project combines prior frontend knowledge into a deployment-ready e-commerce catalog application.</p><div class="feature-grid"><div class="feature-card"><h3>Modular JS</h3><p>Reusable render and state functions.</p></div><div class="feature-card"><h3>Routing</h3><p>Hash-based client-side routing for smooth navigation.</p></div><div class="feature-card"><h3>Optimized Assets</h3><p>Lightweight emoji product visuals and clean CSS.</p></div><div class="feature-card"><h3>Deploy Ready</h3><p>Works on GitHub Pages, Netlify, Vercel, or Render.</p></div></div></article></section>`;
}
