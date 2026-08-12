# 🍕 Pizza Delivery — Full-Stack App

React + Node/Express + MongoDB + Razorpay (test mode) + Socket.IO real-time tracking.

## Structure
```
pizza-app/
  backend/     Express API, MongoDB models, auth, cron job, sockets
  frontend/    React (Vite) app — user site + admin panel
```

## 1. Prerequisites
- Node.js 18+
- MongoDB running locally (or a MongoDB Atlas connection string)
- A free Razorpay account (test mode keys) — https://dashboard.razorpay.com
- An SMTP account for sending email (Gmail App Password, Mailtrap, SendGrid, etc.)

## 2. Backend setup
```bash
cd backend
cp .env.example .env
# edit .env: MONGO_URI, JWT secrets, SMTP_*, RAZORPAY_* keys
npm install
npm run seed     # creates the admin account + starter inventory (bases, sauces, cheeses, veggies)
npm run dev       # starts on http://localhost:5000
```
Default seeded admin login (change in .env before seeding, or after in the DB):
- Email: value of `SEED_ADMIN_EMAIL`
- Password: value of `SEED_ADMIN_PASSWORD`

## 3. Frontend setup
```bash
cd frontend
cp .env.example .env    # defaults already point at localhost:5000
npm install
npm run dev              # starts on http://localhost:5173
```

## 4. Using the app
**User flow:** Register → check email → click verify link → log in → Dashboard →
"Build a Pizza" (4 steps: base → sauce → cheese → veggies) → Order Summary →
pay with Razorpay **test mode** (use test card `4111 1111 1111 1111`, any future
expiry/CVV, or just click "Success" in the test checkout) → order appears in
"My Orders" with a live status tracker.

**Admin flow:** Go to `/admin/login` (also linked from the user login page) →
log in with the seeded admin credentials → Inventory tab (add items, edit
stock/thresholds inline, delete items) → Orders tab (change order status;
the change is pushed to the customer's dashboard instantly via Socket.IO).

**Low stock alerts:** a `node-cron` job (interval set by `STOCK_CHECK_CRON`
in `.env`, default every hour) scans inventory and emails `ADMIN_ALERT_EMAIL`
whenever an item's stock drops below its configured threshold. To test it
quickly, temporarily set `STOCK_CHECK_CRON=* * * * *` (every minute) and drop
an item's stock below its threshold from the admin panel.

## 5. Notes on production-readiness
- Swap `MONGO_URI` for an Atlas connection string and set real SMTP + Razorpay
  **live** keys before going to production (this app ships wired for Razorpay
  test mode as requested).
- Admin accounts are seeded / created directly in the database — there is
  intentionally no public admin sign-up endpoint, so the admin panel can't be
  reached through the user registration flow.
- Stock decrements happen inside a MongoDB transaction when an order is
  placed, so two simultaneous orders can't oversell the same ingredient.
- CORS is locked to `CLIENT_URL` from `.env` — update it for your deployed
  frontend domain.
