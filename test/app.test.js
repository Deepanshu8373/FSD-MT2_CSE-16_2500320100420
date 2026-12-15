const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const { app, resetProducts } = require("../app");

test.beforeEach(() => {
  resetProducts();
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
