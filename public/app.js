const productForm = document.querySelector("#product-form");
const productList = document.querySelector("#product-list");
const cartLookup = document.querySelector("#cart-lookup");
const cartList = document.querySelector("#cart-list");
const notice = document.querySelector("#notice");
let products = [];
let currentUser = "";
let noticeTimer;

async function api(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });
  const data = await response.json();
  if (!response.ok) {
    const message = data?.errors?.join(", ") || data?.message || `Request failed (${response.status})`;
    throw new Error(message);
  }
  return data;
}

function showNotice(message, isError = false) {
  window.clearTimeout(noticeTimer);
  notice.textContent = message;
  notice.classList.toggle("error", isError);
  notice.hidden = false;
  noticeTimer = window.setTimeout(() => {
    notice.hidden = true;
  }, 4500);
}

function formatPrice(value) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(value);
}

function makeButton(label, className, action, id) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.dataset.action = action;
  button.dataset.id = id;
  return button;
}

function renderProducts() {
  document.querySelector("#product-count").textContent = products.length;
  document.querySelector("#catalog-summary").textContent =
    `${products.length} ${products.length === 1 ? "product" : "products"} in your catalog`;
  productList.replaceChildren();

  if (products.length === 0) {
    productList.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1">
        <span class="empty-icon" aria-hidden="true">＋</span>
        <h3>Your catalog is empty</h3>
        <p>Add your first product using the form above.</p>
      </div>`;
    return;
  }

  for (const product of products) {
    const card = document.createElement("article");
    card.className = "product-card";
    const top = document.createElement("div");
    top.className = "product-card-top";
    const category = document.createElement("span");
    category.className = "category-tag";
    category.textContent = product.category;
    const stock = document.createElement("span");
    stock.className = "stock-tag";
    stock.textContent = `${product.stock} in stock`;
    top.append(category, stock);

    const name = document.createElement("h3");
    name.textContent = product.productName;
    const description = document.createElement("p");
    description.className = "product-description";
    description.textContent = product.description || "No description provided.";
    const bottom = document.createElement("div");
    bottom.className = "product-card-bottom";
    const price = document.createElement("span");
    price.className = "price";
    price.textContent = formatPrice(product.price);
    const actions = document.createElement("div");
    actions.className = "product-actions";
    actions.append(
      makeButton("Add to cart", "button primary small", "add-to-cart", product.id),
      makeButton("Edit", "icon-button", "edit", product.id),
      makeButton("Delete", "icon-button danger", "delete", product.id),
    );
    bottom.append(price, actions);
    card.append(top, name, description, bottom);
    productList.append(card);
  }
}

async function loadProducts() {
  products = await api("/api/products");
  renderProducts();
}

function resetProductForm() {
  productForm.reset();
  document.querySelector("#product-id").value = "";
  document.querySelector("#product-form-title").textContent = "Add a product";
  document.querySelector("#save-product").textContent = "Add product";
  document.querySelector("#cancel-edit").hidden = true;
}

function renderCart(items) {
  cartList.replaceChildren();
  if (items.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    const icon = document.createElement("span");
    icon.className = "empty-icon";
    icon.textContent = "□";
    const heading = document.createElement("h3");
    heading.textContent = "This cart is empty";
    const detail = document.createElement("p");
    detail.textContent = "Add products from the catalog to get started.";
    empty.append(icon, heading, detail);
    cartList.append(empty);
    return;
  }

  const list = document.createElement("div");
  list.className = "cart-list";
  for (const item of items) {
    const product = products.find((entry) => entry.id === item.productId);
    const row = document.createElement("div");
    row.className = "cart-row";
    const info = document.createElement("div");
    info.className = "cart-product";
    info.textContent = product ? product.productName : "Product no longer in catalog";
    const detail = document.createElement("small");
    detail.textContent = product ? `${product.category} · ${formatPrice(product.price)} each` : `Product ID: ${item.productId}`;
    info.append(detail);

    const quantity = document.createElement("input");
    quantity.type = "number";
    quantity.min = "0.01";
    quantity.step = "0.01";
    quantity.value = item.quantity;
    quantity.setAttribute("aria-label", `Quantity for ${info.firstChild.textContent}`);
    const actions = document.createElement("div");
    actions.className = "cart-actions";
    actions.append(
      makeButton("Update", "button secondary small", "update-cart", item.id),
      makeButton("Remove", "icon-button danger", "remove-cart", item.id),
    );
    row.append(info, quantity, actions);
    list.append(row);
  }
  cartList.append(list);
}

async function loadCart(userName = currentUser) {
  if (!userName) return;
  currentUser = userName;
  document.querySelector("#cart-user").value = userName;
  const items = await api(`/api/cart/${encodeURIComponent(userName)}`);
  renderCart(items);
}

productForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const id = document.querySelector("#product-id").value;
  const body = {
    productName: document.querySelector("#product-name").value.trim(),
    category: document.querySelector("#product-category").value.trim(),
    price: Number(document.querySelector("#product-price").value),
    stock: Number(document.querySelector("#product-stock").value),
    description: document.querySelector("#product-description").value.trim(),
  };
  try {
    await api(id ? `/api/products/${id}` : "/api/products", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(body),
    });
    resetProductForm();
    await loadProducts();
    showNotice(id ? "Product updated." : "Product added to the catalog.");
  } catch (error) {
    showNotice(error.message, true);
  }
});

productList.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const product = products.find((entry) => entry.id === button.dataset.id);
  if (!product) return;

  try {
    if (button.dataset.action === "edit") {
      document.querySelector("#product-id").value = product.id;
      document.querySelector("#product-name").value = product.productName;
      document.querySelector("#product-category").value = product.category;
      document.querySelector("#product-price").value = product.price;
      document.querySelector("#product-stock").value = product.stock;
      document.querySelector("#product-description").value = product.description;
      document.querySelector("#product-form-title").textContent = "Edit product";
      document.querySelector("#save-product").textContent = "Save changes";
      document.querySelector("#cancel-edit").hidden = false;
      document.querySelector("#product-name").focus();
    } else if (button.dataset.action === "delete") {
      if (!window.confirm(`Delete "${product.productName}"?`)) return;
      await api(`/api/products/${product.id}`, { method: "DELETE" });
      await loadProducts();
      showNotice("Product deleted.");
    } else if (button.dataset.action === "add-to-cart") {
      if (!currentUser) {
        document.querySelector('[data-tab="cart"]').click();
        document.querySelector("#cart-user").focus();
        showNotice("Enter a customer username before adding items to a cart.", true);
        return;
      }
      await api("/api/cart", {
        method: "POST",
        body: JSON.stringify({ userName: currentUser, productId: product.id, quantity: 1 }),
      });
      if (!document.querySelector("#cart-panel").hidden) await loadCart();
      showNotice(`Added "${product.productName}" to ${currentUser}'s cart.`);
    }
  } catch (error) {
    showNotice(error.message, true);
  }
});

document.querySelector("#cancel-edit").addEventListener("click", resetProductForm);
document.querySelector("#refresh-products").addEventListener("click", async () => {
  try {
    await loadProducts();
    showNotice("Catalog refreshed.");
  } catch (error) {
    showNotice(error.message, true);
  }
});

cartLookup.addEventListener("submit", async (event) => {
  event.preventDefault();
  const userName = document.querySelector("#cart-user").value.trim();
  if (!userName) return;
  try {
    await loadCart(userName);
  } catch (error) {
    showNotice(error.message, true);
  }
});

cartList.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const row = button.closest(".cart-row");
  if (!row) return;
  try {
    if (button.dataset.action === "update-cart") {
      const quantity = Number(row.querySelector("input").value);
      await api(`/api/cart/${button.dataset.id}`, {
        method: "PUT",
        body: JSON.stringify({ quantity }),
      });
      await loadCart();
      showNotice("Cart quantity updated.");
    } else if (button.dataset.action === "remove-cart") {
      await api(`/api/cart/${button.dataset.id}`, { method: "DELETE" });
      await loadCart();
      showNotice("Item removed from cart.");
    }
  } catch (error) {
    showNotice(error.message, true);
  }
});

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((entry) => {
      const active = entry === tab;
      entry.classList.toggle("active", active);
      entry.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".panel").forEach((panel) => {
      const active = panel.id === `${tab.dataset.tab}-panel`;
      panel.hidden = !active;
      panel.classList.toggle("active", active);
    });
  });
});

async function initialize() {
  try {
    await loadProducts();
    const savedUser = localStorage.getItem("storefront-user");
    if (savedUser) {
      currentUser = savedUser;
      document.querySelector("#cart-user").value = savedUser;
    }
  } catch (error) {
    showNotice(`Could not connect to the local API: ${error.message}`, true);
  }
}

document.querySelector("#cart-user").addEventListener("change", (event) => {
  const userName = event.target.value.trim();
  if (userName) {
    currentUser = userName;
    localStorage.setItem("storefront-user", userName);
  }
});

initialize();
