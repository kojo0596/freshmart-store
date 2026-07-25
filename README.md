# FreshMart — Online Supermarket

A full online supermarket store: customers browse groceries and electronics,
add to cart, create an account, check out and track orders. The store owner
logs into a separate admin dashboard to see every order come in, update its
status, and manage the catalog.

```
supermarket-store/
├── backend/     Node.js + Express + MongoDB API (accounts, products, orders, payments)
├── frontend/    Responsive HTML/CSS/JS storefront + admin dashboard
└── DEPLOYMENT.md   Step-by-step guide to putting this live on the internet
```

## What's included

- **Storefront**: home page, category browsing, search & filters, product pages,
  cart, multi-step checkout — fully responsive (phone/tablet/desktop).
- **Customer accounts**: register/login, saved delivery address, order history.
- **Admin dashboard**: separate login, live stats, full order list with status
  updates (pending → confirmed → packed → out for delivery → delivered).
- **Payments**: works instantly in test/mock mode (no setup needed). Stripe
  card-payment code is included and can be switched on with your own Stripe
  keys — see DEPLOYMENT.md.
- **29 seeded products** across groceries (rice, tomatoes, vegetables, fruit,
  dairy, meat, beverages, etc.) and electronics (phones, TVs, appliances,
  accessories), each with a generated product image.

### About the product images
Your sandbox couldn't reach the internet to download real stock photos, so
every product ships with a clean, generated placeholder graphic (colored
card + icon + name) instead — no copyright issues, and the site looks
complete right away. Swap in real photos any time: just replace the matching
file in `frontend/images/` (same filename) with a real photo, or update the
`image` field in `backend/seed/products.json` to a new filename/URL and
re-seed.

## Quick start (run it on your own computer)

**1. Install Node.js** (v18+) if you don't have it: https://nodejs.org

**2. Get a free MongoDB database** at https://www.mongodb.com/atlas (takes
about 5 minutes) — create a free cluster, a database user, and copy the
connection string.

**3. Set up the backend**
```bash
cd backend
npm install
cp .env.example .env
# open .env and paste in your MongoDB connection string (MONGO_URI)
npm run seed      # loads the 29 products + creates a default admin account
npm start         # starts the API at http://localhost:5000
```

The seed script prints your admin login (default: `admin@freshmart.com` /
`Admin123!` — change this password after logging in once, or edit
`ADMIN_EMAILS` in `.env` before seeding to use your own email).

**4. Open the site** — with the backend running, just open
`frontend/index.html` in your browser (or visit `http://localhost:5000`,
since the backend also serves the frontend for you). Browse products, create
a customer account, add items to your cart, and check out. Then log in at
`admin-login.html` to see the order appear.

If you open the frontend files without starting the backend, the site still
displays products (using a bundled demo copy of the catalog) but registering,
logging in, and checking out need the real backend running.

## Deploying it live for real customers

See **DEPLOYMENT.md** for the full walkthrough (free-tier friendly): hosting
the backend on Render or Railway, keeping MongoDB Atlas as your database, and
turning on real Stripe card payments.
