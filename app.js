const express = require("express");

const app = express();
app.use(express.json());

let products = [];
let nextId = 1;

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

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

function resetProducts() {
  products = [];
  nextId = 1;
}

module.exports = { app, resetProducts };
