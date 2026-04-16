# 🤖 Gesture Vending Machine

A touch-free vending machine system powered by AI hand gesture recognition. Customers can browse and purchase products using hand gestures, while admins manage inventory through a secure dashboard.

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

### Frontend
| Technology | Purpose |
|---|---|
| React 19 | UI framework |
| React Router v7 | Client-side routing |
| Axios | HTTP client |
| MediaPipe Tasks Vision | Hand gesture detection |
| TensorFlow.js | ML model runtime |

### Backend
| Technology | Purpose |
|---|---|
| Spring Boot 3 | REST API framework |
| Spring Security | Authentication & authorization |
| JWT (jjwt) | Token-based auth |
| Spring Data JPA | Database ORM |
| MySQL | Relational database |
| Hibernate | ORM implementation |
| Lombok | Boilerplate reduction |

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js 18+
- Java 17+
- MySQL 8+
- Maven 3.8+

---

### Backend Setup

**1. Clone the repository**
```bash
git clone https://ratneshraja/gesture-vending.git
cd gesture-vending
```

**2. Configure database**

Create a MySQL database (auto-created on first run):
```sql
CREATE DATABASE gesture_vending;
```

**3. Configure `application.yml`**
```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/gesture_vending?createDatabaseIfNotExist=true
    username: your_mysql_username
    password: your_mysql_password
```

**4. Set JWT secret environment variable**
```bash
# Windows
set JWT_SECRET=your-strong-secret-key-at-least-32-characters

# Linux/Mac
export JWT_SECRET=your-strong-secret-key-at-least-32-characters
```

**5. Run the backend**
```bash
cd gesture-vending
./mvnw spring-boot:run
```

Backend runs on `http://localhost:8080`

> ✅ Admin user is auto-created on first startup: `admin` / `admin123`

---

### Frontend Setup

**1. Navigate to frontend**
```bash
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

---

## 🔑 Admin Access

| Field | Value |
|---|---|
| URL | `http://localhost:3000/admin/login` |
| Username | `admin` |
| Password | `admin123` |

---

## 📡 API Endpoints

### Auth
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/login` | Admin login | No |

### Products
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/products` | Get all products | No |
| GET | `/api/products/{id}` | Get product by ID | No |
| GET | `/api/products/category/{id}` | Get products by category | No |
| POST | `/api/products` | Create product | No |
| PUT | `/api/products/{id}` | Update product price | No |
| PUT | `/api/products/{id}/restock` | Restock product | No |
| DELETE | `/api/products/{id}` | Delete product | No |

### Categories
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/categories` | Get all categories | No |
| POST | `/api/categories` | Create category | No |
| DELETE | `/api/categories/{id}` | Delete category | No |

### Orders
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/orders` | Get all orders | No |
| POST | `/api/orders` | Place order | No |

---

## 🤚 Gesture Controls

| Gesture | Action |
|---|---|
| ☝️ Point (hold 2s) | Next item |
| ✌️ Peace (hold 2s) | Confirm / Add to cart |
| ✊ Fist (hold 2s) | Confirm |
| 🖐️ Open (hold 2s) | Go back |

---

## 📁 Project Structure

```
gesture-vending/                  # Spring Boot Backend
├── src/main/java/com/example/gesture_vending/
│   ├── controller/               # REST controllers
│   ├── dto/                      # Data Transfer Objects
│   ├── exception/                # Global exception handler
│   ├── model/                    # JPA entities
│   ├── repository/               # Spring Data repositories
│   ├── security/                 # JWT auth filter & config
│   └── service/                  # Business logic
└── src/main/resources/
    └── application.yml           # App configuration

gesture-vending-frontend/         # React Frontend
├── src/
│   ├── api/                      # Axios API client
│   ├── components/               # Reusable components
│   ├── contexts/                 # Auth, Cart, Gesture contexts
│   ├── hooks/                    # Custom hooks
│   └── pages/
│       ├── admin/                # Admin dashboard & login
│       └── ...                   # Customer pages
```

---

## 🔒 Security

- JWT tokens expire after **24 hours**
- Passwords stored as **BCrypt** hashed values
- JWT secret loaded from **environment variable** in production
- Token expiry auto-redirects to login page

---

## 👨‍💻 Author

**Ratnesh Raja**
Full Stack Developer
[GitHub](https://github.com/ratneshraja)

---

## 📄 License

This project is built for educational purposes.