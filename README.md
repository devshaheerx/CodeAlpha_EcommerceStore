# Parcel: MERN E-commerce Store

A full-stack online store built with **MongoDB, Express, React and Node.js** for the **CodeAlpha Full Stack Development Internship** (Task 1).

Shoppers can browse and search products, open a product page, fill a cart, create an account, check out and see their order history. The React frontend and the Express API run together as one project on Vercel.

**[Live demo](https://code-alpha-ecommerce-store-iota.vercel.app/)**

> This is a demo store. No real payments are taken, and "Card (demo)" collects no card details.

## Features

### Shopping
- **Product catalogue:** 60 products across 10 categories, each with a photo, price, rating and stock level
- **Search:** finds products by name, brand or description, and waits until you stop typing
- **Category filters and sorting:** featured, price low to high, price high to low, or top rated
- **Shareable filters:** the search, category and sort are kept in the address, so a filtered page can be refreshed or shared
- **Product page:** full details, stock status and a quantity picker limited by the stock available
- **Stock labels:** "Only 3 left" and "Out of stock", with sold-out items that can't be added to the cart

### Cart and checkout
- **Shopping cart:** change quantities or remove items, and the cart is kept after a refresh
- **Cart stays in step across tabs:** a change in one tab shows up in the others
- **Shipping:** free on orders over $100, otherwise a flat $5
- **Checkout:** delivery details with clear error messages, and a choice of cash on delivery or demo card
- **Order history:** each order shows its number, date, items, total, delivery address and status

### Accounts
- **Register and log in:** passwords are hashed with bcrypt, and sessions use JWT tokens
- **Protected pages:** checkout and order history need an account, and logging in brings you back to the page you wanted
- **Expired sessions:** if a token is no longer valid, the shopper is sent to log in again

### Quality
- **Responsive:** tested from 320px phones to 1920px screens
- **Accessible:** labelled form fields, keyboard focus styles, live updates for screen readers, and reduced-motion support
- **Loading and error states:** placeholders while data loads, a "Try again" button when the server can't be reached, and a 404 page

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, React Router, Vite |
| Styling | Tailwind CSS v4 |
| Backend | Node.js, Express.js (REST API) |
| Database | MongoDB Atlas with Mongoose |
| Authentication | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| Hosting | Vercel (React app and Express API in one project) |

## How it works

1. **Browsing.** The shop page calls `GET /api/products` with the current search, category and sort. Express builds a MongoDB query, and React renders a card for each product.
2. **Shared state.** React Context holds the login session, the cart and the toast messages, so every page can use them without passing props down.
3. **Cart.** The cart is saved in the browser's `localStorage`. The header badge updates as soon as it changes.
4. **Login.** The server checks the password against its bcrypt hash and returns a JWT. React sends it as `Authorization: Bearer <token>` on protected requests, and Express middleware checks it.
5. **Placing an order.** The browser sends only product IDs and quantities. The server:
   - loads the real prices from MongoDB, so prices can't be changed in the browser
   - reduces stock with a conditional update, so the last item can't be sold twice
   - works out shipping and the total
   - saves the order, and puts the stock back if anything fails halfway
6. **Deployment.** On Vercel, the built React files are served from a CDN, and every `/api` request runs the same Express app as a serverless function. It reuses one database connection between requests.

## Security

- Passwords are hashed with bcrypt and never sent back to the browser
- Prices and totals are always calculated on the server
- Shoppers can only see their own orders
- Request values are type-checked to block NoSQL injection, and search text is escaped before it is used in a regular expression
- React escapes all data before showing it, which prevents script injection
- After logging in, the app only redirects to pages on this site, never to another website
- Secrets are kept in environment variables and are not stored in the repository

## API endpoints

| Method | Endpoint | Login needed | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | No | Create an account |
| POST | `/api/auth/login` | No | Log in and get a token |
| GET | `/api/auth/me` | Yes | Get the logged-in user |
| GET | `/api/products` | No | List products. Optional: `?search=`, `?category=`, `?sort=` |
| GET | `/api/products/categories` | No | List categories |
| GET | `/api/products/:id` | No | Get one product |
| POST | `/api/orders` | Yes | Place an order |
| GET | `/api/orders/mine` | Yes | List my orders |
| GET | `/api/orders/:id` | Yes | Get one of my orders |

`sort` can be `featured`, `price_asc`, `price_desc` or `rating`.

## Database

MongoDB has three collections:

| Collection | What it stores |
| --- | --- |
| `products` | Name, description, price, category, brand, image, rating and stock |
| `users` | Name, email and hashed password |
| `orders` | The user, a copy of each item at the time of purchase, the delivery address, payment method, prices and status |

Each order keeps its own copy of the product name, price and image, so old orders stay correct if a product changes later.

## Project structure

```
CodeAlpha_EcommerceStore/
├── api/
│   └── index.js            Vercel entry point: runs the Express app as a serverless function
├── client/                 React app
│   ├── index.html
│   └── src/
│       ├── main.jsx        Entry point: router and context providers
│       ├── App.jsx         Routes and page layout
│       ├── index.css       Tailwind theme: colours, fonts, shared button and form styles
│       ├── pages/          Shop, ProductPage, Cart, Checkout, AuthPage, Orders, NotFound
│       ├── components/     Header, Footer, ProductCard, QtyPicker, Field, RequireLogin and more
│       ├── context/        AuthContext, CartContext, ToastContext
│       └── lib/            API requests, formatting, browser storage
├── server/
│   ├── app.js              Express app: routes, React files and error handler
│   ├── server.js           Starts the server locally
│   ├── seed.js             Loads products into the database
│   ├── seed-data.json      Backup product list, used if DummyJSON can't be reached
│   ├── config/db.js        MongoDB connection, reused between requests
│   ├── models/             User, Product, Order
│   ├── routes/             auth, products, orders
│   ├── middleware/auth.js  Checks the JWT on protected routes
│   └── utils/              Async error handling and input helpers
├── .env.example
├── vite.config.mjs
├── vercel.json
└── package.json
```

## Getting started

### What you need

- [Node.js](https://nodejs.org/) 22.22 or newer
- A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster, or MongoDB installed on your computer

### 1. Clone and install

```bash
git clone https://github.com/devshaheerx/CodeAlpha_EcommerceStore.git
cd CodeAlpha_EcommerceStore
npm install
```

### 2. Create your `.env` file

```bash
cp .env.example .env
```

On Windows Command Prompt, use `copy .env.example .env`. Then fill it in:

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_string
```

| Variable | What it is |
| --- | --- |
| `PORT` | Port for the Express server while developing |
| `MONGO_URI` | Your MongoDB connection string. Put the database name before the `?`, for example `...mongodb.net/codealpha_store?retryWrites=true` |
| `JWT_SECRET` | Any long random text, used to sign login tokens |

To make a random secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Add the products

```bash
npm run seed
```

This downloads 60 products from the free [DummyJSON](https://dummyjson.com) API and saves them in your database. If DummyJSON can't be reached, it uses the backup list in `server/seed-data.json`, which shows simple placeholder images instead of photos.

Running it again replaces all products and resets their stock.

### 4. Start the app

```bash
npm run dev
```

Open http://localhost:5173. This starts React on port 5173 and Express on port 5000 together.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts React and Express together for development |
| `npm run build` | Builds the React app into `client/dist` |
| `npm start` | Runs Express, which also serves the built React app, on http://localhost:5000 |
| `npm run seed` | Loads the products into MongoDB |

## Deploy on Vercel

1. In MongoDB Atlas, open **Network Access** and allow `0.0.0.0/0`. Vercel has no fixed IP address, so your strong database password is what protects the database.
2. Run `npm run seed` once with your Atlas `MONGO_URI`, so the live database has products.
3. In Vercel, import the repository and set **Application Preset** to **Other**. The build settings come from `vercel.json`.
4. Add two environment variables: `MONGO_URI` and `JWT_SECRET`.
5. Click **Deploy**.

## Author

**Syed Shaheer Ahmed**

- Portfolio: [shaheer-portfolio-sage.vercel.app](https://shaheer-portfolio-sage.vercel.app)
- GitHub: [@devshaheerx](https://github.com/devshaheerx)
- LinkedIn: [syedshaheerahmeddev](https://linkedin.com/in/syedshaheerahmeddev)

Built for the CodeAlpha Full Stack Development Internship.
