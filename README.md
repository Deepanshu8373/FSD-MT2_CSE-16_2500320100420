# Product & Cart Manager

A browser-based product catalog and shopping cart manager backed by a Node.js and Express REST API.

## Start

```powershell
npm install
npm start
```

Open [http://localhost:3005](http://localhost:3005) in your browser. The same server hosts the UI and the API; no separate frontend server is needed. Stop it with `Ctrl+C`.

Product and cart data is held in memory and will reset when the server restarts.

## Test

```powershell
npm test
```

## Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/products` | Create a product |
| GET | `/api/products` | Retrieve all products |
| GET | `/api/products/:id` | Retrieve a product |
| PUT | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |

## Shopping Cart Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/cart` | Add a product to a user's cart |
| GET | `/api/cart/:userName` | Retrieve a user's cart items |
| PUT | `/api/cart/:id` | Update a cart item's quantity |
| DELETE | `/api/cart/:id` | Remove a cart item |

Cart additions require a non-empty `userName`, an existing `productId`, and a positive `quantity`.

## Using the UI

- Add, edit, delete, and refresh products in the Products tab.
- Enter a customer username in the Shopping cart tab to view their cart.
- Use **Add to cart** on a product to add it to the currently selected customer's cart.
- Update quantities or remove items directly from the cart.
