const express = require("express");
const path = require("node:path");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

let products = [];
let nextId = 1;
let cartItems = [];
let nextCartItemId = 1;

function validateProduct(body, isUpdate = false) {
  const errors = [];
  const productName =
    body.productName === undefined ? undefined : String(body.productName).trim();
  const category =
    body.category === undefined ? undefined : String(body.category).trim();
  const price = body.price;
  const stock = body.stock;

  if (!isUpdate || body.productName !== undefined) {
    if (!productName) errors.push("productName is mandatory");
  }
  if (!isUpdate || body.category !== undefined) {
    if (!category) errors.push("category is mandatory");
  }
  if (!isUpdate || body.price !== undefined) {
    if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
      errors.push("price must be greater than zero");
    }
  }
  if (!isUpdate || body.stock !== undefined) {
    if (typeof stock !== "number" || !Number.isFinite(stock) || stock < 0) {
      errors.push("stock cannot be negative");
    }
  }

  return errors;
}

function findProductIndex(id) {
  return products.findIndex((product) => product.id === id);
}

function validateQuantity(quantity) {
  return typeof quantity === "number" && Number.isFinite(quantity) && quantity > 0;
}

app.post("/api/products", (req, res) => {
  const errors = validateProduct(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ message: "Validation failed", errors });
  }

  const product = {
    id: String(nextId++),
    productName: String(req.body.productName).trim(),
    category: String(req.body.category).trim(),
    price: req.body.price,
    stock: req.body.stock,
    description: req.body.description === undefined ? "" : String(req.body.description),
    createdAt: new Date(),
  };

  products.push(product);
  return res.status(201).json(product);
});

app.get("/api/products", (req, res) => {
  return res.status(200).json(products);
});

app.get("/api/products/:id", (req, res) => {
  const index = findProductIndex(req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Product not found" });
  }
  return res.status(200).json(products[index]);
});

app.put("/api/products/:id", (req, res) => {
  const index = findProductIndex(req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Product not found" });
  }

  const errors = validateProduct(req.body, true);
  if (errors.length > 0) {
    return res.status(400).json({ message: "Validation failed", errors });
  }

  const current = products[index];
  const updated = { ...current };

  for (const field of ["productName", "category", "price", "stock", "description"]) {
    if (req.body[field] !== undefined) {
      if (field === "productName" || field === "category") {
        updated[field] = String(req.body[field]).trim();
      } else if (field === "description") {
        updated[field] = String(req.body[field]);
      } else {
        updated[field] = req.body[field];
      }
    }
  }

  products[index] = updated;
  return res.status(200).json(updated);
});

app.delete("/api/products/:id", (req, res) => {
  const index = findProductIndex(req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Product not found" });
  }

  const deleted = products[index];
  products.splice(index, 1);
  return res.status(200).json({ message: "Product deleted successfully", product: deleted });
});

app.post("/api/cart", (req, res) => {
  const userName =
    typeof req.body.userName === "string" ? req.body.userName.trim() : "";
  const productId =
    req.body.productId === undefined || req.body.productId === null
      ? ""
      : String(req.body.productId);
  const errors = [];

  if (!userName) errors.push("userName is mandatory");
  if (!productId) errors.push("productId is mandatory");
  if (!validateQuantity(req.body.quantity)) {
    errors.push("quantity must be greater than zero");
  }
  if (errors.length > 0) {
    return res.status(400).json({ message: "Validation failed", errors });
  }

  if (findProductIndex(productId) === -1) {
    return res.status(404).json({ message: "Product not found" });
  }

  const cartItem = {
    id: String(nextCartItemId++),
    userName,
    productId,
    quantity: req.body.quantity,
    addedAt: new Date(),
  };
  cartItems.push(cartItem);
  return res.status(201).json(cartItem);
});

app.get("/api/cart/:userName", (req, res) => {
  const userName = req.params.userName.trim();
  return res
    .status(200)
    .json(cartItems.filter((item) => item.userName === userName));
});

app.put("/api/cart/:id", (req, res) => {
  const index = cartItems.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Cart item not found" });
  }
  if (!validateQuantity(req.body.quantity)) {
    return res.status(400).json({
      message: "Validation failed",
      errors: ["quantity must be greater than zero"],
    });
  }

  cartItems[index] = { ...cartItems[index], quantity: req.body.quantity };
  return res.status(200).json(cartItems[index]);
});

app.delete("/api/cart/:id", (req, res) => {
  const index = cartItems.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Cart item not found" });
  }

  const [deleted] = cartItems.splice(index, 1);
  return res
    .status(200)
    .json({ message: "Cart item removed successfully", item: deleted });
});

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

function resetProducts() {
  products = [];
  nextId = 1;
  cartItems = [];
  nextCartItemId = 1;
}

module.exports = { app, resetProducts };
