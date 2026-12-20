# CodeAlpha Task 1: Simple E-commerce Store

A full stack **MERN** online store built for the **CodeAlpha Full Stack Development Internship**.
The store is called **Parcel**. Shoppers can browse products, open a product page, fill a cart, register or log in, and place an order.

## Features

| Requirement from the task | What is built |
| --- | --- |
| Product listings | Grid of products with search, category filter and sorting |
| Product details page | Image, price, rating, description, stock status, quantity picker |
| Shopping cart | Add, change quantity, remove; kept in the browser so it survives a refresh |
| Order processing | Server checks stock, calculates prices, saves the order, reduces stock |
| User registration / login | Passwords hashed with bcrypt, sessions use JWT tokens |
| Database for products, users, orders | MongoDB with three collections: `products`, `users`, `orders` |

Extra touches: order history page, free shipping over $100, out-of-stock handling, responsive layout.

## Tech stack

- **Frontend:** React, React Router, Vite and Tailwind CSS v4
- **Backend:** Node.js and Express.js
- **Database:** MongoDB with Mongoose
- **Auth:** JSON Web Tokens (`jsonwebtoken`) and `bcryptjs`

## Project structure

```
CodeAlpha_EcommerceStore/
├── api/index.js          Entry point on Vercel (runs the same Express app)
├── client/               React app
│   ├── index.html
│   └── src/
│       ├── main.jsx      Entry point
│       ├── index.css     Tailwind theme: colours, fonts and shared button and form styles
│       ├── App.jsx       Routes and page layout
│       ├── pages/        Shop, ProductPage, Cart, Checkout, AuthPage, Orders, NotFound
│       ├── components/   Header, ProductCard, QtyPicker, Field, RequireLogin and others
│       ├── context/      Login, cart and toast messages, shared by every page
│       └── lib/          API requests, formatting, browser storage
├── server/
│   ├── app.js            Express app: routes, built React files, error handler
│   ├── server.js         Connects to MongoDB and starts the server
│   ├── seed.js           Loads starter products into the database
│   ├── models/           User, Product, Order
│   ├── routes/           auth, products, orders
│   ├── middleware/auth.js  Checks the JWT on protected routes
│   └── utils/
├── vite.config.mjs       React build settings
└── vercel.json           Vercel settings
```

## Run it locally

You need **Node.js 22.22 or newer** and **MongoDB** (installed locally, or a free MongoDB Atlas cluster).

```bash
# 1. Install dependencies
npm install

# 2. Create your settings file
cp .env.example .env        # on Windows: copy .env.example .env
# then open .env and set JWT_SECRET to any long random text.
# If you use MongoDB Atlas, also paste your connection string into MONGO_URI.

# 3. Add starter products (needs internet; run once)
npm run seed

# 4. Start the store
npm run dev
```

Open **http://localhost:5173**. This runs React on port 5173 and Express on port 5000.

To run the finished version the way a live server would, use `npm run build` and then `npm start`, and open http://localhost:5000.

## Deploy on Vercel

1. Create a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster and a database user. Under **Network Access**, allow `0.0.0.0/0`, because Vercel has no fixed IP address.
2. Put the Atlas connection string in your local `.env` as `MONGO_URI`, then run `npm run seed` once to add the products.
3. Import the repository in Vercel and add two environment variables: `MONGO_URI` and `JWT_SECRET`.
4. Deploy. `vercel.json` already has the build settings.

## API endpoints

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | No | Create an account |
| POST | `/api/auth/login` | No | Log in and get a token |
| GET | `/api/auth/me` | Yes | Current user |
| GET | `/api/products` | No | List products (`?search=`, `?category=`, `?sort=`) |
| GET | `/api/products/categories` | No | List categories |
| GET | `/api/products/:id` | No | Single product |
| POST | `/api/orders` | Yes | Place an order |
| GET | `/api/orders/mine` | Yes | My orders |
| GET | `/api/orders/:id` | Yes | One of my orders |

## How it works

1. **Browsing.** The shop page calls `GET /api/products` with the current search, category and sort, and React renders a card for each one. The filters are kept in the address, so a search can be shared or refreshed.
2. **Cart.** Items are stored in the browser's `localStorage`. React Context shares the cart, so the header badge updates whenever it changes.
3. **Login.** The server hashes the password with bcrypt and returns a JWT. The browser saves it and sends it as `Authorization: Bearer <token>` on protected requests.
4. **Placing an order.** The browser sends only product ids and quantities. The server loads the real prices from MongoDB, checks the stock, reduces it with a conditional update (so the last item cannot be sold twice), works out shipping and the total, and saves the order. If anything fails halfway, the reserved stock is put back.
5. **Security basics.** Passwords are hashed, totals are never trusted from the browser, orders can only be read by their owner, request bodies are type-checked to block NoSQL injection, and React escapes all data before it is shown on a page.

## Notes

- Payments are a demo. "Card (demo)" does not collect or charge anything.
- `npm run seed` first tries to pull fresh product data (including real photos) from the free [DummyJSON](https://dummyjson.com) API. If that request fails for any reason (no internet, antivirus/firewall blocking Node, a restrictive network), it automatically falls back to the offline catalogue bundled in `server/seed-data.json`. The offline catalogue uses generated placeholder graphics labelled with each product's name instead of real photos, since it doesn't depend on any external image service either.
