# FMCG Modular Backend

Node.js + Express + MongoDB API with **controller → service → repository → model** modules.

## Roles

| Role | Capabilities |
|------|----------------|
| `super_admin` | All admin ops + **Tally sync** + upload products for any company |
| `admin` | Catalog, warehouses, inventory, offers, orders, homepage (no Tally) |
| `customer` | Browse products (**no company name**), cart, wishlist, checkout, own orders |

## Setup

```bash
cd backend
npm install
# ensure MongoDB is running
npm run seed
npm run dev
```

API: `http://localhost:5000`

### Seed logins

- `superadmin@fmcg.local` / `SuperAdmin@123`
- `admin@fmcg.local` / `Admin@123`
- `customer@fmcg.local` / `Customer@123`

## Env

```
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/fmcg
JWT_SECRET=fmcg-dev-secret-change-me
JWT_EXPIRES_IN=7d
```

## Structure

```
src/
  app.js
  config/
  middleware/
  modules/<name>/{*.routes,*.controller,*.service,*.repository,*.model}
  shared/
```

## Main endpoints

### Auth
- `POST /api/auth/register` — customer register
- `POST /api/auth/login`
- `GET /api/auth/me` — Bearer token

### Public / customer
- `GET /api/products?search=&category=&pincode=&locationId=`
- `GET /api/products/:id`
- `GET /api/locations`
- `GET /api/homepage`
- `GET /api/banners`
- `GET /api/offers`
- `POST /api/coupons/validate`
- Cart: `GET/POST/PUT/DELETE /api/cart...`
- Wishlist: `GET/POST/DELETE /api/wishlist...`
- `POST /api/checkout` — body: `{ locationId|pincode, address?, couponCode? }`
- `GET /api/orders`, `GET /api/orders/:id`

### Admin (`admin` + `super_admin`)
- `/api/admin/companies`
- `/api/admin/suppliers`
- `/api/admin/products` — includes company fields
- `/api/admin/locations`, `/api/admin/warehouses`
- `GET /api/admin/inventory`, `POST /api/admin/inventory/adjust`
- `/api/admin/coupons`, `/api/admin/offers`
- `/api/admin/orders`, `PATCH /api/admin/orders/:id/status`
- `/api/admin/homepage`, `/api/admin/banners`
- `GET /api/admin/audit-logs`

### Super admin only
- `POST /api/admin/tally/sync` — stub adapter sync
- `GET /api/admin/tally/jobs`

### Client agent (API key)
- `POST /api/admin/tally/ingest` — header `X-Tally-Api-Key` (see `tally-agent/`)

Env: `TALLY_INGEST_API_KEY`

Tally stub remains in `tally.adapter.js`. Real clients use **`tally-agent`** on the laptop.
