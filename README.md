# ✦ LUXE — Full-Stack E-Commerce Application

A production-grade e-commerce platform built with **React**, **Node.js/Express**, and **MongoDB**.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Context API, CSS Variables |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose ODM |
| Auth | JWT (JSON Web Tokens) + bcrypt |
| Styling | Custom CSS (no UI library) |

---

## 📁 Project Structure

```
ecommerce/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── middleware/
│   │   └── auth.js            # JWT + role-based middleware
│   ├── models/
│   │   ├── User.js            # User schema (admin/user roles)
│   │   ├── Product.js         # Product schema with reviews
│   │   └── Order.js           # Order schema with tracking
│   ├── routes/
│   │   ├── auth.js            # Login, register, profile
│   │   ├── products.js        # CRUD + search + reviews
│   │   ├── orders.js          # Order lifecycle management
│   │   └── users.js           # Admin user management
│   ├── .env                   # Environment variables
│   ├── package.json
│   └── server.js              # Express app entry point
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js             # Complete React SPA
│   │   └── index.js
│   └── package.json
│
├── package.json               # Root scripts (run both servers)
└── README.md
```

---

## ⚡ Quick Start

### Prerequisites
- **Node.js** v16+
- **MongoDB** (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- **npm** v8+

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install backend + frontend dependencies
npm run install-all
```

### 2. Configure Environment

Edit `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your_super_secret_key_here
NODE_ENV=development
```

**For MongoDB Atlas:**
```env
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/ecommerce
```

### 3. Start Development Servers

```bash
# Run both frontend & backend simultaneously
npm run dev

# Or run separately:
npm run server   # Backend on http://localhost:5000
npm run client   # Frontend on http://localhost:3000
```

### 4. Seed the Database

With the server running, make a POST request to seed demo data:

```bash
curl -X POST http://localhost:5000/api/seed
```

Or visit `http://localhost:3000` → Sign In and use:
- **Admin:** `admin@shop.com` / `admin123`
- **User:** `john@example.com` / `user123`

---

## 🔑 Features

### Customer Features
- 🛍️ **Product Catalog** — Browse, search, filter by category/price/rating
- 🛒 **Shopping Cart** — Persistent cart with quantity management
- 💳 **Checkout** — Address + payment method selection
- 📦 **Order Tracking** — Real-time order status with tracking numbers
- ⭐ **Product Reviews** — Rating and review system
- 👤 **User Auth** — Register/login with JWT sessions

### Admin Features
- 📊 **Dashboard** — Revenue, orders, users statistics
- 📝 **Product Management** — Create, edit, delete products
- 📋 **Order Management** — Update order status and tracking
- 👥 **User Management** — Manage roles and accounts

---

## 🌐 API Reference

### Auth Endpoints
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Create account |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | User | Get profile |
| PUT | `/api/auth/profile` | User | Update profile |

### Product Endpoints
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/products` | Public | List products (search/filter/paginate) |
| GET | `/api/products/:id` | Public | Get single product |
| POST | `/api/products` | Admin | Create product |
| PUT | `/api/products/:id` | Admin | Update product |
| DELETE | `/api/products/:id` | Admin | Soft-delete product |
| POST | `/api/products/:id/reviews` | User | Add review |

### Order Endpoints
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/orders` | User | Place order |
| GET | `/api/orders/my` | User | My orders |
| GET | `/api/orders` | Admin | All orders |
| GET | `/api/orders/:id` | User/Admin | Order detail |
| PUT | `/api/orders/:id/status` | Admin | Update status |
| PUT | `/api/orders/:id/cancel` | User | Cancel order |
| GET | `/api/orders/admin/stats` | Admin | Dashboard stats |

### User Endpoints
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/users` | Admin | List all users |
| PUT | `/api/users/:id/role` | Admin | Change role |
| DELETE | `/api/users/:id` | Admin | Delete user |

---

## 🗄️ Data Models

### User
```js
{ name, email, password (hashed), role: ['user','admin'], address, timestamps }
```

### Product
```js
{ name, description, price, category, brand, stock, image, reviews[], rating, numReviews, isActive, timestamps }
```

### Order
```js
{ user, items[], shippingAddress, paymentMethod, paymentStatus, orderStatus, subtotal, shippingCost, tax, total, trackingNumber, timestamps }
```

---

## 🔐 Role-Based Access Control

```
Public   → Browse products, view catalog
User     → Cart, checkout, orders, reviews, profile
Admin    → All above + product CRUD, order management, user management
```

---

## 🚢 Deployment

### Backend (Railway / Render / Heroku)
1. Set `MONGODB_URI` to your Atlas connection string
2. Set `JWT_SECRET` to a strong random string
3. Set `NODE_ENV=production`
4. Deploy `backend/` folder

### Frontend (Vercel / Netlify)
1. Update the `API` constant in `src/App.js` to your backend URL
2. Run `npm run build` in `frontend/`
3. Deploy the `build/` folder

---

## 🧩 Extending the App

- **Payment Gateway:** Integrate Stripe by adding a `/api/payments` route
- **Email Notifications:** Add Nodemailer for order confirmations
- **Image Upload:** Integrate Cloudinary for product image uploads
- **Real-time Updates:** Add Socket.io for live order tracking
- **PostgreSQL:** Replace Mongoose with Sequelize + PostgreSQL
