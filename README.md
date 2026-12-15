# Product Management API

A Node.js and Express REST API implementing the Module 1 product management requirements.

## Start

```powershell
npm install
npm start
```

The API runs at `http://localhost:3005`.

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
