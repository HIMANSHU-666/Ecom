# ShopVerse - MERN E-Commerce Platform

A full-featured MERN (MongoDB, Express.js, React.js, Node.js) e-commerce platform with three user roles: **User**, **Seller**, and **Admin**.

## Features

### User Features
- Browse and search products with filters (category, price, rating)
- Product details with image gallery, reviews, and specifications
- Shopping cart with quantity management
- Checkout with multiple payment methods (COD, Card, UPI)
- Order tracking with status updates
- Wishlist management
- Profile and address management
- Order history

### Seller Features
- Seller dashboard with analytics (revenue, orders, products)
- Product management (create, edit, delete)
- Product variants and specifications
- Image upload support
- Order management with status updates
- Tracking number support

### Admin Features
- Admin dashboard with platform-wide analytics
- User management (role changes, block/unblock, delete)
- Product approval system
- Featured product management
- Category management (CRUD)
- Order management across all sellers
- Revenue and growth metrics

## Tech Stack

### Backend
- **Node.js** + **Express.js** - Server framework
- **MongoDB** + **Mongoose** - Database
- **JWT** - Authentication with access + refresh tokens
- **bcryptjs** - Password hashing
- **Multer** - File upload handling
- **cookie-parser** - Cookie management

### Frontend
- **React 19** + **Vite** - UI framework
- **Tailwind CSS 4** - Styling
- **Redux Toolkit** - State management
- **React Router v7** - Routing
- **Axios** - HTTP client
- **Lucide React** - Icons
- **React Hot Toast** - Notifications

## Getting Started

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)

### Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secrets
npm install
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### Environment Variables

Create a `.env` file in the `backend/` directory:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/shopverse
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your_refresh_secret_here
JWT_REFRESH_EXPIRE=30d
CLIENT_URL=http://localhost:5173
```

### Seed Database

```bash
cd backend
npm run seed
```

This creates demo accounts:
- **Admin**: admin@ecom.com / password123
- **Seller**: seller@ecom.com / password123
- **User**: user@ecom.com / password123

Plus sample categories and products.

## API Endpoints

### Auth (`/api/auth`)
- `POST /register` - Register user
- `POST /login` - Login
- `POST /logout` - Logout
- `POST /refresh` - Refresh token
- `GET /me` - Get profile
- `PUT /profile` - Update profile
- `PUT /password` - Change password
- `POST /address` - Add address
- `PUT /address/:id` - Update address
- `DELETE /address/:id` - Delete address

### Products (`/api/products`)
- `GET /` - List products (search, filter, sort, paginate)
- `GET /featured` - Featured products
- `GET /top-rated` - Top rated products
- `GET /:id` - Product details
- `GET /:id/related` - Related products
- `POST /` - Create product (seller/admin)
- `PUT /:id` - Update product (seller/admin)
- `DELETE /:id` - Delete product (seller/admin)
- `POST /:id/reviews` - Add review
- `POST /:id/wishlist` - Toggle wishlist

### Cart (`/api/cart`)
- `GET /` - Get cart
- `POST /` - Add to cart
- `PUT /:itemId` - Update quantity
- `DELETE /:itemId` - Remove item
- `DELETE /` - Clear cart

### Orders (`/api/orders`)
- `POST /` - Create order
- `GET /my` - My orders
- `GET /:id` - Order details
- `PUT /:id/cancel` - Cancel order

### Categories (`/api/categories`)
- `GET /` - List categories
- `POST /` - Create (admin)
- `PUT /:id` - Update (admin)
- `DELETE /:id` - Delete (admin)

### Seller (`/api/seller`)
- `GET /dashboard` - Dashboard stats
- `GET /products` - Seller's products
- `GET /orders` - Seller's orders
- `PUT /orders/:id/status` - Update order status

### Admin (`/api/admin`)
- `GET /dashboard` - Dashboard stats
- `GET /users` - All users
- `PUT /users/:id/role` - Change role
- `PUT /users/:id/block` - Block/unblock
- `DELETE /users/:id` - Delete user
- `GET /products` - All products
- `PUT /products/:id/approve` - Approve/reject
- `PUT /products/:id/featured` - Toggle featured
- `GET /orders` - All orders
- `PUT /orders/:id/status` - Update status

## Project Structure

```
├── backend/
│   ├── config/         # Database config
│   ├── controllers/    # Route handlers
│   ├── middleware/      # Auth, upload middleware
│   ├── models/         # Mongoose schemas
│   ├── routes/         # Express routes
│   ├── utils/          # Helpers (JWT, API features, errors)
│   ├── uploads/        # Uploaded files
│   └── server.js       # Entry point
├── frontend/
│   ├── src/
│   │   ├── api/        # Axios configuration
│   │   ├── components/ # Reusable UI components
│   │   ├── pages/      # Page components
│   │   ├── store/      # Redux store & slices
│   │   └── App.jsx     # Main app with routing
│   └── vite.config.js  # Vite configuration
└── README.md
```

## License

MIT
