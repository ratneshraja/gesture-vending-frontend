# 🤖 Gesture Vending Machine - Frontend

A touch-free vending machine system powered by AI hand gesture recognition. This is the **React frontend** for the gesture vending machine application.

## 🔗 Related Repositories
- **Frontend:** https://github.com/ratneshraja/gesture-vending-frontend
- **Backend:** https://github.com/ratneshraja/gesture-vending

---


### Home Page
> Touch-free shopping powered by AI gestures

### Customer Flow
| Categories | Products | Item Detail | Cart |
|---|---|---|---|
| Browse categories | View products | Add to cart | Checkout |

### Admin Dashboard
> Manage products, categories and orders with real-time stats

---

## 🚀 Features

### Customer
- ✅ Browse product categories
- ✅ View products with stock and price
- ✅ Add items to cart with quantity control
- ✅ Checkout and place orders
- ✅ Touch-free navigation using hand gestures (Point, Peace, Fist, Open)

### Admin
- ✅ Secure login with JWT authentication
- ✅ Overview dashboard with total orders, revenue, products, low stock alerts
- ✅ Add, update price, restock and delete products
- ✅ Add and delete categories
- ✅ View all orders with status and timestamp

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | UI framework |
| React Router v7 | Client-side routing |
| Axios | HTTP client |
| MediaPipe Tasks Vision | Hand gesture detection |
| TensorFlow.js | ML model runtime |

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js 18+
- Backend running on `http://localhost:8080`

### Steps

**1. Clone the repository**
```bash
git clone https://github.com/ratneshraja/gesture-vending-frontend.git
cd gesture-vending-frontend
```

**2. Install dependencies**
```bash
npm install
```

**3. Start the development server**
```bash
npm start
```

Frontend runs on `http://localhost:3000`

> ✅ Make sure the backend is running before starting the frontend

---

## 🤚 Gesture Controls

| Gesture | Action |
|---|---|
| ☝️ Point (hold 2s) | Next item |
| ✌️ Peace (hold 2s) | Confirm / Add to cart |
| ✊ Fist (hold 2s) | Confirm |
| 🖐️ Open (hold 2s) | Go back |

---

## 🔑 Admin Access

| Field | Value |
|---|---|
| URL | `http://localhost:3000/admin/login` |
| Username | `admin` |
| Password | `admin123` |

---

## 📁 Project Structure

```
src/
├── api/              # Axios API client
├── components/       # Reusable components (Toast, Skeleton)
├── contexts/         # Auth, Cart, Gesture contexts
├── hooks/            # Custom hooks
└── pages/
    ├── admin/        # Admin dashboard & login
    ├── Cart.js
    ├── Categories.js
    ├── Home.js
    ├── ItemDetail.js
    ├── Login.js
    ├── Products.js
    └── Transaction.js
```

---

## 👨‍💻 Author

**Ratnesh Raja**
[GitHub](https://github.com/ratneshraja)

---

## 📄 License

This project is built for educational purposes.
