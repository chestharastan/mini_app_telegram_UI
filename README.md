# Telegram Mini App Shop: frontend

React frontend for a shop that runs inside Telegram as a Mini App, and also works as a normal website. Customers browse, add to cart, check out and track orders. The shop owner manages everything from a built-in admin panel.

Backend: [mini_app_telegram_API](https://github.com/chestharastan/mini_app_telegram_API) (FastAPI + Supabase + Telegram bot).

<!-- Add phone screenshots here: catalog, product, cart, admin orders -->
<!-- ![Shop screens](docs/screens.png) -->

## Features

**Customers**
- Product catalog with categories and product detail pages
- Cart with an add-to-cart animation, checkout and order confirmation
- Order history with status tracking
- Signed in automatically inside Telegram; outside Telegram the site links to the bot

**Admin panel (`/admin`)**
- Login with a protected route
- Dashboard with order and sales stats
- Add, edit and delete products (with image upload) and categories
- View orders and update their status (the customer is notified in Telegram)

## Tech

React · Vite · React Router · Tailwind CSS · Telegram WebApp SDK · deployed on Vercel

## Run locally

```bash
npm install
cp .env.example .env   # then edit it
npm run dev
```

| Variable | What it is |
|---|---|
| `VITE_API_BASE` | Backend URL, e.g. `http://localhost:8000` |
| `VITE_SHOP_NAME` | Shop name shown in the web header |
| `VITE_TG_BOT_USERNAME` | Bot username without `@`, for the "Open in Telegram" link |
| `VITE_TG_APP_NAME` | Optional Mini App short name for a direct `t.me/<bot>/<app>` link |

## Routes

| Route | Page |
|---|---|
| `/` | Catalog |
| `/product/:id` | Product detail |
| `/cart`, `/checkout` | Cart and checkout |
| `/orders` | My orders |
| `/order/:id/confirmed` | Order confirmation |
| `/admin/login` | Admin login |
| `/admin`, `/admin/products`, `/admin/orders` | Dashboard, products, orders |

## Deploy

`vercel.json` is included (Vite build, SPA rewrites). Deploy to Vercel, set the env variables, then set the deployed URL as the Mini App URL in [@BotFather](https://t.me/BotFather).
