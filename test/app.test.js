const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const { app, resetProducts } = require("../app");

test.beforeEach(() => {
  resetProducts();
});

test("serves the local management UI and its assets", async () => {
  const page = await request(app).get("/");
  assert.equal(page.status, 200);
  assert.match(page.headers["content-type"], /text\/html/);

  const script = await request(app).get("/app.js");
  assert.equal(script.status, 200);
  assert.match(script.headers["content-type"], /javascript/);
});

test("creates a product and lists it", async () => {
  const created = await request(app).post("/api/products").send({
    productName: "Laptop",
    category: "Electronics",
    price: 50000,
    stock: 10,
    description: "Portable computer",
  });

  assert.equal(created.status, 201);
  assert.equal(created.body.productName, "Laptop");
  assert.equal(created.body.category, "Electronics");
  assert.equal(created.body.price, 50000);
  assert.ok(created.body.createdAt);

  const listed = await request(app).get("/api/products");
  assert.equal(listed.status, 200);
  assert.equal(listed.body.length, 1);
});

test("rejects invalid required fields and values", async () => {
  const response = await request(app).post("/api/products").send({
    productName: "",
    category: "",
    price: 0,
    stock: -1,
  });

  assert.equal(response.status, 400);
  assert.ok(response.body.errors.includes("productName is mandatory"));
  assert.ok(response.body.errors.includes("category is mandatory"));
  assert.ok(response.body.errors.includes("price must be greater than zero"));
  assert.ok(response.body.errors.includes("stock cannot be negative"));
});

test("gets, updates, and deletes a product", async () => {
  const created = await request(app).post("/api/products").send({
    productName: "Phone",
    category: "Electronics",
    price: 20000,
    stock: 5,
  });

  const id = created.body.id;

  const fetched = await request(app).get(`/api/products/${id}`);
  assert.equal(fetched.status, 200);

  const updated = await request(app).put(`/api/products/${id}`).send({
    price: 18000,
    stock: 8,
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.price, 18000);
  assert.equal(updated.body.stock, 8);

  const deleted = await request(app).delete(`/api/products/${id}`);
  assert.equal(deleted.status, 200);

  const missing = await request(app).get(`/api/products/${id}`);
  assert.equal(missing.status, 404);
});

test("adds, lists, updates, and removes a user's cart item", async () => {
  const product = await request(app).post("/api/products").send({
    productName: "Headphones",
    category: "Electronics",
    price: 2500,
    stock: 12,
  });

  const added = await request(app).post("/api/cart").send({
    userName: "alex",
    productId: product.body.id,
    quantity: 2,
  });
  assert.equal(added.status, 201);
  assert.equal(added.body.productId, product.body.id);
  assert.ok(added.body.addedAt);

  const listed = await request(app).get("/api/cart/alex");
  assert.equal(listed.status, 200);
  assert.equal(listed.body.length, 1);

  const updated = await request(app)
    .put(`/api/cart/${added.body.id}`)
    .send({ quantity: 3 });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.quantity, 3);

  const removed = await request(app).delete(`/api/cart/${added.body.id}`);
  assert.equal(removed.status, 200);
  assert.equal((await request(app).get("/api/cart/alex")).body.length, 0);
});

test("rejects invalid cart items and unknown products", async () => {
  const invalid = await request(app).post("/api/cart").send({
    userName: "",
    productId: "missing",
    quantity: 0,
  });
  assert.equal(invalid.status, 400);
  assert.equal(invalid.body.errors.length, 2);

  const unknownProduct = await request(app).post("/api/cart").send({
    userName: "alex",
    productId: "missing",
    quantity: 1,
  });
  assert.equal(unknownProduct.status, 404);
});
