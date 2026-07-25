# Deploying FreshMart Live

This turns the project from "running on your laptop" into a real website with
a real database and (optionally) real card payments.

## 1. Database — MongoDB Atlas (free tier)

1. Create an account at https://www.mongodb.com/atlas
2. Create a free (M0) cluster.
3. Under **Database Access**, create a database user with a password.
4. Under **Network Access**, add `0.0.0.0/0` (allow from anywhere) so your
   hosted backend can reach it.
5. Click **Connect → Drivers**, copy the connection string. It looks like:
   `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/freshmart`

## 2. Hosting the backend — Render (free tier works)

1. Push the `supermarket-store` folder to a GitHub repository.
2. At https://render.com, create a **New Web Service**, connect your repo.
3. Set:
   - **Root directory**: `backend`
   - **Build command**: `npm install`
   - **Start command**: `npm start`
4. Add environment variables (from `backend/.env.example`):
   - `MONGO_URI` — your Atlas connection string
   - `JWT_SECRET` — any long random string
   - `ADMIN_EMAILS` — the email(s) that should become admin accounts
   - `PAYMENT_MODE` — `mock` to start, or `stripe` once you've done step 4
   - `STRIPE_SECRET_KEY` — only needed if `PAYMENT_MODE=stripe`
5. Deploy. Render gives you a live URL like `https://freshmart-api.onrender.com`.
6. Run the seed script once, from your own machine, pointed at the live
   database: `cd backend && MONGO_URI="<your atlas uri>" npm run seed`

Because `server.js` also serves the `frontend` folder as static files, once
this is deployed your whole site — storefront, checkout, and admin dashboard
— is live at that one Render URL. No separate frontend hosting needed.

(Railway, Fly.io, or a basic VPS all work the same way if you prefer them
over Render.)

## 3. Custom domain

Most hosts (Render, Railway) let you add a custom domain for free under
**Settings → Custom Domain** — point your domain's DNS at the address they
give you.

## 4. Enabling real card payments (Stripe)

The mock payment mode is on by default so you can test the whole store
without a Stripe account. To accept real cards:

1. Create a free Stripe account at https://dashboard.stripe.com
2. Get your **secret key** and **publishable key** from
   https://dashboard.stripe.com/apikeys (use the test keys first, live keys
   once you're ready to charge real cards).
3. On your host, set `PAYMENT_MODE=stripe` and `STRIPE_SECRET_KEY=sk_...`
4. In `frontend/checkout.html`, the card-payment branch currently uses the
   mock flow as a placeholder with an explanatory message. To fully wire it up:
   - Add the Stripe.js script tag to checkout.html:
     `<script src="https://js.stripe.com/v3/"></script>`
   - Initialize it with your **publishable** key:
     `const stripe = Stripe("pk_test_...")`
   - When the customer picks "Card", call
     `Api.createPaymentIntent(Cart.grandTotal())` to get a `clientSecret`
     from the backend, then use `stripe.confirmCardPayment(clientSecret, {...})`
     with a Stripe Elements card field to collect the card and confirm it.
   - On success, call `Api.payOrder(order._id, { paymentIntentId })` as
     already wired in `orderRoutes.js`.
   Stripe's own quickstart for this exact flow (Payment Element +
   confirmCardPayment) is here: https://stripe.com/docs/payments/quickstart

This step needs your own Stripe account and can't be completed without it —
everything else in the codebase is ready and waiting for those keys.

## 5. After you go live

- Log in at `/admin-login.html` with your admin account and change the
  default password.
- Replace the placeholder product images in `frontend/images/` with real
  photos as you get them (keep the same filenames, or update
  `backend/seed/products.json` and re-run `npm run seed`).
- Add/edit products directly in MongoDB Atlas's data browser, or extend
  `admin.html` with a simple product form that calls the existing
  `POST/PUT/DELETE /api/products` admin endpoints.
